import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getLead, isSuppressed, updateLeadRow } from "@/lib/outreach/db";
import { scanSite } from "@/lib/outreach/site-scan";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface Props {
  params: Promise<{ id: string }>;
}

// POST -> visits homepage + /contact, stores any public email (or marks "none") and the site facts.
export async function POST(_request: NextRequest, { params }: Props) {
  const { id } = await params;
  try {
    const lead = await getLead(id);
    if (!lead) return NextResponse.json({ detail: "Lead not found" }, { status: 404 });
    if (!lead.website) {
      await updateLeadRow(id, { email_status: "none", last_error: "No website listed on Google." });
      return NextResponse.json({ ok: true, email: null, email_status: "none" });
    }
    try {
      const scan = await scanSite(lead.website);
      const email = scan.bestEmail;
      const suppressed = email ? await isSuppressed(email) : false;
      await updateLeadRow(id, {
        email,
        emails_found: scan.emails.slice(0, 20),
        email_status: email ? "found" : "none",
        site_signals: scan.signals,
        last_error: null,
        ...(suppressed ? { status: "unsubscribed" as const } : {}),
      });
      return NextResponse.json({ ok: true, email, email_status: email ? "found" : "none", suppressed });
    } catch (err) {
      await updateLeadRow(id, { email_status: "error", last_error: (err as Error).message.slice(0, 500) });
      return NextResponse.json({ ok: false, email_status: "error", detail: (err as Error).message });
    }
  } catch (err) {
    return NextResponse.json({ detail: (err as Error).message }, { status: 502 });
  }
}
