/**
 * Supabase access for the outreach tool (outreach_leads + outreach_suppressions).
 * Server-side only; uses the service-role key, same env vars as lib/supabase.ts.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DAILY_SEND_LIMIT, SEND_TIMEZONE, type OutreachStatus } from "./config";
import type { SiteSignals } from "./site-scan";

let cached: SupabaseClient | null | undefined;

export function outreachDb(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  cached = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return cached;
}

export class OutreachDbError extends Error {}

function db(): SupabaseClient {
  const client = outreachDb();
  if (!client) throw new OutreachDbError("Supabase is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
  return client;
}

export interface OutreachLead {
  id: string;
  place_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  rating: number | null;
  rating_count: number | null;
  search_query: string | null;
  email: string | null;
  emails_found: string[];
  email_status: "pending" | "found" | "none" | "error";
  site_signals: SiteSignals | null;
  draft_subject: string | null;
  draft_body: string | null;
  status: OutreachStatus;
  approved_at: string | null;
  sent_at: string | null;
  resend_id: string | null;
  last_error: string | null;
  notes: string | null;
  unsubscribe_token: string;
  created_at: string;
  updated_at: string;
}

function check<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new OutreachDbError(`${what}: ${res.error.message}`);
  return res.data;
}

export async function listLeads(filters: { status?: string; email?: string; q?: string }): Promise<OutreachLead[]> {
  let query = db().from("outreach_leads").select("*").order("created_at", { ascending: false }).limit(1000);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.email) query = query.eq("email_status", filters.email);
  if (filters.q) {
    const q = filters.q.replace(/[%,()]/g, " ").trim();
    if (q) query = query.or(`name.ilike.%${q}%,address.ilike.%${q}%,search_query.ilike.%${q}%`);
  }
  return check(await query, "listLeads") as OutreachLead[];
}

export async function getLead(id: string): Promise<OutreachLead | null> {
  return check(await db().from("outreach_leads").select("*").eq("id", id).maybeSingle(), "getLead") as OutreachLead | null;
}

export async function updateLeadRow(id: string, fields: Partial<OutreachLead>): Promise<void> {
  check(await db().from("outreach_leads").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id), "updateLead");
}

/** Inserts new leads, silently skipping any place_id already stored. Returns how many were new. */
export async function insertLeadsSkipDuplicates(rows: Array<Partial<OutreachLead> & { place_id: string; name: string }>): Promise<number> {
  if (!rows.length) return 0;
  const ids = rows.map((r) => r.place_id);
  const existing = check(await db().from("outreach_leads").select("place_id").in("place_id", ids), "dedupe") as Array<{ place_id: string }>;
  const seen = new Set(existing.map((e) => e.place_id));
  const fresh = rows.filter((r) => !seen.has(r.place_id));
  if (!fresh.length) return 0;
  // ignoreDuplicates covers a race with a concurrent search.
  const inserted = check(
    await db().from("outreach_leads").upsert(fresh, { onConflict: "place_id", ignoreDuplicates: true }).select("id"),
    "insertLeads",
  ) as Array<{ id: string }>;
  return inserted.length;
}

export async function isSuppressed(email: string): Promise<boolean> {
  const row = check(
    await db().from("outreach_suppressions").select("email").eq("email", email.trim().toLowerCase()).maybeSingle(),
    "isSuppressed",
  );
  return Boolean(row);
}

/** Adds the address to the do-not-contact list and marks every lead using it. */
export async function suppressEmail(email: string, reason = "unsubscribed"): Promise<void> {
  const e = email.trim().toLowerCase();
  check(await db().from("outreach_suppressions").upsert({ email: e, reason }, { onConflict: "email", ignoreDuplicates: true }), "suppress");
  check(
    await db()
      .from("outreach_leads")
      .update({ status: "unsubscribed", updated_at: new Date().toISOString() })
      .ilike("email", e),
    "markUnsubscribed",
  );
}

export async function leadByUnsubscribeToken(token: string): Promise<OutreachLead | null> {
  return check(
    await db().from("outreach_leads").select("*").eq("unsubscribe_token", token).maybeSingle(),
    "leadByToken",
  ) as OutreachLead | null;
}

/** Midnight today in SEND_TIMEZONE, as an ISO timestamp. */
export function startOfSendDay(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SEND_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const sinceMidnightMs = ((get("hour") * 60 + get("minute")) * 60 + get("second")) * 1000 + now.getMilliseconds();
  return new Date(now.getTime() - sinceMidnightMs).toISOString();
}

export async function sendStats(): Promise<{ sentToday: number; remainingToday: number; lastSentAt: string | null; approvedQueued: number }> {
  const client = db();
  const since = startOfSendDay();
  const today = await client.from("outreach_leads").select("id", { count: "exact", head: true }).gte("sent_at", since);
  if (today.error) throw new OutreachDbError(`sendStats: ${today.error.message}`);
  const last = check(
    await client.from("outreach_leads").select("sent_at").not("sent_at", "is", null).order("sent_at", { ascending: false }).limit(1),
    "lastSent",
  ) as Array<{ sent_at: string }>;
  const queued = await client.from("outreach_leads").select("id", { count: "exact", head: true }).eq("status", "approved");
  if (queued.error) throw new OutreachDbError(`sendStats: ${queued.error.message}`);
  const sentToday = today.count ?? 0;
  return {
    sentToday,
    remainingToday: Math.max(0, DAILY_SEND_LIMIT - sentToday),
    lastSentAt: last[0]?.sent_at ?? null,
    approvedQueued: queued.count ?? 0,
  };
}

/**
 * Atomically claims the oldest approved lead for sending: flips approved ->
 * sending only if it's still approved, and stamps sent_at now so it counts
 * toward today's cap immediately (a concurrent tab sees it).
 */
export async function claimNextApproved(): Promise<OutreachLead | null> {
  const client = db();
  const candidates = check(
    await client.from("outreach_leads").select("id").eq("status", "approved").order("approved_at", { ascending: true }).limit(5),
    "nextApproved",
  ) as Array<{ id: string }>;
  for (const c of candidates) {
    const claimed = check(
      await client
        .from("outreach_leads")
        .update({ status: "sent", sent_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("id", c.id)
        .eq("status", "approved")
        .select("*"),
      "claim",
    ) as OutreachLead[];
    if (claimed.length) return claimed[0];
  }
  return null;
}

/** Puts a claimed lead back in the queue (send failed or was blocked). */
export async function releaseClaim(id: string, error: string, status: OutreachStatus = "approved"): Promise<void> {
  check(
    await db()
      .from("outreach_leads")
      .update({ status, sent_at: null, last_error: error.slice(0, 1000), updated_at: new Date().toISOString() })
      .eq("id", id),
    "release",
  );
}

export { DAILY_SEND_LIMIT };
