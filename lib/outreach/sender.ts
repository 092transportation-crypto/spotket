/**
 * Sends one approved outreach email through Resend (https://resend.com/docs/api-reference/emails/send-email)
 * from the separate SENDER_DOMAIN. Every email gets the same compliance footer
 * (sender name, Spotket, physical mailing address, unsubscribe link) plus
 * RFC 8058 one-click List-Unsubscribe headers. The footer is appended here,
 * never left to the draft, so it can't be edited out.
 */
import type { SendConfig } from "./config";
import type { OutreachLead } from "./db";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function unsubscribeUrl(cfg: SendConfig, token: string): string {
  return `${cfg.unsubscribeBaseUrl}/api/outreach/unsubscribe?t=${encodeURIComponent(token)}`;
}

export function buildEmail(cfg: SendConfig, lead: Pick<OutreachLead, "draft_subject" | "draft_body" | "unsubscribe_token">) {
  const unsub = unsubscribeUrl(cfg, lead.unsubscribe_token);
  const body = (lead.draft_body || "").trim();
  const footerText = [`${cfg.senderName}`, "Spotket", cfg.mailingAddress, "", `Don't want emails from me? Unsubscribe in one click: ${unsub}`].join("\n");
  const text = `${body}\n\n--\n${footerText}\n`;

  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;">${escapeHtml(p).replace(/\n/g, "<br />")}</p>`)
    .join("");
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#111;">${paragraphs}` +
    `<p style="margin:18px 0 0;">${escapeHtml(cfg.senderName)}<br />Spotket</p>` +
    `<p style="margin:18px 0 0;font-size:12px;color:#666;">${escapeHtml(cfg.mailingAddress).replace(/\n/g, "<br />")}<br />` +
    `Don't want emails from me? <a href="${escapeHtml(unsub)}" style="color:#666;">Unsubscribe</a> in one click.</p></div>`;

  return {
    subject: (lead.draft_subject || "").trim(),
    text,
    html,
    headers: {
      "List-Unsubscribe": `<${unsub}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

export async function sendViaResend(cfg: SendConfig, to: string, lead: OutreachLead): Promise<string> {
  const email = buildEmail(cfg, lead);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${cfg.resendApiKey}`,
      "content-type": "application/json",
      // Resend dedupes retries of the same request for 24 h.
      "Idempotency-Key": `outreach-${lead.id}`,
    },
    body: JSON.stringify({
      from: cfg.fromHeader,
      to: [to],
      subject: email.subject,
      text: email.text,
      html: email.html,
      headers: email.headers,
      ...(cfg.replyTo ? { reply_to: cfg.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok || !data.id) throw new Error(`Resend responded ${res.status}: ${data.message ?? "unknown error"}`);
  return data.id;
}
