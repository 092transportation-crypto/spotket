"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Status = "new" | "drafted" | "approved" | "sent" | "replied" | "not_interested" | "client" | "skipped" | "unsubscribed";
type EmailStatus = "pending" | "found" | "none" | "error";

interface SiteSignals {
  loadMs: number | null;
  bookingTools: string[];
  bookingPhrases: string[];
  chatWidgets: string[];
  hasViewportMeta: boolean;
  https: boolean;
}

interface Lead {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  rating: number | null;
  rating_count: number | null;
  search_query: string | null;
  email: string | null;
  emails_found: string[];
  email_status: EmailStatus;
  site_signals: SiteSignals | null;
  draft_subject: string | null;
  draft_body: string | null;
  status: Status;
  sent_at: string | null;
  last_error: string | null;
  created_at: string;
}

interface Stats {
  sentToday: number;
  remainingToday: number;
  lastSentAt: string | null;
  approvedQueued: number;
}

interface Setup {
  places: boolean;
  gemini: boolean;
  sendingReady: boolean;
  sendingMissing: string[];
  fromEmail: string | null;
}

const STATUS_LABEL: Record<Status, string> = {
  new: "New",
  drafted: "Drafted",
  approved: "Approved",
  sent: "Sent",
  replied: "Replied",
  not_interested: "Not interested",
  client: "Client",
  skipped: "Skipped",
  unsubscribed: "Unsubscribed",
};
const STATUS_COLOR: Record<Status, string> = {
  new: "text-brand-light",
  drafted: "text-amber-300",
  approved: "text-sky-300",
  sent: "text-emerald-300",
  replied: "text-emerald-400",
  not_interested: "text-neutral-400",
  client: "text-emerald-200",
  skipped: "text-neutral-500",
  unsubscribed: "text-red-400",
};
const MANUAL: Status[] = ["new", "drafted", "replied", "not_interested", "client", "skipped"];
const MAX_WORDS = 90;
const DELAY: [number, number] = [60, 180];

const input = "rounded-lg border border-white/15 bg-navy-950 px-3 py-2 text-sm text-white outline-none focus:border-brand";
const btn = "rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-neutral-200 transition-colors hover:bg-white/5 disabled:opacity-40";
const card = "rounded-xl border border-white/10 bg-navy-900/60 p-4";

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function siteFacts(s: SiteSignals | null): string {
  if (!s) return "not scanned";
  const parts = [
    s.bookingTools.length ? `booking: ${s.bookingTools.join(", ")}` : s.bookingPhrases.length ? "booking text, no tool" : "no online booking found",
    s.chatWidgets.length ? `chat: ${s.chatWidgets.join(", ")}` : "no chat found",
  ];
  if (s.loadMs != null) parts.push(`${(s.loadMs / 1000).toFixed(1)}s load`);
  if (!s.hasViewportMeta) parts.push("no mobile viewport");
  if (!s.https) parts.push("no https");
  return parts.join(" · ");
}

async function fetchOutreach(): Promise<{ ok: true; data: { leads: Lead[]; stats: Stats; setup: Setup } } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/admin/outreach/leads");
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.detail || `HTTP ${res.status}` };
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export function OutreachSection() {
  const [view, setView] = useState<"Leads" | "Review" | "Send">("Leads");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterEmail, setFilterEmail] = useState("");
  const [filterText, setFilterText] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const apply = useCallback((r: { ok: true; data: { leads: Lead[]; stats: Stats; setup: Setup } } | { ok: false; error: string }) => {
    if (r.ok) {
      setLeads(r.data.leads);
      setStats(r.data.stats);
      setSetup(r.data.setup);
      setLoadError(null);
    } else {
      setLoadError(r.error);
    }
  }, []);

  const load = useCallback(async () => apply(await fetchOutreach()), [apply]);

  useEffect(() => {
    let cancelled = false;
    fetchOutreach().then((r) => {
      if (!cancelled) apply(r);
    });
    return () => {
      cancelled = true;
    };
  }, [apply]);

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (!filterStatus || l.status === filterStatus) &&
        (!filterEmail || l.email_status === filterEmail) &&
        (!q || [l.name, l.address, l.email, l.search_query].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [leads, filterStatus, filterEmail, filterText]);

  const counts = useMemo(() => {
    const c: Partial<Record<Status, number>> = {};
    for (const l of leads) c[l.status] = (c[l.status] ?? 0) + 1;
    return c;
  }, [leads]);

  async function runSearch() {
    if (!query.trim()) return;
    setBusy("search");
    setMessage(null);
    try {
      const res = await fetch("/api/admin/outreach/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setMessage(res.ok ? `Found ${data.found} · added ${data.added} new · skipped ${data.duplicates} duplicates` : data.detail);
      await load();
    } finally {
      setBusy(null);
    }
  }

  async function bulk(kind: "scan" | "draft") {
    const targets =
      kind === "scan"
        ? leads.filter((l) => l.email_status === "pending" && l.website && l.status === "new")
        : leads.filter((l) => l.status === "new" && l.email && l.site_signals);
    if (!targets.length) {
      setMessage(kind === "scan" ? "No leads waiting for an email check." : "No new leads with an email and a scanned site.");
      return;
    }
    setBusy(kind);
    let ok = 0;
    for (let i = 0; i < targets.length; i++) {
      setMessage(`${kind === "scan" ? "Checking websites" : "Writing drafts"}… ${i + 1}/${targets.length} (${targets[i].name})`);
      const res = await fetch(`/api/admin/outreach/leads/${targets[i].id}/${kind}`, { method: "POST" }).catch(() => null);
      const data = res ? await res.json().catch(() => ({})) : {};
      if (res?.ok && data.ok !== false) ok++;
    }
    setMessage(
      kind === "scan" ? `Checked ${targets.length} sites · ${ok} completed (see Email column).` : `Wrote ${ok} of ${targets.length} drafts. Review them in the Review tab.`,
    );
    setBusy(null);
    await load();
  }

  async function patch(id: string, payload: Record<string, unknown>): Promise<string | null> {
    const res = await fetch(`/api/admin/outreach/leads/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return data.detail || `HTTP ${res.status}`;
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...data.lead } : l)));
    return null;
  }

  async function single(id: string, kind: "scan" | "draft") {
    setBusy(`${kind}-${id}`);
    const res = await fetch(`/api/admin/outreach/leads/${id}/${kind}`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) setMessage(data.detail || "Failed");
    setBusy(null);
    await load();
  }

  if (loadError) {
    return (
      <div className={card}>
        <p className="text-sm text-red-300">Couldn&apos;t load outreach data: {loadError}</p>
        <p className="mt-2 text-xs text-neutral-500">If this says a table doesn&apos;t exist, run supabase-outreach.sql in the Supabase SQL editor.</p>
      </div>
    );
  }

  return (
    <div>
      {setup && (!setup.places || !setup.gemini || !setup.sendingReady) && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-xs text-amber-200">
          <p className="font-semibold">Setup incomplete</p>
          <ul className="mt-1 list-disc pl-5 text-amber-200/80">
            {!setup.places && <li>GOOGLE_PLACES_API_KEY not set — lead search is off.</li>}
            {!setup.gemini && <li>GEMINI_API_KEY not set — the email writer is off.</li>}
            {!setup.sendingReady && <li>Sending is off. Missing: {setup.sendingMissing.join(", ")}</li>}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-white/10">
        {(["Leads", "Review", "Send"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-2 text-xs font-semibold ${view === v ? "border-b-2 border-brand text-white" : "text-neutral-500 hover:text-neutral-300"}`}
          >
            {v}
            {v === "Review" && counts.drafted ? ` (${counts.drafted})` : ""}
            {v === "Send" && counts.approved ? ` (${counts.approved})` : ""}
          </button>
        ))}
      </div>

      {message && <p className="mt-3 text-xs text-neutral-300">{message}</p>}

      {view === "Leads" && (
        <>
          <div className={`${card} mt-4`}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">Find leads</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runSearch()}
                placeholder="dentists Columbia MD"
                className={`${input} min-w-[240px] flex-1`}
              />
              <button onClick={runSearch} disabled={!!busy} className="btn-shimmer rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">
                {busy === "search" ? "Searching…" : "Search Google"}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => bulk("scan")} disabled={!!busy} className={btn}>
                Find emails for new leads
              </button>
              <button onClick={() => bulk("draft")} disabled={!!busy} className={btn}>
                Write drafts for new leads with email
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={input}>
              <option value="">All statuses ({leads.length})</option>
              {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]} ({counts[s] ?? 0})
                </option>
              ))}
            </select>
            <select value={filterEmail} onChange={(e) => setFilterEmail(e.target.value)} className={input}>
              <option value="">Any email</option>
              <option value="found">Email found</option>
              <option value="none">No email</option>
              <option value="pending">Not checked</option>
              <option value="error">Site error</option>
            </select>
            <input value={filterText} onChange={(e) => setFilterText(e.target.value)} placeholder="Filter by name, city, search…" className={`${input} min-w-[200px] flex-1`} />
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-navy-900/60">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-widest text-neutral-500">
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-xs text-neutral-500">
                      No leads match.
                    </td>
                  </tr>
                )}
                {filtered.map((l) => (
                  <tr key={l.id} className="border-b border-white/5 align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{l.name}</p>
                      <p className="text-xs text-neutral-500">{l.address}</p>
                      <p className="mt-1 text-[11px] text-neutral-600">{siteFacts(l.site_signals)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-300">
                      {l.phone && <p>{l.phone}</p>}
                      {l.website && (
                        <a href={l.website} target="_blank" rel="noreferrer noopener" className="text-brand-light hover:underline">
                          {l.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "").slice(0, 40)}
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-300">{l.rating != null ? `${l.rating} (${l.rating_count ?? 0})` : "—"}</td>
                    <td className="px-4 py-3 text-xs">
                      {l.email_status === "found" && <span className="text-emerald-300">{l.email}</span>}
                      {l.email_status === "none" && <span className="text-neutral-500">No email</span>}
                      {l.email_status === "pending" && <span className="text-neutral-500">Not checked</span>}
                      {l.email_status === "error" && <span className="text-red-300" title={l.last_error ?? ""}>Site error</span>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {MANUAL.includes(l.status) || l.status === "sent" ? (
                        <select
                          value={l.status}
                          onChange={async (e) => {
                            const err = await patch(l.id, { action: "status", status: e.target.value });
                            if (err) setMessage(err);
                          }}
                          className={`rounded-md border border-white/10 bg-navy-950 px-2 py-1 ${STATUS_COLOR[l.status]}`}
                        >
                          {l.status === "sent" && <option value="sent">Sent</option>}
                          {MANUAL.filter((s) => l.status !== "sent" || !["new", "drafted"].includes(s)).map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABEL[s]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={STATUS_COLOR[l.status]}>{STATUS_LABEL[l.status]}</span>
                      )}
                      {l.sent_at && <p className="mt-1 text-[11px] text-neutral-600">{new Date(l.sent_at).toLocaleDateString()}</p>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {l.website && ["new", "drafted", "skipped"].includes(l.status) && (
                          <button onClick={() => single(l.id, "scan")} disabled={!!busy} className={btn}>
                            {busy === `scan-${l.id}` ? "…" : "Scan"}
                          </button>
                        )}
                        {l.email && l.site_signals && ["new", "skipped"].includes(l.status) && (
                          <button onClick={() => single(l.id, "draft")} disabled={!!busy} className={btn}>
                            {busy === `draft-${l.id}` ? "…" : "Draft"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {view === "Review" && <ReviewQueue leads={leads.filter((l) => l.status === "drafted")} patch={patch} redraft={(id) => single(id, "draft")} busy={busy} />}

      {view === "Send" && <SendQueue leads={leads.filter((l) => l.status === "approved")} stats={stats} setup={setup} patch={patch} reload={load} />}
    </div>
  );
}

function ReviewQueue({
  leads,
  patch,
  redraft,
  busy,
}: {
  leads: Lead[];
  patch: (id: string, p: Record<string, unknown>) => Promise<string | null>;
  redraft: (id: string) => void;
  busy: string | null;
}) {
  if (!leads.length) return <p className="mt-4 text-sm text-neutral-500">No drafts waiting for review.</p>;
  return (
    <div className="mt-4 space-y-4">
      <p className="text-xs text-neutral-500">
        Nothing sends until you approve it. Your name, Spotket, your mailing address and a one-click unsubscribe link are added to every email automatically.
      </p>
      {leads.map((l) => (
        <DraftCard key={`${l.id}|${l.draft_subject}|${l.draft_body}|${l.email}`} lead={l} patch={patch} redraft={redraft} busy={busy} />
      ))}
    </div>
  );
}

function DraftCard({
  lead,
  patch,
  redraft,
  busy,
}: {
  lead: Lead;
  patch: (id: string, p: Record<string, unknown>) => Promise<string | null>;
  redraft: (id: string) => void;
  busy: string | null;
}) {
  const [subject, setSubject] = useState(lead.draft_subject ?? "");
  const [body, setBody] = useState(lead.draft_body ?? "");
  const [email, setEmail] = useState(lead.email ?? "");
  const [error, setError] = useState<string | null>(lead.last_error);
  const [saving, setSaving] = useState(false);

  const dirty = subject !== (lead.draft_subject ?? "") || body !== (lead.draft_body ?? "") || email !== (lead.email ?? "");
  const count = words(body);

  async function save(): Promise<boolean> {
    setSaving(true);
    const err = await patch(lead.id, { action: "save", subject, body, email });
    setSaving(false);
    setError(err);
    return !err;
  }

  async function approve() {
    if (dirty && !(await save())) return;
    setSaving(true);
    const err = await patch(lead.id, { action: "approve" });
    setSaving(false);
    setError(err);
  }

  return (
    <div className={card}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-semibold text-white">{lead.name}</p>
          <p className="text-[11px] text-neutral-500">{siteFacts(lead.site_signals)}</p>
        </div>
        {lead.website && (
          <a href={lead.website} target="_blank" rel="noreferrer noopener" className="text-xs text-brand-light hover:underline">
            Open website
          </a>
        )}
      </div>
      <div className="mt-3 grid gap-2">
        <label className="text-[11px] uppercase tracking-widest text-neutral-500">
          To
          <input value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} mt-1 w-full`} />
          {lead.emails_found.length > 1 && <span className="mt-1 block normal-case tracking-normal text-neutral-600">Also found: {lead.emails_found.filter((e) => e !== email).join(", ")}</span>}
        </label>
        <label className="text-[11px] uppercase tracking-widest text-neutral-500">
          Subject
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className={`${input} mt-1 w-full`} />
        </label>
        <label className="text-[11px] uppercase tracking-widest text-neutral-500">
          Body <span className={count >= MAX_WORDS ? "text-red-400" : "text-neutral-600"}>{count}/{MAX_WORDS - 1} words max</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} className={`${input} mt-1 w-full font-sans normal-case tracking-normal`} />
        </label>
      </div>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={approve} disabled={saving || count >= MAX_WORDS || !email} className="btn-shimmer rounded-lg px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-40">
          Approve
        </button>
        <button onClick={save} disabled={saving || !dirty} className={btn}>
          Save edits
        </button>
        <button onClick={() => redraft(lead.id)} disabled={saving || !!busy} className={btn}>
          {busy === `draft-${lead.id}` ? "Rewriting…" : "Rewrite with AI"}
        </button>
        <button
          onClick={async () => {
            const err = await patch(lead.id, { action: "skip" });
            setError(err);
          }}
          disabled={saving}
          className={btn}
        >
          Skip
        </button>
      </div>
    </div>
  );
}

function SendQueue({
  leads,
  stats,
  setup,
  patch,
  reload,
}: {
  leads: Lead[];
  stats: Stats | null;
  setup: Setup | null;
  patch: (id: string, p: Record<string, unknown>) => Promise<string | null>;
  reload: () => Promise<void>;
}) {
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const stopRef = useRef(false);

  const add = (line: string) => setLog((prev) => [`${new Date().toLocaleTimeString()}  ${line}`, ...prev].slice(0, 50));

  async function wait(seconds: number) {
    for (let s = seconds; s > 0; s--) {
      if (stopRef.current) return;
      setCountdown(s);
      await sleep(1000);
    }
    setCountdown(null);
  }

  async function start() {
    stopRef.current = false;
    setRunning(true);
    add("Sending started. Keep this tab open; it pauses if you close it.");
    while (!stopRef.current) {
      const res = await fetch("/api/admin/outreach/send-next", { method: "POST" }).catch(() => null);
      const data = res ? await res.json().catch(() => ({})) : { reason: "Network error" };
      if (data.sent) add(`Sent to ${data.lead.name} <${data.lead.email}>`);
      else add(data.reason || "Not sent");
      await reload();
      if (data.done || (!data.sent && !data.retryAfter && res && res.status === 400)) break;
      const delay = data.retryAfter ?? Math.floor(DELAY[0] + Math.random() * (DELAY[1] - DELAY[0]));
      add(`Waiting ${delay}s before the next send…`);
      await wait(delay);
    }
    setCountdown(null);
    setRunning(false);
    add("Sending stopped.");
  }

  return (
    <div className="mt-4 space-y-4">
      <div className={`${card} flex flex-wrap items-center gap-6`}>
        <div>
          <p className="text-xs text-neutral-500">Sent today</p>
          <p className="text-2xl font-bold text-white">
            {stats?.sentToday ?? 0}
            <span className="text-sm text-neutral-500"> / 25</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500">Approved, waiting</p>
          <p className="text-2xl font-bold text-white">{leads.length}</p>
        </div>
        <div className="text-xs text-neutral-500">
          From: {setup?.fromEmail ?? "not configured"}
          <br />
          Random {DELAY[0]}–{DELAY[1]}s between sends · max 25/day (US Eastern)
        </div>
        <div className="ml-auto">
          {running ? (
            <button onClick={() => (stopRef.current = true)} className={btn}>
              Stop{countdown != null ? ` (next in ${countdown}s)` : ""}
            </button>
          ) : (
            <button onClick={start} disabled={!setup?.sendingReady || !leads.length || (stats?.remainingToday ?? 0) <= 0} className="btn-shimmer rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">
              Start sending
            </button>
          )}
        </div>
      </div>

      {!setup?.sendingReady && <p className="text-xs text-amber-200">Sending is off until these are set: {setup?.sendingMissing.join(", ")}</p>}

      {leads.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-navy-900/60">
          <table className="w-full min-w-[640px] text-left text-sm">
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b border-white/5">
                  <td className="px-4 py-3 text-white">{l.name}</td>
                  <td className="px-4 py-3 text-xs text-neutral-300">{l.email}</td>
                  <td className="px-4 py-3 text-xs text-neutral-400">{l.draft_subject}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => patch(l.id, { action: "status", status: "drafted" })} disabled={running} className={btn}>
                      Unapprove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {log.length > 0 && (
        <pre className="max-h-64 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] leading-relaxed text-neutral-400">{log.join("\n")}</pre>
      )}
    </div>
  );
}
