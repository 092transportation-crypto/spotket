import { NextResponse } from "next/server";
import { DAILY_SEND_LIMIT, MIN_SECONDS_BETWEEN_SENDS, getSendConfig } from "@/lib/outreach/config";
import { claimNextApproved, isSuppressed, releaseClaim, sendStats, updateLeadRow } from "@/lib/outreach/db";
import { sendViaResend } from "@/lib/outreach/sender";
import { validateDraft } from "@/lib/outreach/writer";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * POST -> sends AT MOST ONE approved email. The review screen calls this in a
 * loop with a random 60–180 s pause between calls. Guards enforced here,
 * regardless of what the browser does:
 *   - only status "approved" (set by a human on the review screen) is sendable
 *   - 25/day cap (America/New_York day), counted from sent_at
 *   - at least 45 s since the previous send
 *   - the address is re-checked against the unsubscribe list right before sending
 */
export async function POST() {
  const { config, missing } = getSendConfig();
  if (!config) {
    return NextResponse.json({ sent: false, reason: `Sending isn't configured. Missing: ${missing.join(", ")}` }, { status: 400 });
  }

  try {
    const stats = await sendStats();
    if (stats.remainingToday <= 0) {
      return NextResponse.json({ sent: false, done: true, reason: `Daily limit of ${DAILY_SEND_LIMIT} reached.`, stats });
    }
    if (stats.lastSentAt) {
      const since = (Date.now() - new Date(stats.lastSentAt).getTime()) / 1000;
      if (since < MIN_SECONDS_BETWEEN_SENDS) {
        return NextResponse.json({ sent: false, retryAfter: Math.ceil(MIN_SECONDS_BETWEEN_SENDS - since), reason: "Too soon after the last send.", stats });
      }
    }

    const lead = await claimNextApproved();
    if (!lead) return NextResponse.json({ sent: false, done: true, reason: "No approved emails in the queue.", stats });

    // Re-check the cap now that this send is counted (guards against two tabs racing).
    const after = await sendStats();
    if (after.sentToday > DAILY_SEND_LIMIT) {
      await releaseClaim(lead.id, "Held back: daily limit reached.");
      return NextResponse.json({ sent: false, done: true, reason: `Daily limit of ${DAILY_SEND_LIMIT} reached.`, stats: after });
    }

    if (!lead.email) {
      await releaseClaim(lead.id, "No email address.", "drafted");
      return NextResponse.json({ sent: false, reason: `${lead.name}: no email address — moved back to drafted.` });
    }
    if (await isSuppressed(lead.email)) {
      await releaseClaim(lead.id, "Address is on the unsubscribe list.", "unsubscribed");
      return NextResponse.json({ sent: false, reason: `${lead.name}: unsubscribed — not sent.` });
    }
    const problem = validateDraft(lead.draft_subject ?? "", lead.draft_body ?? "");
    if (problem) {
      await releaseClaim(lead.id, problem, "drafted");
      return NextResponse.json({ sent: false, reason: `${lead.name}: ${problem} Moved back to drafted.` });
    }

    try {
      const resendId = await sendViaResend(config, lead.email, lead);
      await updateLeadRow(lead.id, { resend_id: resendId, last_error: null });
      return NextResponse.json({ sent: true, lead: { id: lead.id, name: lead.name, email: lead.email }, stats: await sendStats() });
    } catch (err) {
      // Back to drafted (not approved) so a failing address doesn't retry forever; the error shows on the review screen.
      await releaseClaim(lead.id, (err as Error).message, "drafted");
      return NextResponse.json({ sent: false, reason: `${lead.name}: ${(err as Error).message}` }, { status: 502 });
    }
  } catch (err) {
    return NextResponse.json({ sent: false, reason: (err as Error).message }, { status: 502 });
  }
}
