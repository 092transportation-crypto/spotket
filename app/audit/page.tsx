import { AuditTool } from "@/components/audit-tool";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/audit",
  "Free Website Audit",
  "Free website audit for local businesses: get a score for speed, mobile, Google search, reviews, and chat & booking in seconds, plus 3 quick fixes.",
);

const CHECKS = [
  ["Speed", "How fast your server responds and how heavy the page is."],
  ["Mobile", "Whether the site fits phones and has tap-to-call."],
  ["Google search", "Titles, descriptions, headings and local business info."],
  ["Reviews", "Whether visitors can see your reviews and star rating."],
  ["Chat & booking", "Whether visitors can chat, book or request a quote 24/7."],
];

export default function AuditPage() {
  return (
    <div className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Free website audit</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          How does your website score?
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-400">
          Enter your website and get a free score for speed, mobile, Google search, reviews, and chat &amp; booking,
          plus 3 quick fixes. Takes about 10 seconds. No signup.
        </p>
      </div>
      <div className="mt-10">
        <AuditTool />
      </div>
      <div className="mx-auto mt-20 max-w-4xl">
        <h2 className="text-center text-xl font-semibold text-white">What we check</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CHECKS.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-navy-900/60 p-5">
              <h3 className="text-sm font-semibold text-white">{t}</h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-400">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
