"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type Category = "speed" | "mobile" | "seo" | "reviews" | "conversion";
const LABEL: Record<Category, string> = {
  speed: "Speed",
  mobile: "Mobile",
  seo: "Google search (SEO)",
  reviews: "Reviews",
  conversion: "Chat & booking",
};
type Result = {
  url: string;
  host: string;
  overall: number;
  scores: Record<Category, number>;
  fixes: { id: string; category: Category; fix: string }[];
  moreFixes: number;
  passed: number;
  total: number;
};

const CTA_TEXT =
  "Spotket can fix all of this for you. We optimize your site for speed, mobile and Google so more customers find you and book.";
const CTA_BUTTON = "Get a free preview of your upgraded site →";

const tone = (n: number) =>
  n >= 90 ? { bar: "bg-emerald-400", text: "text-emerald-300", word: "Great" }
  : n >= 70 ? { bar: "bg-lime-400", text: "text-lime-300", word: "Good" }
  : n >= 50 ? { bar: "bg-amber-400", text: "text-amber-300", word: "Needs work" }
  : { bar: "bg-rose-500", text: "text-rose-300", word: "Poor" };

const inputCls =
  "w-full rounded-xl border border-white/10 bg-navy-950/60 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/30";

export function AuditTool() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [report, setReport] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [reportMsg, setReportMsg] = useState("");

  async function run(e: FormEvent) {
    e.preventDefault();
    setStatus("running");
    setError("");
    setResult(null);
    setReport("idle");
    try {
      const res = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong. Please try again.");
      setResult(data);
      setStatus("done");
      requestAnimationFrame(() => document.getElementById("audit-results")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  async function sendReport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!result) return;
    const d = new FormData(e.currentTarget);
    setReport("sending");
    setReportMsg("");
    try {
      const res = await fetch("/api/audit/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: result.url,
          name: String(d.get("name") ?? ""),
          email: String(d.get("email") ?? ""),
          phone: String(d.get("phone") ?? ""),
          business: String(d.get("business") ?? ""),
          company: String(d.get("company") ?? ""),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong. Please try again.");
      setReport("sent");
      setReportMsg(data.emailed === false ? "Got it! Your report is on its way. If it doesn't arrive in a few minutes, we'll send it by hand." : "");
    } catch (err) {
      setReport("error");
      setReportMsg((err as Error).message);
    }
  }

  const ctaHref = `/contact?service=preview&from=audit${result ? `&website=${encodeURIComponent(result.url)}` : ""}`;

  return (
    <div>
      <form onSubmit={run} className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row">
        <label htmlFor="audit-url" className="sr-only">Your website</label>
        <input
          id="audit-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          required
          placeholder="yourbusiness.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className={`${inputCls} sm:flex-1`}
        />
        <button
          type="submit"
          disabled={status === "running"}
          className="btn-shimmer inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-70"
        >
          {status === "running" ? "Checking…" : "Run my free audit"}
        </button>
      </form>
      {status === "running" && (
        <p className="mt-4 text-center text-sm text-neutral-400" role="status">
          Checking speed, mobile, Google search, reviews, and chat &amp; booking… this takes a few seconds.
        </p>
      )}
      {status === "error" && (
        <p className="mt-4 text-center text-sm text-rose-300" role="alert">{error}</p>
      )}

      {result && (
        <div id="audit-results" className="mx-auto mt-14 max-w-3xl scroll-mt-24">
          <div className="rounded-2xl border border-white/10 bg-navy-900/60 p-6 sm:p-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none" strokeWidth="3" strokeLinecap="round"
                    className={tone(result.overall).text}
                    stroke="currentColor"
                    strokeDasharray={`${result.overall} 100`}
                  />
                </svg>
                <div className="text-center">
                  <div className="text-4xl font-bold text-white">{result.overall}</div>
                  <div className="text-[11px] uppercase tracking-widest text-neutral-400">out of 100</div>
                </div>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Your score</p>
                <h2 className="mt-1 text-2xl font-bold text-white">{result.host}</h2>
                <p className="mt-2 text-sm text-neutral-400">
                  {result.passed} of {result.total} checks passed · {tone(result.overall).word}
                </p>
              </div>
            </div>

            <ul className="mt-8 space-y-4">
              {(Object.keys(LABEL) as Category[]).map((c) => {
                const t = tone(result.scores[c]);
                return (
                  <li key={c}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="text-neutral-300">{LABEL[c]}</span>
                      <span className="font-semibold text-white">
                        {result.scores[c]} <span className={`ml-1 text-xs font-normal ${t.text}`}>{t.word}</span>
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/5">
                      <div className={`h-2 rounded-full ${t.bar}`} style={{ width: `${Math.max(3, result.scores[c])}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-navy-900/60 p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-white">
              {result.fixes.length ? "3 quick fixes" : "No quick fixes needed"}
            </h3>
            <ol className="mt-4 space-y-4">
              {result.fixes.map((f, i) => (
                <li key={f.id} className="flex gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/20 text-sm font-semibold text-brand-light">{i + 1}</span>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-neutral-500">{LABEL[f.category]}</p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-200">{f.fix}</p>
                  </div>
                </li>
              ))}
            </ol>
            {result.moreFixes > 0 && (
              <p className="mt-5 text-sm text-neutral-400">
                + {result.moreFixes} more {result.moreFixes === 1 ? "issue" : "issues"} in your full report.
              </p>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-brand/40 bg-gradient-to-b from-brand/15 via-navy-900 to-navy-900 p-6 sm:p-8">
            {report === "sent" ? (
              <div className="text-center" role="status">
                <h3 className="text-lg font-semibold text-white">Your full report is on its way</h3>
                <p className="mt-2 text-sm text-neutral-300">{reportMsg || "Check your inbox in a minute (and your spam folder, just in case)."}</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-white">Get the full report, free</h3>
                <p className="mt-1 text-sm text-neutral-400">Every issue we found, ranked by impact, emailed to you.</p>
                <form onSubmit={sendReport} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input name="name" required autoComplete="name" placeholder="Your name" className={inputCls} aria-label="Your name" />
                  <input name="business" autoComplete="organization" placeholder="Business name (optional)" className={inputCls} aria-label="Business name" />
                  <input name="email" type="email" required autoComplete="email" placeholder="Email" className={inputCls} aria-label="Email" />
                  <input name="phone" type="tel" required autoComplete="tel" placeholder="Phone" className={inputCls} aria-label="Phone" />
                  <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                  <button
                    type="submit"
                    disabled={report === "sending"}
                    className="btn-shimmer rounded-xl px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.01] active:scale-95 disabled:opacity-70 sm:col-span-2"
                  >
                    {report === "sending" ? "Sending…" : "Email me the full report"}
                  </button>
                  {report === "error" && <p className="text-sm text-rose-300 sm:col-span-2" role="alert">{reportMsg}</p>}
                  <p className="text-xs text-neutral-500 sm:col-span-2">
                    We&apos;ll email your report and may follow up about your results. No spam, ever.
                  </p>
                </form>
              </>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-navy-900/60 p-6 text-center sm:p-8">
            <p className="mx-auto max-w-xl text-base leading-relaxed text-neutral-200">{CTA_TEXT}</p>
            <Link
              href={ctaHref}
              className="btn-shimmer mt-6 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95"
            >
              {CTA_BUTTON}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
