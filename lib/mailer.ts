/**
 * SMTP email sender (nodemailer). Works with any standard SMTP provider —
 * Zoho (smtp.zoho.com:465) is the suggested default, see docs/agent-system.md
 * — configured entirely via env vars, nothing provider-specific in code.
 * No-ops and logs when SMTP_USER/SMTP_PASSWORD aren't set; never throws
 * past the caller.
 */
import nodemailer from "nodemailer";
import { BOOKING_URL, LIMO_RESULT, SITE_NAME, SITE_URL } from "./site";

/** Every outbound email signs off this way — brand only, no personal name. */
const SIGNATURE_TEXT = "— Spotket Team\nspotket.com | spotketllc@gmail.com";
const SIGNATURE_HTML =
  `<p style="margin:0;font-size:13px;color:#9ca3af;line-height:1.6;">— Spotket Team<br />spotket.com | spotketllc@gmail.com</p>`;

let cachedTransport: ReturnType<typeof nodemailer.createTransport> | null | undefined;

function getTransport() {
  if (cachedTransport !== undefined) return cachedTransport;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!user || !pass) {
    console.log("SMTP not configured (SMTP_USER/SMTP_PASSWORD unset) — skipping email dispatch.");
    cachedTransport = null;
    return null;
  }
  const host = process.env.SMTP_HOST || "smtp.zoho.com";
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  cachedTransport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return cachedTransport;
}

function fromAddress(): string {
  const user = process.env.SMTP_USER || "no-reply@spotket.com";
  return `${SITE_NAME} <${user}>`;
}

export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<boolean> {
  const transport = getTransport();
  if (!transport) return false;
  try {
    await transport.sendMail({ from: fromAddress(), to, subject, text, html: html ?? text });
    return true;
  } catch (err) {
    console.error("sendEmail failed:", (err as Error).message);
    return false;
  }
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function shell(innerHtml: string): string {
  return `
    <div style="font-family:Arial,Helvetica,sans-serif;background:#0a0a0f;padding:30px;">
      <div style="max-width:560px;margin:0 auto;background:#111116;border:1px solid #26262f;border-radius:12px;overflow:hidden;">
        <div style="background:linear-gradient(100deg,#6366f1,#4f46e5 55%,#a855f7);padding:20px;text-align:center;">
          <h1 style="margin:0;color:#fff;font-size:18px;letter-spacing:1px;">${SITE_NAME}</h1>
        </div>
        <div style="padding:26px;color:#f5f5f5;">${innerHtml}</div>
      </div>
    </div>`;
}

export function buildContactConfirmationEmail(name: string): {
  subject: string;
  text: string;
  html: string;
} {
  const firstName = (name || "there").split(" ")[0] || "there";
  const subject = "We got your message — Spotket";
  const text = `Hi ${firstName},\n\nThanks for reaching out to Spotket. We'll be in touch within 24 hours.\n\n${SIGNATURE_TEXT}`;
  const html = shell(
    `<p style="font-size:15px;line-height:1.6;">Hi ${escapeHtml(firstName)},</p>` +
      `<p style="font-size:15px;line-height:1.6;margin:0 0 20px;">Thanks for reaching out to Spotket. We'll be in touch within 24 hours.</p>` +
      SIGNATURE_HTML
  );
  return { subject, text, html };
}

/** Internal alert email sent to ALERT_EMAIL whenever any surface captures a lead. */
export function buildLeadAlertEmail(
  source: string,
  fields: Array<{ label: string; value?: string }>
): { subject: string; text: string; html: string } {
  const filled = fields.filter((f): f is { label: string; value: string } => Boolean(f.value));
  const subject = `New Spotket lead (${source})`;
  const text = [`New lead from ${source}:`, "", ...filled.map((f) => `${f.label}: ${f.value}`)].join("\n");
  const rows = filled
    .map(
      (f) =>
        `<tr><td style="padding:6px 10px;color:#9ca3af;font-size:13px;white-space:nowrap;">${escapeHtml(
          f.label
        )}</td><td style="padding:6px 10px;color:#fff;font-size:14px;">${escapeHtml(f.value)}</td></tr>`
    )
    .join("");
  const html = shell(
    `<p style="font-size:15px;margin:0 0 14px;">New lead from <strong>${escapeHtml(source)}</strong>:</p>` +
      `<table style="width:100%;border-collapse:collapse;">${rows}</table>`
  );
  return { subject, text, html };
}

/** Lead follow-up email (24h+, no response yet) — sent by the lead-follow-up cron agent. */
export function buildFollowUpEmail(
  name: string,
  businessName?: string | null,
): { subject: string; text: string; html: string } {
  const firstName = (name || "there").split(" ")[0] || "there";
  const subject = businessName ? `Quick follow up — ${businessName}` : "Quick follow up";

  const text = [
    `Hi ${firstName},`,
    "",
    "I wanted to follow up on your interest in Spotket.",
    "",
    "I help small businesses like yours get more customers using AI — we build a custom website, add a 24/7 AI chat assistant that texts you every new lead, and publish 3–4 SEO blog posts a week.",
    "",
    `For 92 Limo, a family business we work with in Maryland, the website we built and manage got ${LIMO_RESULT.clicks} clicks from Google in 28 days (${LIMO_RESULT.period}), up from ${LIMO_RESULT.prevClicks} the month before (Google Search Console).`,
    "",
    "It's $500/month with no setup fee: a 3-month minimum, then month to month.",
    "",
    "Would you be open to a quick 10 minute call this week?",
    "",
    `Book a call: ${BOOKING_URL}`,
    "",
    SIGNATURE_TEXT,
  ].join("\n");

  const html = shell(
    `<p style="font-size:15px;line-height:1.6;">Hi ${escapeHtml(firstName)},</p>` +
      `<p style="font-size:15px;line-height:1.6;">I wanted to follow up on your interest in Spotket.</p>` +
      `<p style="font-size:15px;line-height:1.6;">I help small businesses like yours get more customers using AI — we build a custom website, add a 24/7 AI chat assistant that texts you every new lead, and publish 3–4 SEO blog posts a week.</p>` +
      `<p style="font-size:15px;line-height:1.6;">For <strong>92 Limo</strong>, a family business we work with in Maryland, the website we built and manage got <strong>${LIMO_RESULT.clicks} clicks from Google in 28 days</strong> (${LIMO_RESULT.period}), up from ${LIMO_RESULT.prevClicks} the month before (Google Search Console).</p>` +
      `<p style="font-size:15px;line-height:1.6;">It&#39;s <strong>$500/month</strong> with no setup fee: a 3-month minimum, then month to month.</p>` +
      `<p style="font-size:15px;line-height:1.6;">Would you be open to a quick 10 minute call this week?</p>` +
      `<div style="text-align:center;margin:24px 0;">` +
      `<a href="${BOOKING_URL}" style="display:inline-block;background:linear-gradient(100deg,#6366f1,#4f46e5 55%,#a855f7);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 32px;border-radius:999px;">Book a Call</a>` +
      `</div>` +
      SIGNATURE_HTML
  );

  return { subject, text, html };
}

/** Monthly summary email sent from a client's workspace. Real data (plan) only — no fabricated metrics. */
export function buildClientReportEmail(businessName: string, plan: string): { subject: string; text: string; html: string } {
  const subject = `Your Spotket monthly report — ${businessName}`;
  const text = `Hi ${businessName},\n\nHere's your monthly Spotket summary:\n\n- Plan: ${plan}\n- Your AI automation is live and running\n\nQuestions or want to add anything? Just reply to this email.\n\n${SIGNATURE_TEXT}`;
  const html = shell(
    `<p style="font-size:15px;line-height:1.6;">Hi ${escapeHtml(businessName)},</p>` +
      `<p style="font-size:15px;line-height:1.6;">Here's your monthly Spotket summary:</p>` +
      `<ul style="font-size:14px;line-height:1.8;padding-left:18px;">` +
      `<li><strong>Plan:</strong> ${escapeHtml(plan)}</li>` +
      `<li>Your AI automation is live and running</li>` +
      `</ul>` +
      `<p style="font-size:14px;line-height:1.6;margin:0 0 20px;">Questions or want to add anything? Just reply to this email.</p>` +
      SIGNATURE_HTML
  );
  return { subject, text, html };
}

/** 3-day no-reply follow-up for an email campaign recipient — same honest "no reply tracked" caveat as buildFollowUpEmail. */
export function buildCampaignFollowUpEmail(contactName: string | null, businessName: string | null): { subject: string; text: string; html: string } {
  const name = (contactName || "there").split(" ")[0] || "there";
  const business = businessName || "your business";
  const subject = "Following up — quick question";
  const text = `Hi ${name},\n\nJust following up on my last note about helping ${business} with AI automation — happy to answer any questions, no pressure either way.\n\n${SIGNATURE_TEXT}\n\nIf you'd rather not hear from us again, just reply "unsubscribe."`;
  const html = shell(
    `<p style="font-size:15px;line-height:1.6;">Hi ${escapeHtml(name)},</p>` +
      `<p style="font-size:15px;line-height:1.6;margin:0 0 20px;">Just following up on my last note about helping ${escapeHtml(business)} with AI automation — happy to answer any questions, no pressure either way.</p>` +
      SIGNATURE_HTML +
      `<p style="font-size:13px;color:#9ca3af;margin-top:16px;">If you'd rather not hear from us again, just reply "unsubscribe."</p>`
  );
  return { subject, text, html };
}

/** Short, scannable "Includes" line per plan — shown on the payment link email. */
const PLAN_INCLUDES: Record<string, string[]> = {
  Starter: ["AI Chatbot", "Instant Lead Alerts", "FAQ Setup", "Monthly Report"],
  Standard: ["Custom Website", "24/7 AI Chat Assistant", "Text Lead Alerts", "3–4 SEO Blog Posts a Week", "Monthly Report"],
  Premium: ["Everything in Standard", "Advanced Automations", "Strategy Call", "Full System Management"],
  "AI Receptionist": ["24/7 Call Answering", "Call Summaries & Transcripts", "Custom Greeting & FAQ Script", "Missed-Call Text-Back"],
};

/** Payment link email — dark branded header, white body, one prominent CTA button. */
export function buildPaymentLinkEmail(
  name: string,
  plan: string,
  amount: number,
  url: string
): { subject: string; text: string; html: string } {
  const firstName = (name || "there").split(" ")[0] || "there";
  const includes = PLAN_INCLUDES[plan] ?? [];
  const subject = "Your Spotket Payment Link 🚀";
  const text = [
    `Hi ${firstName},`,
    "",
    "Thank you for choosing Spotket! Here's your secure payment link to get started.",
    "",
    `Plan: ${plan} — $${amount}/month`,
    includes.length ? `Includes: ${includes.join(", ")}` : null,
    "",
    `Pay now: ${url}`,
    "",
    "After payment is confirmed we'll begin your setup within 24 hours.",
    "",
    "Questions? Reply to this email or visit spotket.com",
    "",
    SIGNATURE_TEXT,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;background:#f4f4f7;padding:30px;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 4px 24px rgba(17,17,22,0.08);">
        <div style="background:linear-gradient(100deg,#6366f1,#4f46e5 55%,#a855f7);padding:28px 24px;text-align:center;">
          <img src="${SITE_URL}/spotket-logo.png" alt="${escapeHtml(SITE_NAME)}" height="32" style="height:32px;display:inline-block;" />
        </div>
        <div style="padding:36px 32px 32px;color:#18181f;">
          <p style="font-size:15px;line-height:1.6;margin:0 0 16px;">Hi ${escapeHtml(firstName)},</p>
          <p style="font-size:15px;line-height:1.6;margin:0 0 24px;color:#3f3f46;">
            Thank you for choosing Spotket! Here's your secure payment link to get started.
          </p>
          <div style="background:#f6f6fb;border:1px solid #e9e9f2;border-radius:10px;padding:18px 20px;margin:0 0 28px;">
            <p style="margin:0 0 8px;font-size:14px;color:#52525b;">
              <span style="color:#18181f;font-weight:700;">Plan:</span> ${escapeHtml(plan)} — $${amount}/month
            </p>
            ${
              includes.length
                ? `<p style="margin:0;font-size:14px;color:#52525b;"><span style="color:#18181f;font-weight:700;">Includes:</span> ${escapeHtml(includes.join(", "))}</p>`
                : ""
            }
          </div>
          <div style="text-align:center;margin:0 0 28px;">
            <a href="${url}" style="display:inline-block;background:linear-gradient(100deg,#6366f1,#4f46e5 55%,#a855f7);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:16px 36px;border-radius:999px;letter-spacing:0.2px;">
              PAY NOW — $${amount}/month
            </a>
          </div>
          <p style="font-size:14px;line-height:1.6;margin:0 0 20px;color:#3f3f46;">
            After payment is confirmed we'll begin your setup within 24 hours.
          </p>
          <p style="font-size:14px;line-height:1.6;margin:0;color:#3f3f46;">
            Questions? Reply to this email or visit
            <a href="https://spotket.com" style="color:#4f46e5;text-decoration:none;">spotket.com</a>
          </p>
        </div>
        <div style="padding:20px 32px;background:#fafafa;border-top:1px solid #efeff4;text-align:center;">
          <p style="margin:0;font-size:13px;color:#71717a;">— Spotket Team</p>
          <p style="margin:4px 0 0;font-size:13px;color:#a1a1aa;">spotket.com | spotketllc@gmail.com</p>
        </div>
      </div>
    </div>`;

  return { subject, text, html };
}

/** Outbound cold-email campaign send — subject/body are already fully composed (lib/email-campaign.ts). */
export async function sendCampaignEmail(to: string, subject: string, body: string, trackingPixelUrl?: string): Promise<boolean> {
  const html =
    body
      .split("\n\n")
      .map((para) => `<p style="font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(para)}</p>`)
      .join("") + (trackingPixelUrl ? `<img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />` : "");
  return sendEmail(to, subject, body, shell(html));
}
