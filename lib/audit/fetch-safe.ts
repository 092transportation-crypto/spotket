/**
 * Fetch a visitor-supplied URL without letting it reach private networks (SSRF guard):
 * http(s) only, standard ports, every hop's hostname must resolve to public IPs, max 4 redirects,
 * 8 s timeout, body capped at 2.5 MB.
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_BYTES = 2_500_000;

function privateIp(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const m = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return m ? privateIp(m[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 || a === 127 || a === 0 || a >= 224 ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && (b === 18 || b === 19))
  );
}

export class AuditFetchError extends Error {}

async function assertPublic(u: URL) {
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new AuditFetchError("Only http and https websites can be checked.");
  if (u.port && u.port !== "80" && u.port !== "443") throw new AuditFetchError("That address uses an unusual port.");
  if (u.username || u.password) throw new AuditFetchError("That address isn't a public website.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new AuditFetchError("That address isn't a public website.");
  const ips = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map((r) => r.address);
  if (!ips.length) throw new AuditFetchError("We couldn't find that website. Check the address and try again.");
  if (ips.some(privateIp)) throw new AuditFetchError("That address isn't a public website.");
}

export type Fetched = { url: string; status: number; headers: Headers; html: string; bytes: number; ttfbMs: number; totalMs: number; https: boolean; redirects: number };

export async function fetchSafe(input: string, ua = "SpotketAudit/1.0 (+https://www.spotket.com/audit)"): Promise<Fetched> {
  let u = new URL(input);
  const started = Date.now();
  for (let hop = 0; hop <= 4; hop++) {
    await assertPublic(u);
    const t0 = Date.now();
    const res = await fetch(u, {
      redirect: "manual",
      headers: { "User-Agent": ua, Accept: "text/html,application/xhtml+xml", "Accept-Encoding": "gzip, br" },
      signal: AbortSignal.timeout(8_000),
    }).catch((e) => {
      throw new AuditFetchError((e as Error).name === "TimeoutError" ? "That website took too long to respond (over 8 seconds)." : "We couldn't reach that website.");
    });
    const ttfbMs = Date.now() - t0;
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      u = new URL(res.headers.get("location")!, u);
      await res.body?.cancel();
      continue;
    }
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_BYTES) { await reader.cancel(); break; }
        chunks.push(value);
      }
    }
    const html = new TextDecoder().decode(Buffer.concat(chunks));
    return { url: u.toString(), status: res.status, headers: res.headers, html, bytes, ttfbMs, totalMs: Date.now() - started, https: u.protocol === "https:", redirects: hop };
  }
  throw new AuditFetchError("That website redirects too many times.");
}

/** Tiny HEAD/GET probe for robots.txt / sitemap.xml on the same (already checked) host. */
export async function probe(url: string): Promise<boolean> {
  try {
    const u = new URL(url);
    await assertPublic(u);
    // never follow redirects here (they could point anywhere); a redirect still means the file is served
    const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(4_000), headers: { "User-Agent": "SpotketAudit/1.0" } });
    await res.body?.cancel();
    return res.status < 400;
  } catch {
    return false;
  }
}

/** HTTP status of a same-site URL (no redirects followed; a redirect counts as working). Null if unreachable. */
export async function probeStatus(url: string): Promise<number | null> {
  try {
    const u = new URL(url);
    await assertPublic(u);
    const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(5_000), headers: { "User-Agent": "SpotketAudit/1.0 (+https://www.spotket.com/audit)", Accept: "text/html" } });
    await res.body?.cancel();
    return res.status;
  } catch {
    return null;
  }
}
