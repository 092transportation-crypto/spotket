/**
 * Visits a lead's homepage + /contact, extracts public email addresses, and
 * records a few plain FACTS about the site (booking tool found or not, chat
 * widget found or not, how long the homepage took to load from our server).
 * The email writer may only mention things recorded here — nothing guessed.
 *
 * Fetching is SSRF-guarded: http(s) only, public IPs only (checked on every
 * redirect hop), 10 s timeout, 1.5 MB body cap.
 */
import { lookup } from "dns/promises";
import { isIP } from "net";

export interface SiteSignals {
  checkedAt: string;
  homepageOk: boolean;
  finalUrl: string | null;
  https: boolean;
  loadMs: number | null;
  title: string | null;
  metaDescription: string | null;
  hasViewportMeta: boolean;
  bookingTools: string[];      // third-party booking/scheduling widgets detected
  bookingPhrases: string[];    // e.g. "book online" text found on the page
  chatWidgets: string[];       // live-chat / chatbot widgets detected
  pagesChecked: string[];
  textSample: string;          // first ~1200 chars of visible homepage text
}

export interface ScanResult {
  emails: string[];
  bestEmail: string | null;
  signals: SiteSignals;
}

const MAX_BYTES = 1_500_000;
const UA = "Mozilla/5.0 (compatible; SpotketOutreach/1.0; +https://www.spotket.com)";

function isPrivateIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateIp(v6.slice(7));
  return v6 === "::1" || v6 === "::" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

async function assertPublicUrl(raw: string): Promise<URL> {
  const url = new URL(raw);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http(s) URLs are allowed");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Blocked host");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("Blocked non-public address");
  return url;
}

async function readCapped(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.byteLength;
  }
  reader.cancel().catch(() => {});
  return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks.map((c) => Buffer.from(c))));
}

/** GET with manual redirect handling so every hop is re-checked. */
async function safeGet(raw: string): Promise<{ html: string; finalUrl: string; ms: number; ok: boolean }> {
  const started = Date.now();
  let current = raw;
  for (let hop = 0; hop < 4; hop++) {
    const url = await assertPublicUrl(current);
    const res = await fetch(url, {
      redirect: "manual",
      headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml" },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, url).toString();
      continue;
    }
    const type = res.headers.get("content-type") || "";
    const html = type.includes("html") || type === "" ? await readCapped(res) : "";
    return { html, finalUrl: url.toString(), ms: Date.now() - started, ok: res.ok };
  }
  throw new Error("Too many redirects");
}

// ---------------------------------------------------------------------------
// Email extraction
// ---------------------------------------------------------------------------
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}/gi;
const JUNK_DOMAINS = [
  "example.com", "domain.com", "email.com", "yourdomain.com", "sentry.io", "wixpress.com", "sentry-next.wixpress.com",
  "godaddy.com", "squarespace.com", "wordpress.com", "schema.org", "w3.org", "googleapis.com", "cloudflare.com",
];

function decodeCfEmail(hex: string): string {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/%40/g, "@");
}

export function extractEmails(html: string): string[] {
  const found = new Set<string>();
  for (const m of html.matchAll(/data-cfemail="([0-9a-f]+)"/gi)) found.add(decodeCfEmail(m[1]));
  const text = decodeEntities(html);
  for (const m of text.matchAll(EMAIL_RE)) found.add(m[0]);
  return [...found]
    .map((e) => e.toLowerCase().replace(/^mailto:/, "").replace(/[.]+$/, ""))
    .filter((e) => {
      const [local, domain] = e.split("@");
      if (!local || !domain) return false;
      if (/\.(png|jpe?g|gif|svg|webp|avif|css|js)$/.test(e)) return false;
      if (/@\d+x\./.test(e) || /^[0-9a-f]{16,}$/.test(local)) return false;
      if (JUNK_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) return false;
      if (["noreply", "no-reply", "donotreply", "user", "name", "email", "your"].includes(local)) return false;
      return true;
    });
}

function rootDomain(host: string): string {
  return host.replace(/^www\./, "").split(".").slice(-2).join(".");
}

function pickBest(emails: string[], siteHost: string | null): string | null {
  if (!emails.length) return null;
  const site = siteHost ? rootDomain(siteHost) : "";
  const onDomain = emails.filter((e) => rootDomain(e.split("@")[1]) === site);
  const pool = onDomain.length ? onDomain : emails;
  const pref = ["info", "contact", "hello", "office", "admin", "frontdesk", "appointments"];
  return pool.find((e) => pref.includes(e.split("@")[0])) ?? pool[0];
}

// ---------------------------------------------------------------------------
// Site signals (facts only)
// ---------------------------------------------------------------------------
const BOOKING_TOOLS: Array<[string, RegExp]> = [
  ["Calendly", /calendly\.com/i], ["Acuity", /acuityscheduling\.com|as\.me\//i], ["Zocdoc", /zocdoc\.com/i],
  ["Square Appointments", /squareup\.com\/appointments|square\.site\/book/i], ["Vagaro", /vagaro\.com/i],
  ["Mindbody", /mindbodyonline\.com|healcode/i], ["Booksy", /booksy\.com/i], ["Setmore", /setmore\.com/i],
  ["SimplyBook", /simplybook\.(me|it)/i], ["OpenTable", /opentable\.com/i], ["Resy", /resy\.com/i],
  ["NexHealth", /nexhealth\.com/i], ["LocalMed", /localmed\.com/i], ["Jane", /janeapp\.com/i],
  ["Housecall Pro", /housecallpro\.com/i], ["Jobber", /getjobber\.com|clienthub/i], ["ServiceTitan", /servicetitan\.com/i],
  ["Fresha", /fresha\.com/i], ["Boulevard", /joinblvd\.com|blvd\.co/i], ["Schedulicity", /schedulicity\.com/i],
  ["Weave", /getweave\.com/i], ["Google Calendar booking", /calendar\.app\.google|calendar\.google\.com\/calendar\/appointments/i],
];
const BOOKING_PHRASES = [
  "book online", "book now", "book an appointment", "schedule online", "schedule now",
  "request an appointment", "request appointment", "online scheduling", "make a reservation",
];
const CHAT_WIDGETS: Array<[string, RegExp]> = [
  ["Intercom", /widget\.intercom\.io|intercomcdn/i], ["Drift", /js\.driftt\.com|drift\.com\/core/i],
  ["Tidio", /tidio\.co|tidiochat/i], ["LiveChat", /livechatinc\.com/i], ["tawk.to", /tawk\.to/i],
  ["Zendesk Chat", /zdassets\.com|zopim/i], ["HubSpot Chat", /js\.usemessages\.com|hubspot.*conversations/i],
  ["Crisp", /client\.crisp\.chat/i], ["Olark", /olark\.com/i], ["Podium", /podium\.com|podium-widget/i],
  ["Birdeye", /birdeye\.com/i], ["Smith.ai", /smith\.ai/i], ["Freshchat", /wchat\.freshchat|freshchat/i],
  ["Chatbase", /chatbase\.co/i], ["Botpress", /botpress/i], ["ManyChat", /manychat/i], ["Wix Chat", /wix-chat|chat\.wix/i],
  ["Facebook Messenger chat", /connect\.facebook\.net.*customerchat|fb-customerchat/i], ["Weave", /getweave\.com/i],
];

function visibleText(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function meta(html: string, name: string): string | null {
  const m =
    html.match(new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=["']([^"']*)["']`, "i")) ||
    html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*name=["']${name}["']`, "i"));
  return m ? decodeEntities(m[1]).trim().slice(0, 300) : null;
}

export async function scanSite(website: string): Promise<ScanResult> {
  const signals: SiteSignals = {
    checkedAt: new Date().toISOString(),
    homepageOk: false,
    finalUrl: null,
    https: false,
    loadMs: null,
    title: null,
    metaDescription: null,
    hasViewportMeta: false,
    bookingTools: [],
    bookingPhrases: [],
    chatWidgets: [],
    pagesChecked: [],
    textSample: "",
  };
  const htmls: string[] = [];

  const start = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  let base: URL | null = null;
  try {
    const home = await safeGet(start);
    base = new URL(home.finalUrl);
    signals.homepageOk = home.ok;
    signals.finalUrl = home.finalUrl;
    signals.https = base.protocol === "https:";
    signals.loadMs = home.ms;
    signals.pagesChecked.push(home.finalUrl);
    const title = home.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    signals.title = title ? decodeEntities(title[1]).replace(/\s+/g, " ").trim().slice(0, 200) : null;
    signals.metaDescription = meta(home.html, "description");
    signals.hasViewportMeta = /<meta[^>]+name=["']viewport["']/i.test(home.html);
    signals.textSample = visibleText(home.html).slice(0, 1200);
    htmls.push(home.html);
  } catch (err) {
    throw new Error(`Homepage could not be loaded: ${(err as Error).message}`);
  }

  // Contact page: the conventional /contact plus any "contact" link on the homepage.
  const contactUrls = new Set<string>([new URL("/contact", base).toString()]);
  for (const m of htmls[0].matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]{0,80}?)<\/a>/gi)) {
    if (/contact/i.test(m[1]) || /contact/i.test(m[2])) {
      try {
        const u = new URL(m[1], base);
        if (u.hostname === base.hostname) contactUrls.add(u.toString());
      } catch {
        /* ignore bad href */
      }
    }
    if (contactUrls.size >= 3) break;
  }
  for (const u of contactUrls) {
    try {
      const page = await safeGet(u);
      if (page.ok && page.html) {
        htmls.push(page.html);
        signals.pagesChecked.push(page.finalUrl);
      }
    } catch {
      /* a missing contact page is normal */
    }
  }

  const all = htmls.join("\n");
  const lowerText = visibleText(all).toLowerCase();
  signals.bookingTools = BOOKING_TOOLS.filter(([, re]) => re.test(all)).map(([n]) => n);
  signals.bookingPhrases = BOOKING_PHRASES.filter((p) => lowerText.includes(p));
  signals.chatWidgets = CHAT_WIDGETS.filter(([, re]) => re.test(all)).map(([n]) => n);

  const emails = extractEmails(all);
  return { emails, bestEmail: pickBest(emails, base.hostname), signals };
}
