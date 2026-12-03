/**
 * Free website audit (spotket.com/audit). One fetch of the homepage plus robots.txt/sitemap.xml probes:
 * no paid APIs. Each category is a weighted list of checks; a failed check carries a plain-English fix.
 * If PAGESPEED_API_KEY is set (free Google key), Google's mobile Lighthouse performance score is
 * blended into Speed; otherwise Speed is our own quick check (response time, page weight, scripts, images).
 */
import { fetchSafe, probe, type Fetched } from "./fetch-safe";

export type Category = "speed" | "mobile" | "seo" | "reviews" | "conversion";
export const CATEGORY_LABEL: Record<Category, string> = {
  speed: "Speed",
  mobile: "Mobile",
  seo: "Google search (SEO)",
  reviews: "Reviews",
  conversion: "Chat & booking",
};

export type Check = { id: string; category: Category; ok: boolean; label: string; fix: string; weight: number; detail?: string };
export type AuditResult = {
  url: string;
  host: string;
  checkedAt: string;
  scores: Record<Category, number>;
  overall: number;
  checks: Check[];
  fixes: Check[]; // failed checks, most impactful first
  psi: boolean;
};

const CHAT = [
  ["intercom", /widget\.intercom\.io|intercomcdn/],
  ["Drift", /js\.driftt\.com|drift\.com\/include/],
  ["Tawk.to", /embed\.tawk\.to/],
  ["Crisp", /client\.crisp\.chat/],
  ["LiveChat", /cdn\.livechatinc\.com/],
  ["Tidio", /code\.tidio\.co/],
  ["Zendesk", /static\.zdassets\.com|zopim/],
  ["HubSpot chat", /js\.hs-scripts\.com|js\.usemessages\.com/],
  ["Podium", /connect\.podium\.com|podium\.com\/widget/],
  ["Birdeye", /birdeye\.com\/embed|bwc\.birdeye/],
  ["Facebook Messenger", /connect\.facebook\.net\/[^"']*customerchat/],
  ["GoHighLevel", /leadconnectorhq\.com|msgsndr\.com/],
  ["Olark", /static\.olark\.com/],
  ["Freshchat", /wchat\.freshchat\.com/],
  ["Spotket", /spotket\.com\/(widget|api\/chat)/],
] as const;
const BOOKING = [
  ["Calendly", /calendly\.com/],
  ["Acuity", /acuityscheduling\.com|as\.me\//],
  ["Square Appointments", /squareup\.com\/appointments|square\.site\/book/],
  ["Vagaro", /vagaro\.com/],
  ["Booksy", /booksy\.com/],
  ["Fresha", /fresha\.com/],
  ["Mindbody", /mindbodyonline\.com|healcode/],
  ["Housecall Pro", /housecallpro\.com/],
  ["Jobber", /getjobber\.com|clienthub/],
  ["ServiceTitan", /servicetitan\.com/],
  ["Setmore", /setmore\.com/],
  ["GlossGenius", /glossgenius\.com/],
  ["Schedulicity", /schedulicity\.com/],
  ["Boulevard", /joinblvd\.com|blvd\.co/],
  ["Zocdoc", /zocdoc\.com/],
  ["OpenTable", /opentable\.com/],
  ["Resy", /resy\.com/],
  ["Cal.com", /cal\.com\//],
  ["SimplyBook", /simplybook\.(me|it)/],
] as const;
const REVIEW_WIDGETS = /elfsight|trustindex|birdeye|podium|yotpo|trustpilot|reviewsonmywebsite|embedsocial|grade\.us|nicejob|broadly|judge\.me|stamped\.io|widget\.reviews\.io/i;

const strip = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"))?.slice(2).find((v) => v !== undefined) ?? null;
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];
const meta = (html: string, key: string) => {
  for (const t of tags(html, "meta")) if ((attr(t, "name") ?? attr(t, "property") ?? "").toLowerCase() === key) return attr(t, "content");
  return null;
};

function ldTypes(html: string): { types: Set<string>; rating: boolean } {
  const types = new Set<string>();
  let rating = false;
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    const t = m[1];
    for (const x of t.matchAll(/"@type"\s*:\s*(\[[^\]]*\]|"[^"]+")/g)) for (const y of x[1].matchAll(/"([^"]+)"/g)) types.add(y[1]);
    if (/aggregateRating|"Review"/i.test(t)) rating = true;
  }
  return { types, rating };
}

const LOCAL_TYPES = /LocalBusiness|Store|Restaurant|Dentist|Physician|MedicalBusiness|HealthAndBeautyBusiness|BeautySalon|DaySpa|HairSalon|NailSalon|HomeAndConstructionBusiness|Plumber|Electrician|HVACBusiness|RoofingContractor|GeneralContractor|HousePainter|Locksmith|MovingCompany|AutoRepair|AutomotiveBusiness|ProfessionalService|LegalService|Attorney|AccountingService|FinancialService|RealEstateAgent|FoodEstablishment|LodgingBusiness|SportsActivityLocation|ChildCare|EmergencyService|TravelAgency|Organization|Corporation/;

export function analyze(f: Fetched, extra: { robots: boolean; sitemap: boolean; psiPerformance: number | null }): AuditResult {
  const html = f.html;
  const lower = html.toLowerCase();
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? html.slice(0, 20_000);
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html;
  const text = strip(body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " "));
  const words = text ? text.split(" ").length : 0;
  const imgs = tags(html, "img");
  const scripts = tags(html, "script");
  const headScripts = tags(head, "script").filter((t) => attr(t, "src") && !/\s(async|defer)\b/i.test(t) && !/type\s*=\s*["']?module/i.test(t));
  const css = tags(head, "link").filter((t) => /stylesheet/i.test(attr(t, "rel") ?? ""));
  const anchors = html.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) ?? [];
  const hrefs = anchors.map((a) => attr(a, "href") ?? "");
  const { types, rating } = ldTypes(html);
  const title = strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const desc = meta(html, "description") ?? "";
  const h1s = (body.match(/<h1\b[\s\S]*?<\/h1>/gi) ?? []).map(strip).filter(Boolean);
  const viewport = meta(html, "viewport") ?? "";
  const robotsMeta = (meta(html, "robots") ?? "") + " " + (f.headers.get("x-robots-tag") ?? "");
  const chat = CHAT.find(([, re]) => re.test(html))?.[0] ??
    // home-built or unlisted widgets: a chat button / container in the markup
    (/aria-label\s*=\s*["'][^"']*\b(open |start |live )?chat\b|\b(id|class)\s*=\s*["'][^"']*\b(chat-?widget|chatbot|live-?chat|chat-?bubble|chat-?launcher|webchat)\b|<iframe[^>]+(chat|messenger)/i.test(html) ? "chat widget" : null);
  const booking = BOOKING.find(([, re]) => re.test(html))?.[0] ?? null;
  const bookLink = anchors.some((a) => /\b(book|schedule|appointment|reserve|request (a )?(quote|estimate|service))\b/i.test(strip(a)));
  const form = /<form\b/i.test(html) && /type\s*=\s*["']?(email|tel)|name\s*=\s*["']?(email|phone)/i.test(html);
  const contactPage = hrefs.some((h) => /\/(contact|get-?a-?quote|quote|estimate|request)/i.test(h));
  const tel = hrefs.some((h) => /^tel:/i.test(h));
  const phoneText = /(\(\d{3}\)\s?|\b\d{3}[-.\s])\d{3}[-.\s]\d{4}\b/.test(text);
  const imgNoAlt = imgs.filter((t) => attr(t, "alt") === null).length;
  const lazy = imgs.filter((t) => /loading\s*=\s*["']?lazy/i.test(t)).length;
  const modern = /\.(webp|avif)(\?|"|'|\s)|image\/(webp|avif)|\/_next\/image|format=(webp|avif)|fm=(webp|avif)|auto=format/i.test(html);
  const ttfb = f.ttfbMs;
  const kb = Math.round(f.bytes / 1024);
  const compressed = /gzip|br|zstd/i.test(f.headers.get("content-encoding") ?? "") || f.bytes < 30_000;
  const fixedWidth = /<meta[^>]+viewport[^>]+width\s*=\s*\d{3,4}/i.test(html);
  const smallFont = /font-size\s*:\s*([0-9]|1[01])px/i.test(head);
  const reviewText = /\b(\d(\.\d)?\s*(out of 5|\/\s*5|stars?)|★★★|reviews?\b|testimonials?)\b/i.test(text);
  const reviewLink = hrefs.some((h) => /g\.page|google\.com\/maps|maps\.app\.goo\.gl|search\?[^"']*(reviews|lrd)|yelp\.com\/biz|facebook\.com\/[^"']+\/reviews|trustpilot\.com|bbb\.org/i.test(h));
  const year = new Date().getFullYear();
  const copyright = text.match(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(\d{4})/i)?.[1];

  const c = (id: string, category: Category, ok: boolean, weight: number, label: string, fix: string, detail?: string): Check => ({ id, category, ok, weight, label, fix, detail });
  const checks: Check[] = [
    // ── speed
    c("ttfb", "speed", ttfb < 800, 3, `Server responds quickly (${ttfb} ms)`, "Your server takes over 0.8 s just to start sending the page. Faster hosting or page caching fixes this.", `${ttfb} ms`),
    c("weight", "speed", kb < 500, 2, `Page HTML is light (${kb} KB)`, `The page's HTML alone is ${kb} KB. Trim page-builder bloat and inline code so it loads faster on phones.`),
    c("blocking", "speed", headScripts.length <= 2, 2, `Few scripts block the page from showing (${headScripts.length})`, `${headScripts.length} scripts load before anything appears on screen. Deferring them lets visitors see your page sooner.`),
    c("scripts", "speed", scripts.length <= 25, 1, `Reasonable number of scripts (${scripts.length})`, `The page loads ${scripts.length} scripts. Removing unused plugins and trackers speeds it up.`),
    c("css", "speed", css.length <= 6, 1, `Few stylesheets (${css.length})`, `${css.length} separate stylesheets load before the page shows. Combining them speeds up the first paint.`),
    c("images", "speed", imgs.length < 4 || modern, 2, "Images use modern formats (WebP/AVIF)", "Photos are in older formats. Converting them to WebP or AVIF usually cuts image size in half."),
    c("lazy", "speed", imgs.length < 6 || lazy >= imgs.length / 3, 1, "Images below the fold load lazily", "All images load at once, even ones far down the page. Lazy loading them makes the top of the page appear faster."),
    c("compression", "speed", compressed, 1, "Text is compressed (gzip/brotli)", "Your server sends the page uncompressed. Turning on gzip or brotli is a quick win."),
    // ── mobile
    c("viewport", "mobile", /width\s*=\s*device-width/i.test(viewport) && !fixedWidth, 4, "Page fits phone screens", "The page isn't set up for phones (no mobile viewport), so it shows tiny, zoomed out text. Google ranks these lower on mobile."),
    c("tel", "mobile", tel, 3, "Tap-to-call phone number", phoneText ? "Your phone number is on the page, but tapping it doesn't call. Make it a tap-to-call link so mobile visitors can call in one tap." : "There's no tap-to-call phone number. Most local customers are on their phones and want to call right away."),
    c("zoom", "mobile", !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(viewport), 1, "Visitors can zoom", "Zooming is disabled, which makes the site hard to read for many visitors (and fails accessibility checks)."),
    c("fonts", "mobile", !smallFont, 1, "Readable text size", "Some text is smaller than 12px, which is hard to read on a phone."),
    c("https", "mobile", f.https, 3, "Secure (https)", "The site isn't secure (no https). Browsers show a 'Not secure' warning and Google ranks it lower."),
    // ── seo
    c("title", "seo", title.length >= 15 && title.length <= 70, 3, "Page title is set and a good length", title ? `Your page title is ${title.length} characters ("${title.slice(0, 60)}"). Aim for 30–65 characters with your main service and city.` : "The page has no title. Add one with your main service and city, e.g. 'Plumber in Columbia, MD | Your Business'."),
    c("description", "seo", desc.length >= 50 && desc.length <= 170, 2, "Meta description written", desc ? `Your Google description is ${desc.length} characters. Aim for 120–160 so it isn't cut off or too thin.` : "There's no meta description, so Google picks random text for your search listing. Write one that sells your service."),
    c("h1", "seo", h1s.length === 1, 2, "One clear main heading (H1)", h1s.length ? `The page has ${h1s.length} main headings (H1). Use exactly one that says what you do and where.` : "The page has no main heading (H1) telling Google what you do. Add one like 'Emergency Plumber in Columbia, MD'."),
    c("schema", "seo", [...types].some((t) => LOCAL_TYPES.test(t)), 3, "Local business info for Google (schema)", "Google can't read your business details (name, address, hours, phone) from the page. Adding LocalBusiness schema helps you show up in local results."),
    c("content", "seo", words >= 300, 2, `Enough text for Google (${words} words)`, `The homepage has only about ${words} words. Google needs more to understand your services and area; aim for 400+.`),
    c("alts", "seo", imgs.length === 0 || imgNoAlt / imgs.length <= 0.2, 1, "Images have descriptions (alt text)", `${imgNoAlt} of ${imgs.length} images have no alt text. Describing them helps Google Images and screen readers.`),
    c("indexable", "seo", !/noindex/i.test(robotsMeta), 4, "Google is allowed to show this page", "The page tells Google NOT to index it (noindex). It can't appear in search results until that's removed."),
    c("sitemap", "seo", extra.sitemap, 1, "Sitemap found", "No sitemap.xml was found. A sitemap helps Google find all your pages."),
    c("robots", "seo", extra.robots, 1, "robots.txt found", "No robots.txt was found. It's a small file that guides search engines around your site."),
    c("og", "seo", !!meta(html, "og:title") || !!meta(html, "og:image"), 1, "Looks good when shared", "Links to your site show up bare on Facebook and in texts. Adding share tags (Open Graph) gives them a title and photo."),
    c("fresh", "seo", !copyright || Number(copyright) >= year - 1, 1, "Site looks up to date", `The footer says © ${copyright}. An old year makes visitors wonder if you're still open.`),
    // ── reviews
    c("reviewsShown", "reviews", reviewText || REVIEW_WIDGETS.test(lower), 4, "Shows reviews or testimonials", "The homepage doesn't show any reviews. Showing your best Google reviews builds trust and gets more calls."),
    c("reviewWidget", "reviews", REVIEW_WIDGETS.test(lower) || rating, 2, "Live review feed or star rating", "Reviews (if any) are static text. A live Google review feed or star rating shows new reviews automatically."),
    c("reviewLink", "reviews", reviewLink, 2, "Link to your Google/Yelp reviews", "There's no link to your Google or Yelp reviews. Linking them makes it easy for happy customers to leave one."),
    c("ratingSchema", "reviews", rating, 1, "Star rating readable by Google", "Google can't read a star rating from your page (no rating schema)."),
    // ── chat & booking
    c("chat", "conversion", !!chat, 4, chat ? `Live or AI chat (${chat})` : "Live or AI chat", "There's no chat on your site. Visitors who have a quick question at 9 PM just leave. An AI chat answers 24/7 and collects their details."),
    c("booking", "conversion", !!booking || bookLink, 4, booking ? `Online booking (${booking})` : "Online booking or quote request", "Visitors can't book or request a quote online. Most customers want to book without calling, especially after hours."),
    c("form", "conversion", form || contactPage, 2, "Contact form", "There's no contact form, so visitors who don't want to call have no easy way to reach you."),
    c("cta", "conversion", tel || bookLink || /\b(call now|get (a )?(free )?(quote|estimate)|contact us)\b/i.test(text), 2, "Clear call to action", "There's no clear 'Call now' or 'Get a quote' button, so visitors aren't told what to do next."),
  ];

  const scores = {} as Record<Category, number>;
  for (const cat of Object.keys(CATEGORY_LABEL) as Category[]) {
    const cs = checks.filter((x) => x.category === cat);
    const total = cs.reduce((s, x) => s + x.weight, 0);
    scores[cat] = Math.round((100 * cs.filter((x) => x.ok).reduce((s, x) => s + x.weight, 0)) / total);
  }
  if (extra.psiPerformance !== null) scores.speed = Math.round(0.7 * extra.psiPerformance + 0.3 * scores.speed);
  const overall = Math.round(0.2 * scores.speed + 0.2 * scores.mobile + 0.25 * scores.seo + 0.15 * scores.reviews + 0.2 * scores.conversion);
  // impact = weight × how badly that category is doing; ties keep a sensible order
  const fixes = checks.filter((x) => !x.ok).sort((a, b) => b.weight * (110 - scores[b.category]) - a.weight * (110 - scores[a.category]));
  return { url: f.url, host: new URL(f.url).hostname.replace(/^www\./, ""), checkedAt: new Date().toISOString(), scores, overall, checks, fixes, psi: extra.psiPerformance !== null };
}

export function normalizeUrl(raw: string): string {
  let s = String(raw ?? "").trim();
  if (!s) throw new Error("Enter your website address.");
  if (s.length > 300) throw new Error("That address is too long.");
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  const u = new URL(s); // throws on garbage
  if (!u.hostname.includes(".")) throw new Error("Enter a full website address, like yourbusiness.com.");
  u.hash = "";
  return u.toString();
}

async function psi(url: string): Promise<number | null> {
  const key = process.env.PAGESPEED_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url=${encodeURIComponent(url)}&key=${key}`, { signal: AbortSignal.timeout(45_000) });
    if (!res.ok) return null;
    const d = await res.json();
    const s = d?.lighthouseResult?.categories?.performance?.score;
    return typeof s === "number" ? Math.round(s * 100) : null;
  } catch {
    return null;
  }
}

export async function auditSite(raw: string): Promise<AuditResult> {
  const url = normalizeUrl(raw);
  let f = await fetchSafe(url);
  // sites that refuse https:// typed by us: retry plain http once
  if (f.status >= 400 && url.startsWith("https://")) f = await fetchSafe(url.replace(/^https:/, "http:")).catch(() => f);
  if (f.status >= 400) throw new Error(`That website returned an error (${f.status}). Check the address and try again.`);
  if (!/<html|<body|<head/i.test(f.html)) throw new Error("That address didn't return a web page.");
  const origin = new URL(f.url).origin;
  const [robots, sitemap, perf] = await Promise.all([probe(`${origin}/robots.txt`), probe(`${origin}/sitemap.xml`).then((ok) => ok || probe(`${origin}/sitemap_index.xml`)), psi(f.url)]);
  return analyze(f, { robots, sitemap, psiPerformance: perf });
}
