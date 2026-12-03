/** Quick, same-basis audits of nearby competitors (homepage + robots/sitemap + Google rating; no Lighthouse, no link scan). */
import { analyze, loadSite, probeConversion, probeFiles, type Category } from "./run";
import { bareHost, type GoogleBusiness } from "./google";

export type CompetitorRow = {
  name: string;
  host: string;
  you?: boolean;
  score: number | null;
  scores: Record<Category, number> | null;
  rating: number | null;
  reviews: number | null;
  chat: boolean | null;
  booking: boolean | null;
  tapToCall: boolean | null;
  mobile: boolean | null;
};

export function rowFrom(name: string, host: string, r: ReturnType<typeof analyze>, g: GoogleBusiness | null): Omit<CompetitorRow, "you"> {
  const ok = (id: string) => r.checks.find((c) => c.id === id)?.ok ?? null;
  return { name, host, score: r.overall, scores: r.scores, rating: g?.rating ?? null, reviews: g?.reviews ?? null, chat: ok("chat"), booking: ok("booking"), tapToCall: ok("tel"), mobile: ok("viewport") };
}

export async function auditCompetitor(g: GoogleBusiness): Promise<CompetitorRow> {
  const host = bareHost(g.website ?? "");
  try {
    const f = await loadSite(g.website!);
    const [files, conv] = await Promise.all([probeFiles(f), probeConversion(f).catch(() => null)]);
    return rowFrom(g.name, host, analyze(f, { ...files, google: g, conv }), g);
  } catch {
    // site didn't load for us: show what Google says, no made-up score
    return { name: g.name, host, score: null, scores: null, rating: g.rating, reviews: g.reviews, chat: null, booking: null, tapToCall: null, mobile: null };
  }
}
