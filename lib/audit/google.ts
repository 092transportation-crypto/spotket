/**
 * Google Maps data for the audit (RapidAPI "Local Business Data", same key as the Lead Finder):
 * find the audited business by name and match it by website, then find nearby competitors of the
 * same type that have websites. Returns null / [] when unconfigured or nothing matches: callers
 * must leave those checks out rather than guess.
 */
export type GoogleBusiness = {
  name: string;
  rating: number | null;
  reviews: number;
  type: string | null;
  address: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  website: string | null;
};

type Row = Record<string, unknown>;
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
export const bareHost = (u: string) => {
  try {
    return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};

function toBusiness(r: Row): GoogleBusiness | null {
  const name = str(r.name);
  if (!name) return null;
  return {
    name,
    rating: num(r.rating),
    reviews: num(r.review_count) ?? num(r.reviews_count) ?? num(r.reviews) ?? 0,
    type: str(r.type) ?? (Array.isArray(r.subtypes) ? str(r.subtypes[0]) : null),
    address: str(r.full_address) ?? str(r.address),
    city: str(r.city),
    lat: num(r.latitude) ?? num(r.lat),
    lng: num(r.longitude) ?? num(r.lng),
    website: str(r.website) ?? str(r.site),
  };
}

async function search(params: Record<string, string>): Promise<GoogleBusiness[] | null> {
  const key = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_HOST || "local-business-data.p.rapidapi.com";
  if (!key) return null;
  try {
    const res = await fetch(`https://${host}/search?${new URLSearchParams({ language: "en", region: "us", ...params })}`, {
      headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": host },
      signal: AbortSignal.timeout(9_000),
    });
    if (!res.ok) {
      console.error(`audit google search ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return null;
    }
    const d = await res.json();
    return Array.isArray(d?.data) ? (d.data as Row[]).map(toBusiness).filter((x): x is GoogleBusiness => !!x) : [];
  } catch (e) {
    console.error("audit google search failed:", (e as Error).message);
    return null;
  }
}

/** The business whose Google listing links to this website; null if none matched; "unavailable" if the lookup failed. */
export async function findBusiness(siteUrl: string, hint: { name: string; city: string | null }): Promise<GoogleBusiness | null | "unavailable"> {
  const host = bareHost(siteUrl);
  if (!host) return null;
  const queries = [...new Set([hint.name && `${hint.name}${hint.city ? ` ${hint.city}` : ""}`, hint.name, host].filter(Boolean))] as string[];
  for (const query of queries.slice(0, 2)) {
    const rows = await search({ query, limit: "10" });
    if (rows === null) return "unavailable";
    const hit = rows.find((r) => r.website && bareHost(r.website) === host);
    if (hit) return hit;
  }
  return null;
}

/** Up to `max` nearby businesses of the same type with their own websites, most-reviewed first. */
export async function findCompetitors(me: GoogleBusiness, siteUrl: string, max = 3): Promise<GoogleBusiness[]> {
  if (!me.type) return [];
  const host = bareHost(siteUrl);
  const geo: Record<string, string> = me.lat !== null && me.lng !== null ? { lat: String(me.lat), lng: String(me.lng), zoom: "12" } : {};
  const query = me.lat !== null ? me.type : `${me.type}${me.city ? ` in ${me.city}` : ""}`;
  const rows = (await search({ query, limit: "20", ...geo })) ?? [];
  const seen = new Set<string>([host]);
  return rows
    .filter((r) => {
      const h = r.website ? bareHost(r.website) : "";
      if (!h || seen.has(h) || /facebook\.com|instagram\.com|yelp\.com|google\.com|business\.site|linktr\.ee/.test(h)) return false;
      seen.add(h);
      return true;
    })
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, max);
}
