/* eslint-disable @next/next/no-img-element */
import type { GoogleReviews } from "@/lib/google-reviews";
import { GOOGLE_PROFILE_URL, GOOGLE_REVIEW_URL } from "@/lib/site";

const Stars = ({ n, className = "h-4 w-4" }: { n: number; className?: string }) => (
  <span className="inline-flex gap-0.5 text-amber-300" aria-label={`${n} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <svg key={i} viewBox="0 0 20 20" className={className} fill={i <= Math.round(n) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" aria-hidden>
        <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.8l-5.1 2.6 1-5.6-4.1-4 5.7-.8z" />
      </svg>
    ))}
  </span>
);

/**
 * Real reviews from Spotket's Google Business Profile. With no review data yet, shows only a
 * "Review us on Google" link (if the review link is set), or nothing at all.
 */
export function GoogleReviewsSection({ data }: { data: GoogleReviews | null }) {
  const reviewUrl = data?.reviewUrl || GOOGLE_REVIEW_URL;
  if (!data) {
    if (!reviewUrl) return null;
    return (
      <section className="border-t border-white/10 px-4 py-14 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <p className="text-neutral-300">Worked with us? Your review helps other small businesses find us.</p>
          <a href={reviewUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-brand/50">
            Review us on Google
          </a>
        </div>
      </section>
    );
  }
  const mapsUrl = data.mapsUrl || GOOGLE_PROFILE_URL || null;
  return (
    <section className="border-t border-white/10 px-4 py-20 sm:px-6" aria-labelledby="google-reviews-heading">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Reviews from Google</p>
          <h2 id="google-reviews-heading" className="mt-3 text-3xl font-bold text-white sm:text-4xl">What clients say</h2>
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="text-3xl font-bold text-white">{data.rating.toFixed(1)}</span>
            <Stars n={data.rating} className="h-5 w-5" />
            <span className="text-sm text-neutral-400">{data.count} Google review{data.count === 1 ? "" : "s"}</span>
          </div>
        </div>
        {data.reviews.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.reviews.map((r, i) => (
              <figure key={i} className="flex flex-col rounded-2xl border border-white/10 bg-navy-900/60 p-6">
                <Stars n={r.rating} />
                <blockquote className="mt-3 line-clamp-[8] flex-1 text-sm leading-relaxed text-neutral-300">{r.text}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  {r.photo && <img src={r.photo} alt="" width={32} height={32} loading="lazy" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full" />}
                  <span className="text-sm">
                    {r.authorUrl ? (
                      <a href={r.authorUrl} target="_blank" rel="noopener nofollow" className="font-medium text-white hover:underline">{r.author}</a>
                    ) : (
                      <span className="font-medium text-white">{r.author}</span>
                    )}
                    <span className="block text-xs text-neutral-500">{r.when} · Google</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noopener" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-brand/50">
              See all reviews on Google
            </a>
          )}
          {reviewUrl && (
            <a href={reviewUrl} target="_blank" rel="noopener" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-brand/50">
              Leave a review
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
