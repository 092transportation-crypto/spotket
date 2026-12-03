import type { Metadata } from "next";
import Link from "next/link";
import { TierIcon } from "@/components/icons";
import { PRICING_TIERS } from "@/lib/site";

/**
 * HIDDEN sales page for the Pro tier (AI receptionist). Shown to prospects by link only:
 * not linked from the nav, footer or /pricing, not in the sitemap, and noindex.
 * Do not add Pro to /pricing or PRICING_TIERS until the owner says so.
 */
export const metadata: Metadata = {
  title: "Spotket Pro",
  description: "Everything in the Growth Package plus an AI receptionist that answers your phone 24/7.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

const GROWTH = PRICING_TIERS[0];

const RECEPTIONIST = [
  {
    title: "Answers every call, 24/7",
    body: "Nights, weekends, holidays, and when you're on a job. Callers talk to a natural-sounding assistant that knows your business, not a voicemail box.",
  },
  {
    title: "Books appointments",
    body: "It checks your real calendar for open times and books the caller in while they're on the phone, then sends you the details.",
  },
  {
    title: "Answers your FAQs",
    body: "Hours, service area, prices you're happy to share, what to expect. You approve the answers, and it never makes up a price or a promise.",
  },
  {
    title: "Texts back missed calls",
    body: "If a caller hangs up before the assistant can help, they get a friendly text right away so the lead doesn't go to a competitor.",
  },
  {
    title: "A summary of every call",
    body: "After each call you get a short text and email: who called, what they need, their number, and whether an appointment was booked.",
  },
  {
    title: "Hands off to you when it matters",
    body: "Emergencies or callers who ask for a person can be transferred to your cell, with a quick note on what the call is about.",
  },
];

const STEPS = [
  ["We learn your business", "A 20-minute call: services, hours, service area, how you book, and what you never want said."],
  ["We build and test your receptionist", "We set up the voice, your answers and your calendar, then call it ourselves until it sounds right."],
  ["You try it before it goes live", "You call it, ask hard questions, and approve it. Then we forward your business line to it."],
];

const FAQ = [
  ["Will callers know it's an AI?", "It speaks naturally, and if anyone asks, it says it's the business's virtual assistant. It never pretends to be a specific person."],
  ["Do I keep my phone number?", "Yes. Your existing number forwards to the receptionist, so nothing changes for your customers."],
  ["Which calendars does it work with?", "Google Calendar and Outlook through a booking calendar we set up for you, so it only offers times you're actually free."],
  ["What if it can't answer something?", "It takes a message with the caller's details and texts you right away. You can also have urgent calls transferred to your cell."],
];

export default function ProPage() {
  return (
    <div className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Spotket Pro</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Never miss another call
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-400">
          Everything in the Growth Package, plus an AI receptionist that answers your phone 24/7, books
          appointments, and sends you a summary of every call.
        </p>
      </div>

      <div className="mx-auto mt-14 max-w-md">
        <div className="flex flex-col rounded-2xl border border-brand/50 bg-gradient-to-b from-brand/15 via-navy-900 to-navy-900 p-7">
          <TierIcon icon="phone" featured />
          <h2 className="mt-4 text-lg font-semibold text-white">Pro</h2>
          <p className="mt-3 flex items-baseline gap-1">
            <span className="text-4xl font-bold text-white">$1,000</span>
            <span className="text-sm text-neutral-400">/month</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            The full Growth Package and an AI receptionist on your business phone line.
          </p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-neutral-500">AI receptionist</p>
          <ul className="mt-3 space-y-3">
            {[
              "Answers calls 24/7 with a natural voice",
              "Books appointments into your calendar",
              "Answers your FAQs the way you approve",
              "Texts back callers who hang up early",
              "A text + email summary of every call",
              "Up to 1,000 call minutes a month included",
            ].map((f) => (
              <li key={f} className="flex gap-3 text-sm leading-relaxed text-neutral-300">
                <span className="mt-0.5 text-brand-light">✓</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-neutral-500">Plus everything in Growth</p>
          <ul className="mt-3 space-y-3">
            {GROWTH.features.slice(0, 5).map((f) => (
              <li key={f} className="flex gap-3 text-sm leading-relaxed text-neutral-400">
                <span className="mt-0.5 text-brand-light">✓</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/contact"
            className="btn-shimmer mt-8 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95"
          >
            Talk to us about Pro
          </Link>
          <p className="mt-4 text-center text-xs leading-relaxed text-neutral-500">
            3-month minimum, then month to month. Cancel with 30 days&apos; notice. Pro terms are set out in your
            written agreement.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-24 max-w-5xl">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">What the receptionist does</h2>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {RECEPTIONIST.map((r) => (
            <div key={r.title} className="rounded-2xl border border-white/10 bg-navy-900/60 p-6">
              <h3 className="text-base font-semibold text-white">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">{r.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-24 max-w-3xl">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">How setup works</h2>
        <ol className="mt-10 space-y-4">
          {STEPS.map(([t, b], i) => (
            <li key={t} className="flex gap-4 rounded-2xl border border-white/10 bg-navy-900/60 p-6">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/20 text-sm font-semibold text-brand-light">
                {i + 1}
              </span>
              <div>
                <h3 className="text-base font-semibold text-white">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-400">{b}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mx-auto mt-24 max-w-3xl">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">Questions</h2>
        <dl className="mt-10 space-y-4">
          {FAQ.map(([q, a]) => (
            <div key={q} className="rounded-2xl border border-white/10 bg-navy-900/60 p-6">
              <dt className="text-base font-semibold text-white">{q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-neutral-400">{a}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto mt-16 max-w-xl text-center">
        <Link href="/contact" className="text-sm font-semibold text-brand-light transition-colors hover:text-white">
          Book a free 10 minute call &rarr;
        </Link>
      </div>
    </div>
  );
}
