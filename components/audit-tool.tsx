"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";

/* ───────────────────────── types ───────────────────────── */

type Category = "speed" | "mobile" | "seo" | "reviews" | "conversion";
type CheckT = { id: string; category: Category; ok: boolean; label: string; fix: string };
type Psi = { performance: number; fcp: string; lcp: string; tbt: string; cls: string; speedIndex: string; screenshot: string | null };
type Google = { name: string; rating: number | null; reviews: number; address?: string | null; type?: string | null };
type Row = {
  name: string; host: string; you?: boolean; score: number | null; rating: number | null; reviews: number | null;
  chat: boolean | null; booking: boolean | null; tapToCall: boolean | null; mobile: boolean | null;
};
type LoadData = { url: string; host: string; title: string; https: boolean; ttfbMs: number; kb: number; redirects: number; kind?: string; kindName?: string; labels?: Record<Category, string> };
type Lookup = "found" | "none" | "unavailable" | "skipped";
type CatData = { score: number; checks: CheckT[]; psi?: Psi | null; google?: Google | null; lookup?: Lookup };
type CompData = { found: boolean; lookup?: Lookup; type: string | null; rows: Row[] };
type Done = {
  url: string; host: string; overall: number; scores: Record<Category, number>; checks: CheckT[]; fixes: CheckT[];
  passed: number; total: number; psi: Psi | null; google: Google | null; lookup?: Lookup; competitors: Row[]; token: string | null;
  labels?: Record<Category, string>; kind?: string; kindName?: string;
};
type StepId = "load" | Category | "competitors";
type Data = { load?: LoadData; speed?: CatData; mobile?: CatData; seo?: CatData; reviews?: CatData; conversion?: CatData; competitors?: CompData };
type Item = { text: string; state: "ok" | "bad" | "info" };

/* ───────────────────────── constants ───────────────────────── */

const LABEL: Record<Category, string> = { speed: "Speed", mobile: "Mobile", seo: "Google SEO", reviews: "Reviews", conversion: "Chat & booking" };
const CATS = Object.keys(LABEL) as Category[];

const STEPS: { id: StepId; title: string; doing: string }[] = [
  { id: "load", title: "Loading your site", doing: "Connecting to your server and downloading your homepage" },
  { id: "speed", title: "Checking speed", doing: "Measuring response time, page weight, scripts and images" },
  { id: "mobile", title: "Testing on mobile", doing: "Checking how your site behaves on a phone" },
  { id: "seo", title: "Scanning Google SEO", doing: "Reading titles, headings, schema and testing your links" },
  { id: "reviews", title: "Looking for reviews", doing: "Searching your page and Google Maps for reviews" },
  { id: "conversion", title: "Checking chat & booking", doing: "Looking for chat, online booking, forms and calls to action" },
  { id: "competitors", title: "Comparing local competitors", doing: "Finding businesses like yours nearby and scanning their sites" },
];

/** Online stores: trust and shopping checks instead of Google reviews and booking, no local competitor scan. */
const STORE_STEPS: Partial<Record<StepId, { title: string; doing: string }>> = {
  reviews: { title: "Checking trust signals", doing: "Looking for customer reviews, shipping & returns info and social links" },
  conversion: { title: "Checking shop & checkout", doing: "Looking for product pages, checkout or waitlist, email signup and chat" },
  competitors: { title: "Comparing competitors", doing: "Local competitor scan" },
};
const stepsFor = (kind?: string) => (kind === "store" ? STEPS.map((s) => ({ ...s, ...STORE_STEPS[s.id] })) : STEPS);

const CTA_TEXT = "Spotket can fix all of this for you.";
const CTA_SUB = "We rebuild your site for speed, mobile and Google, add 24/7 AI chat and online booking, so more customers find you and book.";
const CTA_SUB_STORE = "We rebuild your store for speed, mobile and Google, and add a 24/7 AI chat that answers sizing, shipping and order questions, so more visitors buy.";
const CTA_BUTTON = "Get a free preview of your upgraded site →";

const WHAT_WE_CHECK: { cat: Category; text: string }[] = [
  { cat: "speed", text: "Server response, page weight, render-blocking scripts, image formats." },
  { cat: "mobile", text: "Phone layout, tap-to-call, zoom, readable text, HTTPS." },
  { cat: "seo", text: "Title, description, headings, local schema, sitemap, broken links." },
  { cat: "reviews", text: "Reviews on your page, Google rating and review count." },
  { cat: "conversion", text: "AI or live chat, online booking, contact form, clear CTA." },
];

const tone = (n: number) =>
  n >= 90 ? { hex: "#34d399", text: "text-emerald-300", bg: "bg-emerald-400", word: "Great" }
  : n >= 70 ? { hex: "#a3e635", text: "text-lime-300", bg: "bg-lime-400", word: "Good" }
  : n >= 50 ? { hex: "#fbbf24", text: "text-amber-300", bg: "bg-amber-400", word: "Needs work" }
  : { hex: "#fb7185", text: "text-rose-300", bg: "bg-rose-500", word: "Poor" };

/** "Problem sentence. Fix sentence(s)." → headline + fix */
function splitFix(fix: string): { issue: string; how: string } {
  const i = fix.search(/[.!?]\s/);
  return i > 0 ? { issue: fix.slice(0, i + 1), how: fix.slice(i + 2) } : { issue: fix, how: "" };
}

function itemsFor(id: StepId, data: Data): Item[] | null {
  if (id === "load") {
    const d = data.load;
    if (!d) return null;
    return [
      { text: `Reached ${d.host}${d.redirects ? ` after ${d.redirects} redirect${d.redirects > 1 ? "s" : ""}` : ""}`, state: "ok" },
      { text: d.https ? "Secure connection (HTTPS)" : "No secure connection (HTTPS)", state: d.https ? "ok" : "bad" },
      { text: `Server answered in ${d.ttfbMs.toLocaleString()} ms`, state: d.ttfbMs < 800 ? "ok" : "bad" },
      { text: `Downloaded ${d.kb.toLocaleString()} KB of page code`, state: "info" },
      ...(d.kindName ? [{ text: `Business type: ${d.kindName} (checks below are for this kind of business)`, state: "info" as const }] : []),
    ];
  }
  if (id === "competitors") {
    const d = data.competitors;
    if (!d) return null;
    const rows = d.rows.filter((r) => !r.you);
    if (d.lookup === "skipped") return [{ text: "Online store: the local competitor scan is for local businesses, so it's skipped", state: "info" }];
    if (!rows.length)
      return [{ text: d.lookup === "unavailable" ? "Google Maps lookup unavailable right now, so competitors were skipped" : d.found ? "No nearby competitors with websites found on Google Maps" : "Couldn't match your business on Google Maps, so no competitor scan", state: "info" }];
    return [
      { text: `Found ${rows.length} nearby competitor${rows.length > 1 ? "s" : ""}${d.type ? ` (${d.type})` : ""} and scanned their sites`, state: "info" },
      ...rows.map((r) => ({ text: `${r.name}: ${r.score === null ? "site didn't load" : `${r.score}/100`}`, state: "info" as const })),
    ];
  }
  const d = data[id];
  if (!d) return null;
  const items: Item[] = d.checks.map((c) => ({ text: c.label, state: c.ok ? "ok" : "bad" }));
  if (id === "reviews" && d.lookup !== "skipped") {
    items.unshift(
      d.google
        ? { text: `Found on Google Maps: ${d.google.name}`, state: "info" }
        : { text: d.lookup === "unavailable" ? "Google Maps lookup unavailable right now (skipped, not counted)" : "No Google Maps listing matched this website", state: "info" },
    );
  }
  return items;
}

/* ───────────────────────── small pieces ───────────────────────── */

function Icon({ state }: { state: Item["state"] | "spin" | "wait" }) {
  if (state === "spin")
    return <span className="block h-5 w-5 animate-spin rounded-full border-2 border-brand-light/25 border-t-brand-light" aria-hidden />;
  if (state === "wait") return <span className="block h-5 w-5 rounded-full border-2 border-white/10" aria-hidden />;
  const cls = state === "ok" ? "bg-emerald-400/15 text-emerald-300" : state === "bad" ? "bg-rose-500/15 text-rose-300" : "bg-brand/20 text-brand-light";
  return (
    <span className={`audit-pop flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${cls}`} aria-hidden>
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {state === "ok" ? <path d="M3.5 8.5l3 3 6-7" /> : state === "bad" ? <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /> : <path d="M8 7.5v4M8 4.6v.1" />}
      </svg>
    </span>
  );
}

function CatIcon({ cat, className = "h-5 w-5" }: { cat: Category; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden {...p}>
      {cat === "speed" && <><path d="M12 14l4-5" /><path d="M3.5 17a9 9 0 1117 0" /></>}
      {cat === "mobile" && <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>}
      {cat === "seo" && <><circle cx="11" cy="11" r="6.5" /><path d="M20.5 20.5L16 16" /></>}
      {cat === "reviews" && <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />}
      {cat === "conversion" && <><path d="M4 5.5h16v10H9l-5 4z" /><path d="M8.5 10.5h7" /></>}
    </svg>
  );
}

function useCountUp(target: number, run: boolean, ms = 1600) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return n;
}

function ScoreRing({ score }: { score: number }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  const n = useCountUp(score, go);
  const t = tone(score);
  const R = 54;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-44 w-44 shrink-0 sm:h-52 sm:w-52">
      <div className="absolute inset-4 rounded-full blur-2xl" style={{ background: t.hex, opacity: 0.18 }} aria-hidden />
      <svg viewBox="0 0 128 128" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="64" cy="64" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" />
        <circle
          cx="64" cy="64" r={R} fill="none" stroke={t.hex} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={go ? C * (1 - score / 100) : C}
          style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1)", filter: `drop-shadow(0 0 6px ${t.hex}88)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold tabular-nums tracking-tight text-white sm:text-6xl" aria-label={`Score ${score} out of 100`}>{n}</span>
        <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">out of 100</span>
      </div>
    </div>
  );
}

function CategoryCard({ cat, label, score, passed, total, delay }: { cat: Category; label: string; score: number; passed: number; total: number; delay: number }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setGo(true), delay);
    return () => clearTimeout(id);
  }, [delay]);
  const n = useCountUp(score, go, 1200);
  const t = tone(score);
  return (
    <div className="audit-rise rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-center justify-between">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ${t.text}`}><CatIcon cat={cat} /></span>
        <span className={`text-[11px] font-semibold uppercase tracking-wider ${t.text}`}>{t.word}</span>
      </div>
      <p className="mt-4 text-sm text-neutral-400">{label}</p>
      <p className="text-3xl font-bold tabular-nums text-white">{n}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
        <div className={`h-full rounded-full ${t.bg}`} style={{ width: go ? `${Math.max(3, score)}%` : "0%", transition: "width 1.2s cubic-bezier(.22,1,.36,1)" }} />
      </div>
      <p className="mt-2 text-xs text-neutral-500">{passed} of {total} checks passed</p>
    </div>
  );
}

/** Phone mock-up with a real screenshot of their site (or a loading skeleton). */
function PhonePreview({ shot, host, title, scanning, small = false }: { shot: string | null; host?: string; title?: string; scanning: boolean; small?: boolean }) {
  const frameH = small ? 168 : 500;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loaded = !!shot && loadedSrc === shot;
  return (
    <div className={`relative mx-auto ${small ? "w-[86px]" : "w-[260px]"}`}>
      {!small && <div className="absolute -inset-8 rounded-[3rem] bg-brand/25 blur-3xl" aria-hidden />}
      <div className={`relative border border-white/15 bg-navy-950 shadow-2xl shadow-black/60 ${small ? "rounded-[1.1rem] p-1" : "rounded-[2.4rem] p-2.5"}`}>
        <div className={`relative overflow-hidden bg-navy-800 ${small ? "rounded-[0.85rem]" : "rounded-[1.9rem]"}`} style={{ height: frameH }}>
          <div className={`absolute inset-x-0 top-0 z-20 flex items-center justify-center bg-gradient-to-b from-black/60 to-transparent ${small ? "h-4" : "h-7"}`}>
            <span className={`rounded-full bg-black ${small ? "h-2 w-10" : "h-4 w-20"}`} />
          </div>
          {shot && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shot}
              alt={host ? `Screenshot of ${host} on a phone` : "Website screenshot"}
              onLoad={() => setLoadedSrc(shot)}
              className={`audit-shot absolute inset-x-0 top-0 w-full max-w-none transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
              style={{ height: "auto", ["--frame-h" as string]: `${frameH}px` }}
            />
          )}
          {!loaded && small && <div className="audit-skel absolute inset-0" />}
          {!loaded && !small && (
            <div className="absolute inset-0 flex flex-col gap-3 p-4 pt-10">
              <div className="audit-skel h-4 w-2/3 rounded" />
              <div className="audit-skel h-28 rounded-xl" />
              <div className="audit-skel h-3 w-full rounded" />
              <div className="audit-skel h-3 w-5/6 rounded" />
              <div className="audit-skel h-3 w-4/6 rounded" />
              <div className="audit-skel mt-2 h-10 w-1/2 rounded-full" />
              <div className="mt-auto text-center">
                <p className="truncate text-sm font-semibold text-white">{host ?? "Loading…"}</p>
                {title && <p className="mt-1 line-clamp-2 text-xs text-neutral-400">{title}</p>}
                <p className="mt-2 text-[11px] text-neutral-500">Capturing a live screenshot…</p>
              </div>
            </div>
          )}
          {scanning && (
            <>
              <div className="audit-scanline pointer-events-none absolute inset-x-0 z-10 h-24" aria-hidden />
              <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(rgba(129,140,248,0.06)_1px,transparent_1px)] bg-[size:100%_18px]" aria-hidden />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 018 0v3" />
    </svg>
  );
}

const Tick = ({ v }: { v: boolean | null }) =>
  v === null ? <span className="text-neutral-600">–</span> : v ? <span className="text-emerald-300">✓</span> : <span className="text-rose-300">✕</span>;

/* ───────────────────────── main ───────────────────────── */

const inputCls =
  "w-full rounded-xl border border-white/10 bg-navy-950/70 px-4 py-3.5 text-[15px] text-white placeholder:text-neutral-500 outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/20";

export function AuditTool() {
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [error, setError] = useState("");
  const [data, setData] = useState<Data>({});
  const [done, setDone] = useState<Done | null>(null);
  const [cur, setCur] = useState(0);
  const [shown, setShown] = useState(0);
  const [shot, setShot] = useState<string | null>(null);
  const [report, setReport] = useState<"locked" | "sending" | "open">("locked");
  const [reportMsg, setReportMsg] = useState("");
  const [reportErr, setReportErr] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (cur > 0 && window.innerWidth < 1024) activeRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [cur, shown]);

  // screenshot: a real capture of their homepage on a phone (Microlink, from the visitor's browser);
  // Google Lighthouse's own capture is used if that fails and Lighthouse is on.
  const loadUrl = data.load?.url;
  useEffect(() => {
    if (!loadUrl) return;
    let cancelled = false;
    const q = new URLSearchParams({
      url: loadUrl, screenshot: "true", meta: "false", fullPage: "true", type: "jpeg", "screenshot.type": "jpeg", "screenshot.quality": "70",
      "viewport.width": "390", "viewport.height": "844", "viewport.deviceScaleFactor": "1", "viewport.isMobile": "true", waitForTimeout: "600",
    });
    fetch(`https://api.microlink.io/?${q}`, { signal: AbortSignal.timeout(25_000) })
      .then((r) => r.json())
      .then((d) => {
        const src = d?.data?.screenshot?.url;
        if (!cancelled && typeof src === "string") setShot((s) => s ?? src);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [loadUrl]);
  const psiShot = data.speed?.psi?.screenshot ?? null;
  useEffect(() => {
    if (!psiShot) return;
    const id = setTimeout(() => setShot((s) => s ?? psiShot), 4000);
    return () => clearTimeout(id);
  }, [psiShot]);

  // pace the reveal: each step's real results tick in one by one, then the next step starts
  const steps = stepsFor(data.load?.kind);
  const step = steps[cur];
  const stepData = data[step.id];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => (phase === "scanning" ? itemsFor(step.id, data) : null), [phase, step.id, stepData]);
  useEffect(() => {
    if (phase !== "scanning" || !items) return;
    if (shown < items.length) {
      const per = Math.max(220, Math.min(650, 2100 / items.length));
      const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 450 : per);
      return () => clearTimeout(id);
    }
    if (cur < STEPS.length - 1) {
      const id = setTimeout(() => { setCur((c) => c + 1); setShown(0); }, 500);
      return () => clearTimeout(id);
    }
    if (done) {
      const id = setTimeout(() => {
        setPhase("done");
        requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }, 700);
      return () => clearTimeout(id);
    }
  }, [phase, items, shown, cur, done]);

  const progress = useMemo(() => {
    if (phase === "done") return 100;
    const frac = items && items.length ? shown / items.length : 0;
    return Math.min(99, Math.round(((cur + frac) / STEPS.length) * 100));
  }, [phase, items, shown, cur]);

  async function run(e: FormEvent) {
    e.preventDefault();
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setError("");
    setData({});
    setDone(null);
    setCur(0);
    setShown(0);
    setShot(null);
    setReport("locked");
    setReportMsg("");
    setReportErr("");
    setPhase("scanning");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    try {
      const res = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }), signal: ac.signal });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail || "Something went wrong. Please try again.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const ev = JSON.parse(line) as { step: string; data?: unknown; detail?: string };
          if (ev.step === "error") throw new Error(ev.detail || "Something went wrong. Please try again.");
          if (ev.step === "done") setDone(ev.data as Done);
          else setData((d) => ({ ...d, [ev.step]: ev.data }));
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError((err as Error).message);
      setPhase("idle");
    }
  }

  async function unlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!done) return;
    const d = new FormData(e.currentTarget);
    setReport("sending");
    setReportErr("");
    try {
      const res = await fetch("/api/audit/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: done.url,
          token: done.token,
          name: String(d.get("name") ?? ""),
          email: String(d.get("email") ?? ""),
          phone: String(d.get("phone") ?? ""),
          company: String(d.get("company") ?? ""),
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.detail || "Something went wrong. Please try again.");
      setReport("open");
      setReportMsg(
        j.emailed === false
          ? "Unlocked! Your emailed copy is delayed. If it isn't in your inbox soon, we'll send it by hand."
          : `Unlocked! A copy is on its way to ${String(d.get("email"))}.`,
      );
    } catch (err) {
      setReport("locked");
      setReportErr((err as Error).message);
    }
  }

  const reset = () => {
    abortRef.current?.abort();
    setPhase("idle");
    setDone(null);
    setData({});
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  };

  const ctaHref = `/contact?service=preview&from=audit${done ? `&website=${encodeURIComponent(done.url)}` : ""}`;

  return (
    <div ref={topRef} className="scroll-mt-20">
      {/* ── background ── */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] overflow-hidden" aria-hidden>
        <div className="absolute left-1/2 top-[-280px] h-[700px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.35),transparent)]" />
        <div className="absolute right-[-200px] top-[120px] h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.22),transparent)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      </div>

      {phase === "idle" && (
        <section className="px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
          <div className="mx-auto max-w-4xl text-center">
            <p className="audit-rise inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-light">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
              Free website audit
            </p>
            <h1 className="audit-rise mt-6 text-[2.6rem] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl" style={{ animationDelay: "60ms" }}>
              Is your website <span className="bg-gradient-to-r from-brand-light via-violet-300 to-accent bg-clip-text text-transparent">losing you customers?</span>
            </h1>
            <p className="audit-rise mx-auto mt-6 max-w-2xl text-base leading-relaxed text-neutral-400 sm:text-lg" style={{ animationDelay: "120ms" }}>
              Get a live scan of your speed, mobile experience, Google SEO, reviews, and chat &amp; booking, compared with competitors near you. Free, no signup.
            </p>
          </div>

          <form onSubmit={run} className="audit-rise mx-auto mt-10 max-w-3xl" style={{ animationDelay: "180ms" }}>
            <label htmlFor="audit-url" className="sr-only">Your website address</label>
            <div className="audit-input group rounded-2xl p-[1.5px] sm:rounded-[1.35rem]">
              <div className="flex flex-col gap-2 rounded-[0.95rem] bg-navy-950/95 p-2 sm:flex-row sm:items-center sm:rounded-[1.25rem]">
                <div className="flex flex-1 items-center gap-3 px-3">
                  <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-neutral-500 transition group-focus-within:text-brand-light" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                    <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
                  </svg>
                  <input
                    id="audit-url"
                    type="text"
                    inputMode="url"
                    autoComplete="url"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    placeholder="yourbusiness.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="h-14 w-full bg-transparent text-lg text-white placeholder:text-neutral-600 outline-none sm:h-16 sm:text-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-shimmer inline-flex h-14 items-center justify-center gap-2 rounded-xl px-7 text-base font-semibold text-white shadow-lg shadow-brand/30 transition-transform hover:scale-[1.02] active:scale-[0.98] sm:h-14"
                >
                  Scan my site
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 10h12M11 5l5 5-5 5" /></svg>
                </button>
              </div>
            </div>
            {error && <p className="mt-4 text-center text-sm text-rose-300" role="alert">{error}</p>}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-neutral-500">
              {["30+ real checks", "Live competitor comparison", "Takes about 20 seconds"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2"><Icon state="ok" />{t}</span>
              ))}
            </div>
          </form>

          <div className="mx-auto mt-24 max-w-6xl">
            <h2 className="text-center text-2xl font-bold text-white sm:text-3xl">What we check</h2>
            <p className="mt-3 text-center text-neutral-400">The five things that decide whether a visitor becomes a customer.</p>
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {WHAT_WE_CHECK.map(({ cat, text }) => (
                <div key={cat} className="card-glow rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-brand/40">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand-light"><CatIcon cat={cat} /></span>
                  <h3 className="mt-4 font-semibold text-white">{LABEL[cat]}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {phase === "scanning" && (
        <section className="px-4 pt-4 pb-24 sm:px-6 lg:pt-16" aria-live="polite">
          <div className="mx-auto max-w-5xl">
            <div className="sticky top-[67px] z-30 -mx-4 flex items-center gap-4 border-b border-white/5 bg-navy-950 px-4 py-3 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <div className="shrink-0 lg:hidden"><PhonePreview shot={shot} host={data.load?.host} title={data.load?.title} scanning small /></div>
              <div className="min-w-0 flex-1 lg:text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-light">Live scan</p>
                <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-white sm:text-5xl lg:mt-3">{data.load?.host ?? url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</h1>
                {data.load?.title && <p className="mt-1 line-clamp-2 text-xs text-neutral-500 lg:hidden">{data.load.title}</p>}
                <div className="mt-3 lg:mx-auto lg:mt-6 lg:max-w-xl">
                  <div className="flex justify-between gap-2 text-xs text-neutral-500"><span className="truncate">{step.title}…</span><span className="tabular-nums">{progress}%</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                    <div className="audit-bar h-full rounded-full" style={{ width: `${Math.max(3, progress)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:mt-10 lg:grid-cols-[300px_1fr] lg:gap-14">
              <div className="hidden lg:block"><PhonePreview shot={shot} host={data.load?.host} title={data.load?.title} scanning /></div>
              <ol className="space-y-3">
                {steps.map((s, i) => {
                  const st = i < cur ? "done" : i === cur ? "active" : "wait";
                  const its = st === "wait" ? null : itemsFor(s.id, data);
                  const visible = st === "done" ? its ?? [] : st === "active" ? (its ?? []).slice(0, shown) : [];
                  const bad = (its ?? []).filter((x) => x.state === "bad").length;
                  return (
                    <li
                      key={s.id}
                      ref={st === "active" ? activeRef : undefined}
                      className={`scroll-mt-64 scroll-mb-6 rounded-2xl border p-4 transition-all duration-500 sm:p-5 ${st === "active" ? "border-brand/40 bg-brand/[0.07] shadow-[0_0_40px_-12px_rgba(99,102,241,0.6)]" : st === "done" ? "border-white/10 bg-white/[0.03]" : "border-white/5 bg-transparent opacity-50"}`}
                    >
                      <div className="flex items-center gap-3">
                        {st === "done" ? <Icon state="ok" /> : st === "active" ? <Icon state="spin" /> : <Icon state="wait" />}
                        <span className={`flex-1 font-semibold ${st === "wait" ? "text-neutral-500" : "text-white"}`}>{s.title}{st === "active" ? "…" : ""}</span>
                        {st === "done" && s.id !== "load" && s.id !== "competitors" && (
                          <span className={`text-xs font-medium ${bad ? "text-amber-300" : "text-emerald-300"}`}>{bad ? `${bad} issue${bad > 1 ? "s" : ""}` : "All good"}</span>
                        )}
                      </div>
                      {st === "active" && shown === 0 && <p className="mt-2 pl-8 text-sm text-neutral-500">{s.doing}</p>}
                      {st === "active" && visible.length > 0 && (
                        <ul className="mt-3 space-y-2 pl-8">
                          {visible.map((it, k) => (
                            <li key={k} className="audit-item flex items-start gap-2.5 text-sm text-neutral-300"><Icon state={it.state} /><span className="leading-5">{it.text}</span></li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
            <p className="mt-10 text-center text-xs text-neutral-600">
              Every result comes from a check run on your live site just now.{" "}
              <button type="button" onClick={reset} className="underline decoration-neutral-700 underline-offset-2 hover:text-neutral-400">Cancel</button>
            </p>
          </div>
        </section>
      )}

      {phase === "done" && done && (
        <Results done={done} shot={shot} report={report} reportMsg={reportMsg} reportErr={reportErr} onUnlock={unlock} onReset={reset} ctaHref={ctaHref} />
      )}
    </div>
  );
}

/* ───────────────────────── results ───────────────────────── */

function Results({
  done, shot, report, reportMsg, reportErr, onUnlock, onReset, ctaHref,
}: {
  done: Done; shot: string | null; report: "locked" | "sending" | "open"; reportMsg: string; reportErr: string;
  onUnlock: (e: FormEvent<HTMLFormElement>) => void; onReset: () => void; ctaHref: string;
}) {
  const t = tone(done.overall);
  const top = done.fixes.slice(0, 3);
  const locked = report !== "open";
  const rows = done.competitors;
  const others = rows.filter((r) => !r.you && r.score !== null);
  const you = rows.find((r) => r.you);
  const beat = you && you.score !== null ? others.filter((r) => (r.score ?? 0) > you.score!).length : 0;

  return (
    <section className="px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
      <div className="mx-auto max-w-5xl">
        {/* score header */}
        <div className="audit-rise relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 sm:p-10">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl" style={{ background: t.hex, opacity: 0.12 }} aria-hidden />
          <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
              <ScoreRing score={done.overall} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-light">Your website score</p>
                <h1 className="mt-2 break-all text-3xl font-bold tracking-tight text-white sm:text-4xl">{done.host}</h1>
                <p className={`mt-2 text-lg font-semibold ${t.text}`}>{t.word}</p>
                <p className="mt-1 text-sm text-neutral-400">{done.passed} of {done.total} checks passed · {done.fixes.length} issue{done.fixes.length === 1 ? "" : "s"} found</p>
                {done.google && done.google.rating !== null && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-neutral-300">
                    <span className="text-amber-300">★ {done.google.rating.toFixed(1)}</span> {done.google.reviews} Google reviews
                  </p>
                )}
              </div>
            </div>
            {shot && (
              <div className="hidden md:block">
                <div className="h-56 w-32 overflow-hidden rounded-2xl border border-white/15 shadow-xl shadow-black/50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shot} alt={`${done.host} on a phone`} className="w-full max-w-none" style={{ height: "auto" }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* breakdown */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {CATS.map((c, i) => {
            const cs = done.checks.filter((x) => x.category === c);
            return <div key={c} className={i === CATS.length - 1 ? "col-span-2 lg:col-span-1" : ""}><CategoryCard cat={c} label={(done.labels ?? LABEL)[c]} score={done.scores[c]} passed={cs.filter((x) => x.ok).length} total={cs.length} delay={250 + i * 110} /></div>;
          })}
        </div>

        {done.psi && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Largest content", done.psi.lcp], ["First content", done.psi.fcp], ["Blocking time", done.psi.tbt], ["Layout shift", done.psi.cls]].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500">{k}</p>
                <p className="mt-1 font-semibold text-white">{v}</p>
              </div>
            ))}
            <p className="col-span-full text-xs text-neutral-600">Google Lighthouse, mobile, run on your homepage during this scan.</p>
          </div>
        )}

        {/* top 3 */}
        <div className="mt-14">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{top.length ? `Your top ${top.length} issue${top.length > 1 ? "s" : ""}` : "No major issues found"}</h2>
          <p className="mt-2 text-neutral-400">{top.length ? "Ranked by how much they cost you in customers. Here's how to fix each one." : "Your site passed every check we ran. Nice work."}</p>
          <div className="mt-6 space-y-4">
            {top.map((f, i) => {
              const { issue, how } = splitFix(f.fix);
              return (
                <div key={f.id} className="audit-rise flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:gap-5 sm:p-6" style={{ animationDelay: `${600 + i * 120}ms` }}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-lg font-bold text-rose-300">{i + 1}</span>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                      <CatIcon cat={f.category} className="h-3.5 w-3.5" />{(done.labels ?? LABEL)[f.category]}
                    </span>
                    <p className="mt-2 font-semibold leading-snug text-white">{issue}</p>
                    {how && <p className="mt-2 text-sm leading-relaxed text-neutral-400"><span className="font-semibold text-emerald-300">Fix: </span>{how}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* full report (locked) */}
        <div className="mt-14">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Your full report</h2>
          <p className="mt-2 text-neutral-400">
            Every issue with the exact fix, everything that&apos;s working{rows.length ? ", and how you stack up against competitors near you" : ""}.
          </p>
          <div className={`relative mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] transition-[max-height] duration-700 ${locked ? "max-h-[760px]" : "max-h-[20000px]"}`}>
            <div
              className={`p-5 transition-[filter,opacity] duration-700 sm:p-8 ${locked ? "pointer-events-none select-none opacity-80 blur-[5px]" : "opacity-100 blur-0"}`}
              aria-hidden={locked}
            >
              <FullReport done={done} />
            </div>

            {locked && (
              <div className="absolute inset-0 flex items-start justify-center bg-gradient-to-b from-navy-950/0 via-navy-950/25 to-navy-950/90 px-4 pt-24 sm:pt-32">
                <div className="audit-rise w-full max-w-md rounded-3xl border border-brand/40 bg-navy-900/95 p-6 shadow-[0_0_80px_-20px_rgba(99,102,241,0.8)] sm:p-8">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/20 text-brand-light"><Lock /></div>
                  <h3 className="mt-4 text-center text-xl font-bold text-white sm:text-2xl">Unlock your full report — free</h3>
                  <p className="mt-2 text-center text-sm text-neutral-400">
                    All {done.fixes.length} issue{done.fixes.length === 1 ? "" : "s"} with exact fixes{rows.length > 1 ? `, plus ${rows.length - 1} local competitor${rows.length > 2 ? "s" : ""} compared` : ""}. Opens instantly and we email you a copy.
                  </p>
                  <form onSubmit={onUnlock} className="mt-5 space-y-3">
                    <input name="name" required autoComplete="name" placeholder="Your name" className={inputCls} aria-label="Your name" />
                    <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Email" className={inputCls} aria-label="Email" />
                    <input name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="Phone" className={inputCls} aria-label="Phone" />
                    <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                    <button type="submit" disabled={report === "sending"} className="btn-shimmer h-13 w-full rounded-xl py-3.5 text-base font-semibold text-white shadow-lg shadow-brand/30 transition-transform active:scale-[0.98] disabled:opacity-70">
                      {report === "sending" ? "Unlocking…" : "Unlock my full report"}
                    </button>
                    {reportErr && <p className="text-center text-sm text-rose-300" role="alert">{reportErr}</p>}
                    <p className="text-center text-xs text-neutral-500">We&apos;ll email your report and may follow up about your results. No spam, ever.</p>
                  </form>
                </div>
              </div>
            )}
          </div>
          {!locked && reportMsg && (
            <p className="audit-rise mt-4 flex items-center gap-2 text-sm text-emerald-300" role="status"><Icon state="ok" />{reportMsg}</p>
          )}
          {!locked && rows.length > 1 && you && you.score !== null && (
            <p className="mt-2 text-sm text-neutral-400">
              {beat ? `${beat} of ${others.length} nearby competitor${others.length > 1 ? "s" : ""} scored higher than you.` : `You scored higher than all ${others.length} nearby competitors we checked.`}
            </p>
          )}
        </div>

        {/* CTA */}
        <div className="audit-rise relative mt-16 overflow-hidden rounded-3xl border border-brand/40 bg-gradient-to-br from-brand/25 via-navy-900 to-accent/20 p-8 text-center sm:p-14">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-brand/30 blur-3xl" aria-hidden />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{CTA_TEXT}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-neutral-300">{done.kind === "store" ? CTA_SUB_STORE : CTA_SUB}</p>
            <Link href={ctaHref} className="btn-shimmer mt-8 inline-flex min-h-14 items-center justify-center rounded-2xl px-7 py-4 text-base font-semibold text-white shadow-xl shadow-brand/40 transition-transform hover:scale-[1.02] active:scale-[0.98] sm:text-lg">
              {CTA_BUTTON}
            </Link>
            <p className="mt-4 text-xs text-neutral-400">Free, no obligation. See your new site before you decide.</p>
          </div>
        </div>

        <p className="mt-10 text-center">
          <button type="button" onClick={onReset} className="text-sm text-neutral-500 underline decoration-neutral-700 underline-offset-4 hover:text-neutral-300">Scan another website</button>
        </p>
      </div>
    </section>
  );
}

function FullReport({ done }: { done: Done }): ReactNode {
  const good = done.checks.filter((c) => c.ok);
  const rows = done.competitors;
  return (
    <div className="space-y-10">
      <div>
        <h3 className="text-lg font-semibold text-white">Every issue, most important first ({done.fixes.length})</h3>
        <ol className="mt-4 divide-y divide-white/5">
          {done.fixes.map((f, i) => {
            const { issue, how } = splitFix(f.fix);
            return (
              <li key={f.id} className="flex gap-4 py-4">
                <span className="w-6 shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-neutral-500">{i + 1}.</span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">{(done.labels ?? LABEL)[f.category]}</p>
                  <p className="mt-1 font-medium text-white">{issue}</p>
                  {how && <p className="mt-1 text-sm leading-relaxed text-neutral-400"><span className="text-emerald-300">Fix: </span>{how}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-white">You vs. competitors near you</h3>
        {rows.length > 1 ? (
          <>
            <p className="mt-1 text-sm text-neutral-500">Same checks for every site: homepage, Google rating, chat, booking, mobile.</p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wider text-neutral-500">
                  <tr><th className="px-4 py-3 font-medium">Business</th><th className="px-3 py-3 font-medium">Score</th><th className="px-3 py-3 font-medium">Google</th><th className="px-3 py-3 text-center font-medium">Chat</th><th className="px-3 py-3 text-center font-medium">Booking</th><th className="px-3 py-3 text-center font-medium">Tap to call</th><th className="px-3 py-3 text-center font-medium">Mobile</th></tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rows.map((r) => (
                    <tr key={r.host} className={r.you ? "bg-brand/10" : ""}>
                      <td className="px-4 py-3"><p className={`font-medium ${r.you ? "text-brand-light" : "text-white"}`}>{r.you ? "You" : r.name}</p><p className="text-xs text-neutral-500">{r.host}</p></td>
                      <td className="px-3 py-3 font-bold tabular-nums" style={{ color: r.score === null ? "#737373" : tone(r.score).hex }}>{r.score ?? "n/a"}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-neutral-300">{r.rating !== null ? <><span className="text-amber-300">★ {r.rating.toFixed(1)}</span> <span className="text-neutral-500">({r.reviews})</span></> : "–"}</td>
                      <td className="px-3 py-3 text-center"><Tick v={r.chat} /></td>
                      <td className="px-3 py-3 text-center"><Tick v={r.booking} /></td>
                      <td className="px-3 py-3 text-center"><Tick v={r.tapToCall} /></td>
                      <td className="px-3 py-3 text-center"><Tick v={r.mobile} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-neutral-400">
            {done.lookup === "unavailable" ? "Google Maps was unavailable during this scan, so we couldn't pull nearby competitors. Ask us and we'll run the comparison by hand." : done.google ? "We couldn't find nearby competitors with websites on Google Maps." : "We couldn't match your website to a Google Maps listing, so we couldn't pull nearby competitors automatically. Ask us and we'll run the comparison by hand."}
          </p>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-white">Already working ({good.length})</h3>
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {good.map((c) => (
            <li key={c.id} className="flex items-start gap-2.5 text-sm text-neutral-300"><Icon state="ok" /><span>{c.label}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
