import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getLead, isSuppressed, updateLeadRow } from "@/lib/outreach/db";
import { writeDraft } from "@/lib/outreach/writer";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface Props {
  params: Promise<{ id: string }>;
}

// POST -> Gemini writes (or rewrites) the draft. Never sends anything; the draft waits for review.
export async function POST(_request: NextRequest, { params }: Props) {
  const { id } = await params;
  try {
    const lead = await getLead(id);
    if (!lead) return NextResponse.json({ detail: "Lead not found" }, { status: 404 });
    if (!["new", "drafted", "skipped"].includes(lead.status)) {
      return NextResponse.json({ detail: `Can't draft a lead with status "${lead.status}".` }, { status: 409 });
    }
    if (!lead.email) return NextResponse.json({ detail: "Find an email first — this lead has none." }, { status: 400 });
    if (!lead.site_signals) return NextResponse.json({ detail: "Scan the website first so the email is based on real facts." }, { status: 400 });
    if (await isSuppressed(lead.email)) {
      await updateLeadRow(id, { status: "unsubscribed" });
      return NextResponse.json({ detail: "This address is on the unsubscribe list." }, { status: 409 });
    }
    try {
      const draft = await writeDraft(lead);
      await updateLeadRow(id, { draft_subject: draft.subject, draft_body: draft.body, status: "drafted", approved_at: null, last_error: null });
      return NextResponse.json({ ok: true, ...draft });
    } catch (err) {
      await updateLeadRow(id, { last_error: (err as Error).message.slice(0, 500) });
      return NextResponse.json({ ok: false, detail: (err as Error).message }, { status: 502 });
    }
  } catch (err) {
    return NextResponse.json({ detail: (err as Error).message }, { status: 502 });
  }
}
