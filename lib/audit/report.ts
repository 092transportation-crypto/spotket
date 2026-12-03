/** Full audit report email + lead alert for spotket.com/audit. */
import { escapeHtml, shell } from "../mailer";
import { SITE_URL } from "../site";
import { CATEGORY_LABEL, type AuditResult, type Category } from "./run";
import type { CompetitorRow } from "./competitors";

export const CTA_TEXT =
  "Spotket can fix all of this for you. We optimize your site for speed, mobile and Google so more customers find you and book.";
export const CTA_BUTTON = "Get a free preview of your upgraded site →";
export const CTA_HREF = "/contact?service=preview&from=audit";

const grade = (n: number) => (n >= 90 ? "Great" : n >= 70 ? "Good" : n >= 50 ? "Needs work" : "Poor");
const color = (n: number) => (n >= 90 ? "#22c55e" : n >= 70 ? "#84cc16" : n >= 50 ? "#f59e0b" : "#ef4444");

export function buildReportEmail(r: AuditResult, name: string, competitors: CompetitorRow[] = []): { subject: string; text: string; html: string } {
  const first = name.trim().split(/\s+/)[0] || "there";
  const cats = Object.keys(CATEGORY_LABEL) as Category[];
  const subject = `Your website audit for ${r.host}: ${r.overall}/100`;
  const text = [
    `Hi ${first},`,
    "",
    `Here's the full audit for ${r.host}. Overall score: ${r.overall}/100.`,
    "",
    ...cats.map((c) => `${(r.labels ?? CATEGORY_LABEL)[c]}: ${r.scores[c]}/100 (${grade(r.scores[c])})`),
    "",
    `What to fix (${r.fixes.length}), most important first:`,
    ...r.fixes.map((f, i) => `${i + 1}. [${(r.labels ?? CATEGORY_LABEL)[f.category]}] ${f.fix}`),
    "",
    `What's already working (${r.checks.length - r.fixes.length}):`,
    ...r.checks.filter((c) => c.ok).map((c) => `- ${c.label}`),
    "",
    ...(competitors.length
      ? ["How you compare with nearby competitors (same checks for everyone):", ...competitors.map((c) => `- ${c.you ? "You" : c.name} (${c.host}): ${c.score ?? "n/a"}/100${c.rating !== null ? `, ${c.rating}★ (${c.reviews} reviews)` : ""}`), ""]
      : []),
    CTA_TEXT,
    `${CTA_BUTTON.replace(" →", "")}: ${SITE_URL}${CTA_HREF}&website=${encodeURIComponent(r.url)}`,
    "",
    "Spotket · spotket.com",
    r.psi ? "" : "Speed is a quick check of your homepage (server response, page weight, scripts and images).",
  ].join("\n");

  const bars = cats
    .map(
      (c) => `<tr>
        <td style="padding:7px 0;color:#d4d4d8;font-size:14px;">${escapeHtml((r.labels ?? CATEGORY_LABEL)[c])}</td>
        <td style="padding:7px 0 7px 12px;width:52%;"><div style="background:#26262f;border-radius:6px;height:10px;"><div style="background:${color(r.scores[c])};width:${r.scores[c]}%;height:10px;border-radius:6px;"></div></div></td>
        <td style="padding:7px 0 7px 12px;text-align:right;color:#fff;font-size:14px;font-weight:bold;white-space:nowrap;">${r.scores[c]}</td></tr>`,
    )
    .join("");
  const fixes = r.fixes
    .map(
      (f, i) => `<tr><td style="padding:9px 0;border-top:1px solid #26262f;vertical-align:top;color:#a5b4fc;font-size:13px;width:22px;">${i + 1}.</td>
        <td style="padding:9px 0;border-top:1px solid #26262f;color:#e4e4e7;font-size:14px;line-height:1.5;"><span style="color:#9ca3af;font-size:12px;">${escapeHtml((r.labels ?? CATEGORY_LABEL)[f.category])}</span><br>${escapeHtml(f.fix)}</td></tr>`,
    )
    .join("");
  const good = r.checks
    .filter((c) => c.ok)
    .map((c) => `<li style="margin:4px 0;color:#a1a1aa;font-size:13px;">✓ ${escapeHtml(c.label)}</li>`)
    .join("");
  const html = shell(`
    <p style="font-size:15px;margin:0 0 6px;">Hi ${escapeHtml(first)},</p>
    <p style="font-size:15px;margin:0 0 18px;color:#d4d4d8;">Here's the full audit for <strong style="color:#fff;">${escapeHtml(r.host)}</strong>.</p>
    <div style="text-align:center;margin:0 0 18px;">
      <div style="display:inline-block;border:6px solid ${color(r.overall)};border-radius:50%;width:92px;height:92px;line-height:92px;font-size:32px;font-weight:bold;color:#fff;">${r.overall}</div>
      <p style="margin:8px 0 0;color:#a1a1aa;font-size:13px;">Overall score · ${grade(r.overall)}</p>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">${bars}</table>
    <h2 style="font-size:16px;margin:0 0 6px;color:#fff;">What to fix (${r.fixes.length})</h2>
    <p style="margin:0 0 6px;color:#a1a1aa;font-size:13px;">Most important first.</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">${fixes || '<tr><td style="color:#a1a1aa;">Nothing major. Nice work!</td></tr>'}</table>
    ${competitors.length ? `<h2 style="font-size:16px;margin:0 0 6px;color:#fff;">You vs. nearby competitors</h2>
    <p style="margin:0 0 6px;color:#a1a1aa;font-size:13px;">Same checks for everyone (homepage, Google rating, chat, booking).</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">${competitors
      .map(
        (c) => `<tr><td style="padding:8px 0;border-top:1px solid #26262f;color:${c.you ? "#a5b4fc" : "#e4e4e7"};font-size:14px;">${escapeHtml(c.you ? `You (${c.host})` : c.name)}<br><span style="color:#71717a;font-size:12px;">${escapeHtml(c.you ? "" : c.host)}</span></td>
        <td style="padding:8px 0;border-top:1px solid #26262f;color:#a1a1aa;font-size:13px;text-align:right;white-space:nowrap;">${c.rating !== null ? `${c.rating}★ · ${c.reviews}` : ""}</td>
        <td style="padding:8px 0 8px 12px;border-top:1px solid #26262f;text-align:right;font-weight:bold;font-size:15px;color:${c.score === null ? "#71717a" : color(c.score)};">${c.score ?? "n/a"}</td></tr>`,
      )
      .join("")}</table>` : ""}
    <h2 style="font-size:16px;margin:0 0 6px;color:#fff;">Already working</h2>
    <ul style="margin:0 0 22px;padding:0;list-style:none;">${good}</ul>
    <div style="background:#1b1b24;border:1px solid #3730a3;border-radius:10px;padding:18px;text-align:center;">
      <p style="margin:0 0 14px;color:#e4e4e7;font-size:14px;line-height:1.5;">${escapeHtml(CTA_TEXT)}</p>
      <a href="${SITE_URL}${CTA_HREF}&amp;website=${encodeURIComponent(r.url)}" style="display:inline-block;background:#6366f1;color:#fff;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 20px;border-radius:8px;">${escapeHtml(CTA_BUTTON)}</a>
    </div>
    ${r.psi ? "" : '<p style="margin:16px 0 0;color:#71717a;font-size:11px;">Speed is a quick check of your homepage (server response, page weight, scripts and images).</p>'}`);
  return { subject, text, html };
}

/** Phone push via ntfy (NTFY_TOPIC); skipped when not configured. */
export async function pushAlert(title: string, body: string): Promise<void> {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/+$/, "");
  const res = await fetch(`${server}/${encodeURIComponent(topic)}`, {
    method: "POST",
    headers: { Title: title.replace(/[^\x20-\x7e]/g, ""), Priority: "high", Tags: "mag", Click: "https://hq-indol-sigma.vercel.app/spotket" },
    body,
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`ntfy ${res.status}`);
}
