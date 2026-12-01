import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { FaqSection } from "@/components/faq-section";
import {
  BUSINESS_PHOTO,
  CASE_STUDIES,
  LIMO_RESULT,
  RESULTS_FAQ,
  RESULTS_IMAGE,
  RESULTS_PERIOD,
  RESULTS_STATS,
} from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/results",
  "Results",
  "Real Google Search Console numbers for the five websites Spotket built and manages: 92 Limo, DCA Limos, BWI Chauffeur, IAD Airport Limo, and MSY Limo Service.",
);

export default function ResultsPage() {
  return (
    <div className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">
          Results
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Real numbers, no estimates
        </h1>
      </div>

      <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
        {RESULTS_STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/10 bg-navy-900/60 px-6 py-5 text-center"
          >
            <p className="text-3xl font-bold text-white">{stat.value}</p>
            <p className="mt-1 text-sm font-medium text-neutral-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <Reveal className="mx-auto mt-14 max-w-3xl overflow-hidden rounded-3xl border border-white/10">
        <div className="relative aspect-[16/9]">
          <Image
            src={RESULTS_IMAGE.src}
            alt={RESULTS_IMAGE.alt}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />
        </div>
        <div className="bg-gradient-to-br from-brand/15 via-navy-900 to-accent/15 p-8 text-center sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">
            Case Study
          </p>
          <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            {LIMO_RESULT.business}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white">
            {LIMO_RESULT.clicks} Google clicks in 28 days, up from{" "}
            {LIMO_RESULT.prevClicks} the month before.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            {LIMO_RESULT.impressions} search impressions ({LIMO_RESULT.impressionsChange}) on
            92limo.com, the website we built and manage. {LIMO_RESULT.period}, from Google Search
            Console.
          </p>
          <p className="mt-4 text-xs text-neutral-500">{LIMO_RESULT.note}</p>
        </div>
      </Reveal>

      <Reveal className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-white/10">
        <div className="relative aspect-[21/9]">
          <Image
            src={BUSINESS_PHOTO.src}
            alt={BUSINESS_PHOTO.alt}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>
      </Reveal>

      <div className="mx-auto mt-20 max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">
          More Results
        </p>
        <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          The other websites we manage
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-neutral-400">
          Google Search Console, {RESULTS_PERIOD} compared with the 28 days before. Some months
          go up and some go down; we show them either way.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-2">
        {CASE_STUDIES.map((study, i) => (
          <Reveal key={study.business} delay={i * 80}>
            <div className="card-glow flex h-full flex-col rounded-2xl border border-white/10 bg-navy-900/60 p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-white">
                  {study.business}
                </h3>
                <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                  {study.location}
                </span>
              </div>

              <p className="mt-4 text-base leading-relaxed text-white">
                {study.clicks} Google clicks, compared with {study.prevClicks} the month before.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {study.impressions} search impressions ({study.impressionsChange}) on {study.site}.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                <span className="font-semibold text-neutral-300">What we built: </span>
                {study.built}
              </p>
              <p className="mt-4 text-xs text-neutral-500">{study.note}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <FaqSection eyebrow="Results FAQ" heading="About these numbers" items={RESULTS_FAQ} />

      <Reveal className="mx-auto mt-20 max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Want a website like this for your business?
        </h2>
        <div className="mt-8">
          <Link
            href="/contact"
            className="btn-shimmer inline-flex items-center justify-center rounded-xl px-8 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95"
          >
            Get Your Free Automation Audit
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
