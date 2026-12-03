import { NextResponse, type NextRequest } from "next/server";
import { auditSite } from "@/lib/audit/run";
import { AuditFetchError } from "@/lib/audit/fetch-safe";
import { allow, clientIp } from "@/lib/audit/limit";

export const maxDuration = 60;

/** Run a free audit. Returns scores + only the top 3 fixes (the full list is emailed). */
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
  try {
    const r = await auditSite(String(body.url ?? ""));
    return NextResponse.json({
      url: r.url,
      host: r.host,
      overall: r.overall,
      scores: r.scores,
      fixes: r.fixes.slice(0, 3).map(({ id, category, fix }) => ({ id, category, fix })),
      moreFixes: Math.max(0, r.fixes.length - 3),
      passed: r.checks.length - r.fixes.length,
      total: r.checks.length,
    });
  } catch (e) {
    const known = e instanceof AuditFetchError || (e instanceof Error && !(e instanceof TypeError) && /website|address|page/i.test(e.message));
    if (!known) console.error("audit failed:", e);
    return NextResponse.json({ detail: known ? (e as Error).message : "Something went wrong checking that site. Please try again." }, { status: 422 });
  }
}
