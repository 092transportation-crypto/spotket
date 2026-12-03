/**
 * Real Google reviews for Spotket's own Google Business Profile (Places API "New").
 * Needs GOOGLE_PLACES_API_KEY (Google Cloud key with "Places API (New)" enabled) and GOOGLE_PLACE_ID.
 * Returns null when unset, when Google fails, or when the profile has no reviews yet: callers render
 * nothing in that case. Nothing here is ever invented or edited; it's cached for a day.
 */
import { GOOGLE_PROFILE_URL, GOOGLE_REVIEW_URL } from "./site";

export type GoogleReview = { author: string; authorUrl: string | null; photo: string | null; rating: number; text: string; when: string; url: string | null };
export type GoogleReviews = { rating: number; count: number; mapsUrl: string | null; reviewUrl: string | null; reviews: GoogleReview[] };

export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=en`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri" },
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
      console.error(`google reviews ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return null;
    }
    const d = await res.json();
    const rating = typeof d.rating === "number" ? d.rating : null;
    const count = typeof d.userRatingCount === "number" ? d.userRatingCount : 0;
    if (rating === null || count < 1) return null;
    const reviews: GoogleReview[] = (Array.isArray(d.reviews) ? d.reviews : [])
      .map((r: Record<string, any>) => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
        author: String(r.authorAttribution?.displayName ?? "Google user"),
        authorUrl: r.authorAttribution?.uri ?? null,
        photo: r.authorAttribution?.photoUri ?? null,
        rating: Number(r.rating ?? 0),
        text: String(r.originalText?.text ?? r.text?.text ?? "").trim(),
        when: String(r.relativePublishTimeDescription ?? ""),
        url: r.googleMapsUri ?? null,
      }))
      .filter((r: GoogleReview) => r.text);
    return { rating, count, mapsUrl: d.googleMapsUri ?? (GOOGLE_PROFILE_URL || null), reviewUrl: GOOGLE_REVIEW_URL || null, reviews };
  } catch (e) {
    console.error("google reviews failed:", (e as Error).message);
    return null;
  }
}
