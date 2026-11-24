import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { MANUAL_STATUSES, isOutreachStatus } from "@/lib/outreach/config";
import { getLead, isSuppressed, updateLeadRow, type OutreachLead } from "@/lib/outreach/db";
import { validateDraft } from "@/lib/outreach/writer";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * PATCH { action, ... }
 *   save    { subject, body, email? } — edit the draft (an approved draft goes back to "drafted" and must be re-approved)
 *   approve {}                        — only a valid draft with a non-suppressed email can be approved
 *   skip    {}
 *   status  { status }                — manual tracking: new/drafted/replied/not_interested/client/skipped
 *   notes   { notes }
 */
export async function PATCH(request: NextRequest, { params }: Props) {
  const { id } = await params;
  let body: { action?: string; subject?: string; body?: string; email?: string; status?: string; notes?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request body" }, { status: 400 });
  }

  try {
    const lead = await getLead(id);
    if (!lead) return NextResponse.json({ detail: "Lead not found" }, { status: 404 });
    if (lead.status === "unsubscribed" && body.action !== "notes") {
      return NextResponse.json({ detail: "This lead unsubscribed and can't be contacted again." }, { status: 409 });
    }
    if (lead.status === "sent" && (body.action === "save" || body.action === "approve")) {
      return NextResponse.json({ detail: "Already sent." }, { status: 409 });
    }

    const fields: Partial<OutreachLead> = {};
    switch (body.action) {
      case "save": {
        fields.draft_subject = String(body.subject ?? "").trim().slice(0, 200);
        fields.draft_body = String(body.body ?? "").trim().slice(0, 3000);
        if (body.email !== undefined) {
          const email = String(body.email).trim().toLowerCase();
          if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
            return NextResponse.json({ detail: "That email address doesn't look valid." }, { status: 400 });
          }
          fields.email = email || null;
          fields.email_status = email ? "found" : "none";
        }
        if (lead.status === "approved") {
          fields.status = "drafted";
          fields.approved_at = null;
        }
        if (lead.status === "new") fields.status = "drafted";
        break;
      }
      case "approve": {
        const problem = validateDraft(lead.draft_subject ?? "", lead.draft_body ?? "");
        if (problem) return NextResponse.json({ detail: problem }, { status: 400 });
        if (!lead.email) return NextResponse.json({ detail: "No email address for this lead." }, { status: 400 });
        if (await isSuppressed(lead.email)) {
          await updateLeadRow(id, { status: "unsubscribed" });
          return NextResponse.json({ detail: "This address is on the unsubscribe list." }, { status: 409 });
        }
        fields.status = "approved";
        fields.approved_at = new Date().toISOString();
        fields.last_error = null;
        break;
      }
      case "skip":
        fields.status = "skipped";
        fields.approved_at = null;
        break;
      case "status": {
        if (!isOutreachStatus(body.status) || !MANUAL_STATUSES.includes(body.status)) {
          return NextResponse.json({ detail: `status must be one of: ${MANUAL_STATUSES.join(", ")}` }, { status: 400 });
        }
        if (lead.status === "sent" && ["new", "drafted"].includes(body.status)) {
          return NextResponse.json({ detail: "A sent lead can only move to replied, not interested, client or skipped." }, { status: 400 });
        }
        fields.status = body.status;
        if (body.status !== "approved") fields.approved_at = null;
        break;
      }
      case "notes":
        fields.notes = String(body.notes ?? "").slice(0, 5000);
        break;
      default:
        return NextResponse.json({ detail: "Unknown action" }, { status: 400 });
    }

    await updateLeadRow(id, fields);
    return NextResponse.json({ ok: true, lead: { ...lead, ...fields } });
  } catch (err) {
    return NextResponse.json({ detail: (err as Error).message }, { status: 502 });
  }
}
