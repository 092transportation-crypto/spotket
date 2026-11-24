/**
 * Outreach tool configuration. Every key/secret comes from the environment —
 * nothing is hardcoded. See docs/outreach.md for where to get each one.
 */

export const OUTREACH_STATUSES = [
  "new",
  "drafted",
  "approved",
  "sent",
  "replied",
  "not_interested",
  "client",
  "skipped",
  "unsubscribed",
] as const;
export type OutreachStatus = (typeof OUTREACH_STATUSES)[number];

/** Statuses the admin may set by hand from the tracking table. */
export const MANUAL_STATUSES: OutreachStatus[] = ["new", "drafted", "replied", "not_interested", "client", "skipped"];

export function isOutreachStatus(v: unknown): v is OutreachStatus {
  return typeof v === "string" && (OUTREACH_STATUSES as readonly string[]).includes(v);
}

export const DAILY_SEND_LIMIT = 25;
export const MAX_BODY_WORDS = 90;
/** Server-side floor between two sends, independent of the UI's random delay. */
export const MIN_SECONDS_BETWEEN_SENDS = 45;
/** Random delay range the review screen waits between sends. */
export const SEND_DELAY_RANGE_SECONDS: [number, number] = [60, 180];
/** "Today" for the daily cap is measured in this timezone. */
export const SEND_TIMEZONE = "America/New_York";

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export interface SendConfig {
  resendApiKey: string;
  fromEmail: string;
  fromHeader: string;
  replyTo: string | null;
  senderName: string;
  mailingAddress: string;
  unsubscribeBaseUrl: string;
}

/**
 * Returns the full sending config, or a list of what's missing. Sending is
 * refused unless every item is present and OUTREACH_SENDING_ENABLED=true.
 */
export function getSendConfig(): { config: SendConfig | null; missing: string[] } {
  const env = process.env;
  const missing: string[] = [];
  if (env.OUTREACH_SENDING_ENABLED !== "true") missing.push("OUTREACH_SENDING_ENABLED=true");
  if (!env.RESEND_API_KEY) missing.push("RESEND_API_KEY");
  if (!env.SENDER_DOMAIN) missing.push("SENDER_DOMAIN");
  if (!env.SENDER_NAME) missing.push("SENDER_NAME");
  if (!env.MAILING_ADDRESS) missing.push("MAILING_ADDRESS");
  if (!env.OUTREACH_UNSUBSCRIBE_BASE_URL) missing.push("OUTREACH_UNSUBSCRIBE_BASE_URL");
  if (missing.length) return { config: null, missing };

  const domain = env.SENDER_DOMAIN!.trim().replace(/^@/, "");
  const local = (env.SENDER_LOCAL_PART || "hello").trim();
  const fromEmail = `${local}@${domain}`;
  const senderName = env.SENDER_NAME!.trim();
  return {
    missing: [],
    config: {
      resendApiKey: env.RESEND_API_KEY!,
      fromEmail,
      fromHeader: `${senderName.replace(/[<>"]/g, "")} at Spotket <${fromEmail}>`,
      replyTo: env.OUTREACH_REPLY_TO?.trim() || null,
      senderName,
      mailingAddress: env.MAILING_ADDRESS!.trim(),
      unsubscribeBaseUrl: env.OUTREACH_UNSUBSCRIBE_BASE_URL!.trim().replace(/\/+$/, ""),
    },
  };
}
