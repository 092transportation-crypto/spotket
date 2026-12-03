import { NextResponse, type NextRequest } from "next/server";
import { auditSite, normalizeUrl, CATEGORY_LABEL, type AuditResult, type Category } from "@/lib/audit/run";
import { unseal, type SealedAudit } from "@/lib/audit/token";
import type { CompetitorRow } from "@/lib/audit/competitors";
import { buildReportEmail, pushAlert } from "@/lib/audit/report";
import { allow, clientIp } from "@/lib/audit/limit";
import { buildLeadAlertEmail, sendEmail } from "@/lib/mailer";
import { insertLead, logActivity } from "@/lib/supabase";

export const maxDuration = 60;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** Email the full report, save the lead (Spotket `leads` → HQ CRM) and alert the owner. */
export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  if (!allow(`report:${ip}`, 5, 60 * 60_000)) {
    return NextResponse.json({ detail: "Too many requests. Please try again in an hour." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request" }, { status: 400 });
  }
  if (clip(body.company, 100)) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const name = clip(body.name, 100);
  const email = clip(body.email, 150).toLowerCase();
  const phone = clip(body.phone, 30);
  const business = clip(body.business, 150);
  if (!name || !email || !phone) return NextResponse.json({ detail: "Please enter your name, email and phone." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ detail: "Please enter a valid email address." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ detail: "Please enter a valid phone number." }, { status: 400 });

  // the signed result from the scan the visitor just saw; re-run the audit only if it's missing/expired
  let r: AuditResult;
  let competitors: CompetitorRow[] = [];
  const sealed = unseal<SealedAudit>(body.token);
  let sameSite = false;
  try {
    sameSite = !!sealed && new URL(normalizeUrl(String(body.url ?? ""))).hostname.replace(/^www\./, "") === sealed.result.host;
  } catch {}
  if (sealed && (sameSite || !body.url)) {
    r = sealed.result;
    competitors = sealed.competitors ?? [];
  } else {
    try {
      r = await auditSite(String(body.url ?? ""));
    } catch (e) {
      return NextResponse.json({ detail: (e as Error).message || "We couldn't check that site again. Please try once more." }, { status: 422 });
    }
  }

  const scoreLine = (Object.keys(CATEGORY_LABEL) as Category[]).map((c) => `${(r.labels ?? CATEGORY_LABEL)[c]} ${r.scores[c]}`).join(", ");
  const summary = `Website audit for ${r.host}: overall ${r.overall}/100 (${scoreLine}). Top issues: ${r.fixes.slice(0, 3).map((f) => f.label).join("; ") || "none"}.`;
  const mail = buildReportEmail(r, name, competitors);
  const alert = buildLeadAlertEmail("website audit", [
    { label: "Name", value: name },
    { label: "Business", value: business },
    { label: "Phone", value: phone },
    { label: "Email", value: email },
    { label: "Website", value: r.url },
    { label: "Audit", value: summary },
  ]);
  const alertTo = process.env.ALERT_EMAIL;

  const [sent, saved, alerted, pushed] = await Promise.allSettled([
    sendEmail(email, mail.subject, mail.text, mail.html),
    insertLead({ name, business_name: business || r.host, phone, email, website_url: r.url, source: "website_audit", recommended_package: "Growth Package", heard_about_us: "Website audit", message: summary }),
    alertTo ? sendEmail(alertTo, `${alert.subject}: ${r.host} scored ${r.overall}`, alert.text, alert.html) : Promise.resolve(false),
    pushAlert(`New audit lead: ${r.host} (${r.overall}/100)`, `${name} · ${phone} · ${email}\n${business ? business + " · " : ""}${r.url}\nTop issue: ${r.fixes[0]?.label ?? "none"}`),
    logActivity("sales_agent", `Website audit lead: ${name} (${r.host}, ${r.overall}/100)`),
  ]);
  for (const [label, res] of [["report email", sent], ["lead insert", saved], ["alert email", alerted], ["phone push", pushed]] as const) {
    if (res.status === "rejected" || res.value === false) console.error(`audit report: ${label} failed`, res.status === "rejected" ? res.reason : "returned false");
  }
  const emailed = sent.status === "fulfilled" && sent.value === true;
  return NextResponse.json({ ok: true, emailed }, { status: 201 });
}
