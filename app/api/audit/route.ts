import { type NextRequest, NextResponse } from "next/server";
import { analyze, loadSite, probeConversion, probeFiles, runPsi, scanLinks, siteHints, type AuditResult, type Category, type Check } from "@/lib/audit/run";
import { findBusiness, findCompetitors, type GoogleBusiness } from "@/lib/audit/google";
import { auditCompetitor, rowFrom, type CompetitorRow } from "@/lib/audit/competitors";
import { AuditFetchError } from "@/lib/audit/fetch-safe";
import { allow, clientIp } from "@/lib/audit/limit";
import { seal, type SealedAudit } from "@/lib/audit/token";

export const maxDuration = 60;

const slim = (c: Check) => ({ id: c.id, category: c.category, ok: c.ok, label: c.label, fix: c.fix });

/**
 * Run a free audit and stream it as NDJSON, one event per real check group as it finishes:
 * load → speed → mobile → seo → reviews → conversion → competitors → done.
 * Every event carries only results that were actually measured.
 */
export async function POST(req: NextRequest) {
  if (!allow(`run:${clientIp(req)}`, 12, 60 * 60_000)) {
    return NextResponse.json({ detail: "You've run a lot of audits. Please try again in an hour." }, { status: 429 });
  }
  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request" }, { status: 400 });
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: unknown) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        // 1. load the homepage
        const f = await loadSite(String(body.url ?? ""));
        const title = (f.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 120);
        const first = analyze(f, {}); // business type (homepage only, so every step agrees)
        const store = first.kind === "store";
        send({ step: "load", data: { url: f.url, host: new URL(f.url).hostname.replace(/^www\./, ""), title, https: f.https, ttfbMs: f.ttfbMs, kb: Math.round(f.bytes / 1024), redirects: f.redirects, kind: first.kind, kindName: first.kindName, labels: first.labels } });

        // everything else starts now, in parallel; steps are reported in a fixed order as their data lands
        const filesP = probeFiles(f);
        const linksP = scanLinks(f);
        const psiP = runPsi(f.url);
        const convP = probeConversion(f).catch(() => null);
        // online stores aren't scored on Google Maps reviews or local competitors
        const lookupP = store ? Promise.resolve(null) : findBusiness(f.url, siteHints(f.html)).catch(() => "unavailable" as const);
        const googleP = lookupP.then((g) => (g === "unavailable" ? null : g));
        const competitorsP = googleP.then(async (g) => (g ? Promise.all((await findCompetitors(g, f.url)).map(auditCompetitor)) : [])).catch(() => []);

        const step = (cat: Category, r: AuditResult, extra?: Record<string, unknown>) =>
          send({ step: cat, data: { score: r.scores[cat], checks: r.checks.filter((c) => c.category === cat).map(slim), ...extra } });

        const psi = await psiP;
        step("speed", analyze(f, { psi }), { psi });
        step("mobile", analyze(f, {}));
        const [files, links] = await Promise.all([filesP, linksP]);
        step("seo", analyze(f, { ...files, links }));
        const google: GoogleBusiness | null = await googleP;
        const lookup = store ? "skipped" : (await lookupP) === "unavailable" ? "unavailable" : google ? "found" : "none";
        step("reviews", analyze(f, { google }), { lookup, google: google && { name: google.name, rating: google.rating, reviews: google.reviews, address: google.address } });
        const conv = await convP;
        step("conversion", analyze(f, { conv }));

        const comps = await competitorsP;
        const result = analyze(f, { ...files, links, psi, google, conv });
        const mine = analyze(f, { ...files, google, conv }); // same basis as competitors (no Lighthouse, no link scan)
        const competitors: CompetitorRow[] = comps.length ? [{ ...rowFrom(google?.name ?? result.host, result.host, mine, google), you: true }, ...comps] : [];
        send({ step: "competitors", data: { found: !!google, lookup, type: google?.type ?? null, rows: competitors } });

        const lean = psi ? { ...psi, screenshot: null } : null;
        send({
          step: "done",
          data: {
            url: result.url,
            host: result.host,
            overall: result.overall,
            scores: result.scores,
            labels: result.labels,
            kind: result.kind,
            kindName: result.kindName,
            checks: result.checks.map(slim),
            fixes: result.fixes.map(slim),
            passed: result.checks.length - result.fixes.length,
            total: result.checks.length,
            psi: lean,
            google: google && { name: google.name, rating: google.rating, reviews: google.reviews, type: google.type },
            lookup,
            competitors,
            token: seal({ result: { ...result, psiMetrics: lean }, competitors } satisfies SealedAudit),
          },
        });
      } catch (e) {
        const known = e instanceof AuditFetchError || (e instanceof Error && !(e instanceof TypeError) && /website|address|page/i.test(e.message));
        if (!known) console.error("audit failed:", e);
        send({ step: "error", detail: known ? (e as Error).message : "Something went wrong checking that site. Please try again." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
