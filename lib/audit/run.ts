/**
 * Free website audit (spotket.com/audit). One fetch of the homepage plus robots.txt/sitemap.xml probes,
 * an internal-link scan and (when configured) a Google Maps lookup and Google Lighthouse run.
 * Each category is a weighted list of checks; a failed check carries a plain-English fix.
 * Checks whose data wasn't gathered (extra.* undefined/null) are left out, never guessed.
 * If PAGESPEED_API_KEY is set (free Google key), Google's mobile Lighthouse performance score is
 * blended into Speed; otherwise Speed is our own quick check (response time, page weight, scripts, images).
 */
import { fetchSafe, probe, probeStatus, type Fetched } from "./fetch-safe";
import type { GoogleBusiness } from "./google";
import { detectKind, PROFILES, type Kind } from "./kind";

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
  psiMetrics?: PsiResult | null;
  links?: LinkScan | null;
  google?: GoogleBusiness | null;
  /** detected business type; changes which checks apply and how issues are worded */
  kind: Kind;
  kindName: string;
  labels: Record<Category, string>;
};

/** Store sites score trust and shopping instead of Google reviews and booking. */
export const STORE_LABEL: Record<Category, string> = { ...CATEGORY_LABEL, reviews: "Trust", conversion: "Shop & checkout" };

export type PsiResult = { performance: number; fcp: string; lcp: string; tbt: string; cls: string; speedIndex: string; screenshot: string | null };
export type LinkScan = { checked: number; broken: string[] };
/** What we found on the contact / quote / booking pages the homepage links to. */
export type ConvProbe = { checked: number; form: string | null; widget: [string, string] | null };
export type Extra = { robots?: boolean; sitemap?: boolean; psi?: PsiResult | null; links?: LinkScan | null; google?: GoogleBusiness | null; conv?: ConvProbe | null };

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
  ["Square Appointments", /squareup\.com\/appointments|book\.squareup\.com|square\.site\/book/],
  ["Square Online", /\.square\.site|squareup\.com\/(store|order)|checkout\.square\.site/],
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
  ["Squarespace Scheduling", /squarespacescheduling\.com|app\.squarespacescheduling/],
  ["Toast", /toasttab\.com/],
  ["ChowNow", /chownow\.com/],
  ["Slice", /slicelife\.com/],
  ["DoorDash ordering", /order\.online\/|orders\.doordash\.com|doordash\.com\/store/],
  ["Clover", /clover\.com\/online-ordering/],
  ["Menufy", /menufy\.com/],
  ["Tock", /exploretock\.com/],
  ["SevenRooms", /sevenrooms\.com/],
  ["Yelp Reservations", /yelp\.com\/reservations/],
  ["GoHighLevel calendar", /leadconnectorhq\.com\/widget\/booking|msgsndr\.com\/widget\/booking/],
  ["HubSpot meetings", /meetings\.hubspot\.com/],
  ["Microsoft Bookings", /outlook\.office365\.com\/owa\/calendar\/[^"']*\/bookings/],
  ["Google appointments", /calendar\.app\.google|calendar\.google\.com\/calendar\/appointments/],
  // salons
  ["Mangomint", /mangomint\.com/],
  ["Zenoti", /zenoti\.com/],
  ["Phorest", /phorest\.com/],
  ["StyleSeat", /styleseat\.com/],
  ["Meevo", /meevo\.com/],
  ["Rosy", /rosysalonsoftware\.com/],
  // restaurants
  ["PDQ online ordering", /pdqonlineordering\.com/],
  ["Online ordering (OrderOnlineMenu)", /orderonlinemenu\.com/],
  ["Grubhub ordering", /grubhub\.com\/restaurant/],
  ["Uber Eats", /ubereats\.com\/store/],
  ["BentoBox", /getbento\.com/],
  ["Popmenu", /popmenu\.com/],
  ["Owner.com ordering", /order\.owner\.com|\.owner\.com\/order/],
  ["Olo", /\.olo\.com\//],
  ["MenuSifu", /menusifu\.com/],
  ["BeyondMenu", /beyondmenu\.com/],
  ["MenuFy / Gloria Food", /gloriafood\.com|fbgcdn\.com/],
  // limo, trades, medical, fitness
  ["Limo Anywhere", /mylimobiz\.com|limoanywhere\.com/],
  ["Moovs", /moovs\.app|moovsapp\.com/],
  ["Workiz", /workiz\.com/],
  ["ServiceM8", /servicem8\.com/],
  ["Service Fusion", /servicefusion\.com/],
  ["NexHealth", /nexhealth\.com/],
  ["LocalMed", /localmed\.com/],
  ["Glofox", /glofox\.com/],
  ["Wodify", /wodify\.com/],
  ["Zen Planner", /zenplanner\.com/],
  ["PushPress", /pushpress\.com/],
  // WordPress / Shopify booking plugins
  ["Bookly", /wp-content\/plugins\/bookly/],
  ["Amelia", /wp-content\/plugins\/ameliabooking/],
  ["BookingPress", /wp-content\/plugins\/bookingpress/],
  ["LatePoint", /wp-content\/plugins\/latepoint/],
  ["Simply Schedule Appointments", /simply-schedule-appointments/],
  ["WooCommerce Bookings", /woocommerce-bookings/],
  ["Appointo", /appointo\.me/],
  ["Sesami", /sesami\.co/],
  // last: its code ships with many Wix sites, so a named booking system above wins
  ["Wix Bookings", /wix-bookings|bookings\.wixapps\.net/],
] as const;
/** Rendered markup of form builders (the form is really on the page, not just a plugin script). */
const FORM_MARKUP = /gform_wrapper|wpforms-form|wpcf7-form|elementor-form|nf-form-cont|frm_forms|fluentform|forminator-custom-form|hbspt\.forms\.create|js\.hsforms\.net|hs-form-iframe|form\.jotform\.com|jotfor\.ms|embed\.typeform\.com|typeform\.com\/to\/|docs\.google\.com\/forms|forms\.gle\/|wufoo\.com\/(embed|forms)|formstack\.com\/forms|cognitoforms\.com|leadconnectorhq\.com\/widget\/form|msgsndr\.com\/widget\/form|sqs-block-form|formspree\.io|getform\.io|paperform\.co|tally\.so\/(r|embed)/i;
const IFRAME_BOOK = /<iframe\b[^>]+src\s*=\s*["'][^"']*(book|schedul|appointment|reserv|quote|estimate|order|form)/i;
const ESP = /klaviyo|list-manage\.com|mailchimp|chimpstatic|omnisend|privy\.com|attentivemobile|attn\.tv|postscript\.io|convertkit|beehiiv|mailerlite|sendinblue|brevo|contact\[tags\][^"']*newsletter|form_type"?\s*value="?customer/i;

/** A form a visitor can actually use to reach the business (not a search box or a one-field newsletter signup). */
function realForm(page: string): boolean {
  // form-builder CSS is often loaded site-wide, so ignore <style> blocks: only markup/scripts count
  const html = page.replace(/<style\b[\s\S]*?<\/style>/gi, " ");
  if (FORM_MARKUP.test(html)) return true;
  for (const m of html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)) {
    const [, open, inner] = m;
    if (/role\s*=\s*["']?search|action\s*=\s*["'][^"']*search/i.test(open)) continue;
    const inputs = tags(inner, "input").filter((t) => !/type\s*=\s*["']?(hidden|submit|button|search|checkbox|radio)\b/i.test(t));
    const textarea = /<textarea\b/i.test(inner);
    const tel = inputs.some((t) => /type\s*=\s*["']?tel|name\s*=\s*["']?[^"'\s>]*phone/i.test(t));
    const email = inputs.some((t) => /type\s*=\s*["']?email|name\s*=\s*["']?[^"'\s>]*email/i.test(t));
    const selects = (inner.match(/<select\b/gi) ?? []).length;
    if (textarea || tel || (email && inputs.length + selects >= 2)) return true;
  }
  return false;
}
/** Visible text of buttons/links that let a visitor book, order or ask for a quote without calling. */
const BOOK_ACTION = /\b(book(ing)?( now| online| today| an? (appointment|table|visit|call|consultation|service|session))?|schedule( now| online| today| an? (appointment|service|visit|consultation|estimate|call|cleaning|pickup))?|(make an? )?appointments?|reserve( now| online| a table| your (spot|table))?|reservations?|order( now| online| pickup| delivery| here| ahead| food)|start (your |an? )?order|place (an? |your )?order|get (a |an |your |my )?(free )?(quote|estimate)|request (a |an |your )?(free )?(quote|estimate|service|appointment|callback|consultation)|free (quote|estimate)s?)\b/i;
const BOOK_PATH = /^\/?(book|booking|bookings|book-online|book-now|schedule|scheduling|appointments?|reserve|reservations?|order|order-online|online-ordering|quote|get-a-quote|request-a-quote|estimate|free-estimate|request-service)(\/|$|\?)/i;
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

export function analyze(f: Fetched, extra: Extra = {}): AuditResult {
  const html = f.html;
  const lower = html.toLowerCase();
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? html.slice(0, 20_000);
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html;
  const text = strip(body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " "));
  const words = text ? text.split(" ").length : 0;
  const imgs = tags(html, "img");
  // script FILES only: inline JSON-LD / framework data blocks aren't extra downloads
  const scripts = tags(html, "script").filter((t) => attr(t, "src"));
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
  const conv = extra.conv;
  const booking = BOOKING.find(([, re]) => re.test(html))?.[0] ?? (IFRAME_BOOK.test(html) ? "embedded form" : null) ?? conv?.widget?.[0] ?? null;
  const bookingWhere = BOOKING.some(([, re]) => re.test(html)) || IFRAME_BOOK.test(html) ? null : conv?.widget?.[1] ?? null;
  // buttons/links: visible text, aria-label, or submit-button value; or a link to a /book, /order, /quote… page
  const actionEls = [...anchors, ...(html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) ?? []), ...tags(html, "input").filter((t) => /type\s*=\s*["']?(submit|button)/i.test(t))];
  const actionText = (el: string) => `${strip(el)} ${attr(el, "aria-label") ?? ""} ${attr(el, "value") ?? ""} ${attr(el, "title") ?? ""}`;
  const bookEl = actionEls.find((el) => BOOK_ACTION.test(actionText(el)));
  const bookPathLink = hrefs.find((h) => {
    try { return BOOK_PATH.test(new URL(h.replace(/&amp;/g, "&"), f.url).pathname.replace(/^\/+/, "/").slice(1)) && new URL(h, f.url).hostname === new URL(f.url).hostname; } catch { return false; }
  });
  const bookLink = !!bookEl || !!bookPathLink;
  const bookWhat = bookEl ? actionText(bookEl).match(BOOK_ACTION)?.[0] : null;
  const bookLabel = bookWhat ? `"${bookWhat.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()).replace(/\b(A|An|Your|My)\b/g, (m) => m.toLowerCase())}" button` : bookPathLink ? `link to ${new URL(bookPathLink, f.url).pathname}` : null;
  const homeForm = realForm(html);
  const contactPage = hrefs.some((h) => /\/(contact|get-?a-?quote|quote|estimate|request)/i.test(h));
  // the linked contact/quote pages were opened and checked; if none of them loaded, a link to one is the best evidence we have
  const verified = !!conv && conv.checked > 0;
  const formWhere = homeForm ? "on your homepage" : conv?.form ? `on ${conv.form}` : null;
  const form = !!formWhere || (!verified && contactPage);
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
  const reviewText = /\b(\d(\.\d)?\s*(out of 5|\/\s*5|stars?)|★★★|reviews?\b|testimonials?|what (our )?(customers|clients|patients|guests|families|riders) (are )?say(ing)?|kind words|customer stories)\b/i.test(text) ||
    /\b(class|id)\s*=\s*["'][^"']*\b(testimonials?|reviews?|review-(author|text|item|card))\b/i.test(body);
  const reviewLink = hrefs.some((h) => /g\.page|google\.com\/maps|maps\.app\.goo\.gl|search\?[^"']*(reviews|lrd)|writereview|yelp\.com\/biz|facebook\.com\/[^"']+\/reviews|trustpilot\.com|bbb\.org/i.test(h));
  const year = new Date().getFullYear();
  const copyright = text.match(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(\d{4})/i)?.[1];
  const kind = detectKind({ html, types, title, desc, h1s, text });
  const P = PROFILES[kind];
  const store = kind === "store";
  const sameHostPaths = hrefs.map((h) => { try { const u = new URL(h.replace(/&amp;/g, "&"), f.url); return u.hostname.replace(/^www\./, "") === new URL(f.url).hostname.replace(/^www\./, "") ? u.pathname.toLowerCase() : null; } catch { return null; } }).filter((x): x is string => !!x);
  // online store / brand signals
  const productPages = [...types].some((t) => /^(Product|ProductGroup|Offer)$/.test(t)) || sameHostPaths.some((p) => /^\/(products?|shop|collections?|store|catalog|items?)(\/|$)/.test(p));
  const cartWhat = sameHostPaths.some((p) => /^\/(cart|checkout|bag|basket)(\/|$)/.test(p)) || actionEls.some((el) => /\b(add to (cart|bag)|buy (it )?now|pre-?order|checkout)\b/i.test(actionText(el))) || /cdn\.shopify\.com|woocommerce|sqs-add-to-cart|snipcart|ecwid\.com|wix-ecommerce/i.test(html) ? "cart & checkout" : null;
  const emailInput = /<input\b[^>]*type\s*=\s*["']?email/i.test(html);
  const waitlist = emailInput && /\b(wait ?list|notify me|early access|first access|join the (list|drop)|get on the list|launch list|drop alerts?)\b/i.test(text) ? "waitlist signup" : null;
  const emailCapture = emailInput || ESP.test(html);
  const shipInfo = sameHostPaths.some((p) => /(shipping|returns?|refunds?|exchanges?|polic(y|ies)|faq|help)/.test(p)) || /\b(free shipping|ships (in|within)|returns?|refunds?|exchanges?)\b/i.test(text);
  const social = hrefs.some((h) => /(instagram\.com|tiktok\.com|facebook\.com|pinterest\.com|youtube\.com|x\.com|twitter\.com|threads\.net)\/[^"'\s]/i.test(h));

  const c = (id: string, category: Category, ok: boolean, weight: number, label: string, fix: string, detail?: string): Check => ({ id, category, ok, weight, label, fix, detail });
  const g = store ? null : extra.google ?? null; // online stores aren't scored on Google Maps reviews

  function localChecks(): (Check | false | null)[] {
    const bookOk = !!booking || bookLink;
    const reach = !bookOk && (form || (!verified && contactPage));
    return [
      // ── reviews
      c("reviewsShown", "reviews", reviewText || REVIEW_WIDGETS.test(lower), 4, "Shows reviews or testimonials", "The homepage doesn't show any reviews. Showing your best Google reviews builds trust and gets more calls."),
      c("reviewWidget", "reviews", REVIEW_WIDGETS.test(lower) || rating, 2, "Live review feed or star rating", "Reviews (if any) are static text. A live Google review feed or star rating shows new reviews automatically."),
      c("reviewLink", "reviews", reviewLink, 2, "Link to your Google/Yelp reviews", "There's no link to your Google or Yelp reviews. Linking them makes it easy for happy customers to leave one."),
      c("ratingSchema", "reviews", rating, 1, "Star rating readable by Google", "Google can't read a star rating from your page (no rating schema)."),
      g && g.rating !== null && c("googleRating", "reviews", g.rating >= 4.5, 3, `Google rating ${g.rating.toFixed(1)}★`, `Your Google rating is ${g.rating.toFixed(1)}★. Most customers filter for 4.5★ and up. Asking every happy customer for a review (a text with your review link after each ${P.noun}) lifts it fastest.`),
      g && c("googleCount", "reviews", g.reviews >= 50, 2, `${g.reviews} Google reviews`, `You have ${g.reviews} Google review${g.reviews === 1 ? "" : "s"}. Businesses with 50+ reviews win far more of the map-pack clicks; an automatic review request after each ${P.noun} gets you there.`),
      // ── chat & booking
      c("chat", "conversion", !!chat, 4, chat ? `Live or AI chat (${chat})` : "Live or AI chat", P.chatFix),
      c("booking", "conversion", bookOk || reach, 4,
        booking ? `${P.bookLabel} (${booking}${bookingWhere ? ` on ${bookingWhere}` : ""})`
        : bookLabel ? `${P.bookLabel} (${bookLabel})`
        : reach ? `Customers can reach you online (${formWhere ? `form ${formWhere}` : "contact page"})`
        : P.bookLabel,
        P.bookFix),
      P.formFix !== null && c("form", "conversion", form, 2, formWhere ? `Contact form (${formWhere.replace(/^on your /, "")})` : "Contact form", P.formFix),
      c("cta", "conversion", tel || bookLink || !!booking || homeForm || /\b(call now|call (us )?today|get (a |your )?(free )?(quote|estimate)|contact us|order (now|online)|book (now|online)|reserve (now|a table)|schedule (now|online|service))\b/i.test(text), 2, "Clear call to action", P.ctaFix),
    ];
  }

  function storeChecks(): (Check | false | null)[] {
    const buy = cartWhat ?? waitlist;
    return [
      // ── trust
      c("reviewsShown", "reviews", reviewText || REVIEW_WIDGETS.test(lower), 3, "Customer reviews", "No customer reviews or photos are shown. Reviews on your product pages (Judge.me, Yotpo, Okendo, Loox) are the biggest trust signal for a store people don't know yet; collect them from your first buyers."),
      c("shipping", "reviews", shipInfo, 3, "Shipping & returns info", "Shoppers can't find shipping or returns info from your homepage. Surprise shipping costs and unclear returns are the top reasons carts get abandoned; link a Shipping & Returns page in your footer."),
      c("social", "reviews", social, 2, "Links to your social accounts", "There are no links to your Instagram or TikTok. Shoppers check a brand's socials before buying from a site they don't know."),
      // ── shop & checkout
      c("products", "conversion", productPages, 3, "Product pages", "Visitors can't reach a product page from your homepage. Link your best sellers with photos, price and sizes so they can buy in two taps."),
      c("checkout", "conversion", !!buy, 4, buy ? `Checkout or waitlist signup (${buy})` : P.bookLabel, P.bookFix),
      c("email", "conversion", emailCapture, 2, "Email signup", "There's no email signup. Most shoppers don't buy on their first visit; a newsletter or first-order discount signup (Klaviyo, Mailchimp) brings them back."),
      c("chat", "conversion", !!chat, 3, chat ? `Live or AI chat (${chat})` : "Live or AI chat", P.chatFix),
      c("cta", "conversion", !!buy || actionEls.some((el) => /\b(shop( now| all| the (drop|collection))?|buy now|join the wait ?list|get early access|notify me|pre-?order)\b/i.test(actionText(el))), 2, "Clear call to action", P.ctaFix),
    ];
  }

  const checks = ([
    // ── speed
    c("ttfb", "speed", ttfb < 800, 3, `Server responds quickly (${ttfb} ms)`, "Your server takes over 0.8 s just to start sending the page. Faster hosting or page caching fixes this.", `${ttfb} ms`),
    c("weight", "speed", kb < 500, 2, `Page HTML is light (${kb} KB)`, `The page's HTML alone is ${kb} KB. Trim page-builder bloat and inline code so it loads faster on phones.`),
    c("blocking", "speed", headScripts.length <= 2, 2, `Few scripts block the page from showing (${headScripts.length})`, `${headScripts.length} scripts load before anything appears on screen. Deferring them lets visitors see your page sooner.`),
    c("scripts", "speed", scripts.length <= 25, 1, `Reasonable number of script files (${scripts.length})`, `The page loads ${scripts.length} separate script files. Removing unused plugins and trackers speeds it up.`),
    c("css", "speed", css.length <= 6, 1, `Few stylesheets (${css.length})`, `${css.length} separate stylesheets load before the page shows. Combining them speeds up the first paint.`),
    c("images", "speed", imgs.length < 4 || modern, 2, "Images use modern formats (WebP/AVIF)", "Photos are in older formats. Converting them to WebP or AVIF usually cuts image size in half."),
    c("lazy", "speed", imgs.length < 6 || lazy >= imgs.length / 3, 1, "Images below the fold load lazily", "All images load at once, even ones far down the page. Lazy loading them makes the top of the page appear faster."),
    c("compression", "speed", compressed, 1, "Text is compressed (gzip/brotli)", "Your server sends the page uncompressed. Turning on gzip or brotli is a quick win."),
    // ── mobile
    c("viewport", "mobile", /width\s*=\s*device-width/i.test(viewport) && !fixedWidth, 4, "Page fits phone screens", "The page isn't set up for phones (no mobile viewport), so it shows tiny, zoomed out text. Google ranks these lower on mobile."),
    !store && c("tel", "mobile", tel, 3, "Tap-to-call phone number", phoneText ? "Your phone number is on the page, but tapping it doesn't call. Make it a tap-to-call link so mobile visitors can call in one tap." : "There's no tap-to-call phone number. Most local customers are on their phones and want to call right away."),
    c("zoom", "mobile", !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(viewport), 1, "Visitors can zoom", "Zooming is disabled, which makes the site hard to read for many visitors (and fails accessibility checks)."),
    c("fonts", "mobile", !smallFont, 1, "Readable text size", "Some text is smaller than 12px, which is hard to read on a phone."),
    c("https", "mobile", f.https, 3, "Secure (https)", "The site isn't secure (no https). Browsers show a 'Not secure' warning and Google ranks it lower."),
    // ── seo
    c("title", "seo", title.length >= 15 && title.length <= 70, 3, "Page title is set and a good length", title ? `Your page title is ${title.length} characters ("${title.slice(0, 60)}"). Aim for 30–65 characters, e.g. ${P.titleExample}.` : `The page has no title. Add one that says what you ${store ? "sell" : "do and where"}, e.g. ${P.titleExample}.`),
    c("description", "seo", desc.length >= 50 && desc.length <= 170, 2, "Meta description written", desc ? `Your Google description is ${desc.length} characters. Aim for 120–160 so it isn't cut off or too thin.` : "There's no meta description, so Google picks random text for your search listing. Write one that sells your service."),
    c("h1", "seo", h1s.length === 1, 2, "One clear main heading (H1)", h1s.length ? `The page has ${h1s.length} main headings (H1). Use exactly one that says what you do and where.` : `The page has no main heading (H1) telling Google what you ${store ? "sell" : "do"}. Add one like ${P.h1Example}.`),
    store
      ? c("schema", "seo", [...types].some((t) => /Organization|OnlineStore|Store|Product|Brand|Corporation/.test(t)), 3, "Brand & product info for Google (schema)", "Google can't read your brand or product details from the page. Adding Organization and Product schema lets Google show your logo, prices and stock in search.")
      : c("schema", "seo", [...types].some((t) => LOCAL_TYPES.test(t)), 3, "Local business info for Google (schema)", `Google can't read your business details (name, address, hours, phone) from the page. Adding ${P.schemaType} schema helps you show up in local results.`),
    c("content", "seo", words >= 300, 2, `Enough text for Google (${words} words)`, P.contentFix(words)),
    c("alts", "seo", imgs.length === 0 || imgNoAlt / imgs.length <= 0.2, 1, "Images have descriptions (alt text)", `${imgNoAlt} of ${imgs.length} images have no alt text. Describing them helps Google Images and screen readers.`),
    c("indexable", "seo", !/noindex/i.test(robotsMeta), 4, "Google is allowed to show this page", "The page tells Google NOT to index it (noindex). It can't appear in search results until that's removed."),
    extra.links && extra.links.checked > 0 && c("links", "seo", extra.links.broken.length === 0, 2, `No broken links (${extra.links.checked} links tested)`, `${extra.links.broken.length} of ${extra.links.checked} links we tested on your homepage are broken (${extra.links.broken.slice(0, 3).join(", ")}). Broken links frustrate visitors and waste Google's crawl.`),
    extra.sitemap !== undefined && c("sitemap", "seo", extra.sitemap, 1, "Sitemap found", "No sitemap.xml was found. A sitemap helps Google find all your pages."),
    extra.robots !== undefined && c("robots", "seo", extra.robots, 1, "robots.txt found", "No robots.txt was found. It's a small file that guides search engines around your site."),
    c("og", "seo", !!meta(html, "og:title") || !!meta(html, "og:image"), 1, "Looks good when shared", "Links to your site show up bare on Facebook and in texts. Adding share tags (Open Graph) gives them a title and photo."),
    c("fresh", "seo", !copyright || Number(copyright) >= year - 1, 1, "Site looks up to date", `The footer says © ${copyright}. An old year makes visitors wonder if you're still open.`),
    ...(store ? storeChecks() : localChecks()),
  ] as (Check | false | null | undefined)[]).filter((x): x is Check => !!x);
  const psiPerf = extra.psi?.performance ?? null;
  if (extra.psi) {
    const p = extra.psi;
    checks.unshift(c("lighthouse", "speed", p.performance >= 70, 4, `Google Lighthouse mobile speed ${p.performance}/100`, `Google's own mobile speed test scores your homepage ${p.performance}/100 (largest content shows after ${p.lcp}). Under 70 means many visitors leave before it loads. Compressing images and cutting heavy scripts are the big wins.`));
  }

  const scores = {} as Record<Category, number>;
  for (const cat of Object.keys(CATEGORY_LABEL) as Category[]) {
    const cs = checks.filter((x) => x.category === cat);
    const total = cs.reduce((s, x) => s + x.weight, 0);
    scores[cat] = Math.round((100 * cs.filter((x) => x.ok).reduce((s, x) => s + x.weight, 0)) / total);
  }
  if (psiPerf !== null) scores.speed = Math.round(0.7 * psiPerf + 0.3 * scores.speed);
  const overall = Math.round(0.2 * scores.speed + 0.2 * scores.mobile + 0.25 * scores.seo + 0.15 * scores.reviews + 0.2 * scores.conversion);
  // impact = weight × how badly that category is doing; ties keep a sensible order
  const fixes = checks.filter((x) => !x.ok).sort((a, b) => b.weight * (110 - scores[b.category]) - a.weight * (110 - scores[a.category]));
  return { url: f.url, host: new URL(f.url).hostname.replace(/^www\./, ""), checkedAt: new Date().toISOString(), scores, overall, checks, fixes, psi: psiPerf !== null, psiMetrics: extra.psi ?? null, links: extra.links ?? null, google: g, kind, kindName: P.name, labels: store ? STORE_LABEL : CATEGORY_LABEL };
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

/** Google Lighthouse (PageSpeed Insights, mobile). Null when PAGESPEED_API_KEY isn't set or Google fails. */
export async function runPsi(url: string): Promise<PsiResult | null> {
  const key = process.env.PAGESPEED_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url=${encodeURIComponent(url)}&key=${key}`, { signal: AbortSignal.timeout(40_000) });
    if (!res.ok) return null;
    const d = await res.json();
    const s = d?.lighthouseResult?.categories?.performance?.score;
    if (typeof s !== "number") return null;
    const a = d.lighthouseResult.audits ?? {};
    const dv = (k: string) => String(a[k]?.displayValue ?? "").replace(/\u00a0/g, " ");
    const shot = a["final-screenshot"]?.details?.data;
    return { performance: Math.round(s * 100), fcp: dv("first-contentful-paint"), lcp: dv("largest-contentful-paint"), tbt: dv("total-blocking-time"), cls: dv("cumulative-layout-shift"), speedIndex: dv("speed-index"), screenshot: typeof shot === "string" && shot.length < 400_000 ? shot : null };
  } catch {
    return null;
  }
}

/** Test up to `max` same-site links from the homepage; a link is broken when it answers 404/410/500/502 (503s are usually bot shields, not broken pages). */
export async function scanLinks(f: Fetched, max = 10): Promise<LinkScan> {
  const base = new URL(f.url);
  const seen = new Set<string>();
  for (const a of f.html.match(/<a\b[^>]*>/gi) ?? []) {
    const h = attr(a, "href");
    if (!h || /^(#|mailto:|tel:|javascript:|sms:)/i.test(h)) continue;
    let u: URL;
    try { u = new URL(h.replace(/&amp;/g, "&"), base); } catch { continue; }
    if (u.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "")) continue;
    if (/\.(pdf|jpe?g|png|gif|webp|svg|zip|mp4|mp3|docx?)$/i.test(u.pathname)) continue;
    u.hash = "";
    if (u.toString() === base.toString()) continue;
    seen.add(u.toString());
    if (seen.size >= max) break;
  }
  const list = [...seen];
  const statuses = await Promise.all(list.map((u) => probeStatus(u)));
  const broken = list.filter((_, i) => statuses[i] !== null && [404, 410, 500, 502].includes(statuses[i]!)).map((u) => new URL(u).pathname);
  return { checked: list.filter((_, i) => statuses[i] !== null).length, broken };
}

/**
 * Open up to 3 contact / quote / booking / order pages the homepage links to and look for a real
 * form or a booking widget there, so "can't book or contact online" is only said when it's true.
 */
export async function probeConversion(f: Fetched): Promise<ConvProbe> {
  const base = new URL(f.url);
  const host = base.hostname.replace(/^www\./, "");
  const rank = (p: string) => (/book|schedul|appointment|reserv|order/.test(p) ? 0 : /quote|estimate|consult|request/.test(p) ? 1 : 2);
  const seen = new Map<string, number>();
  for (const a of f.html.match(/<a\b[^>]*>/gi) ?? []) {
    const h = attr(a, "href");
    if (!h || /^(#|mailto:|tel:|javascript:|sms:)/i.test(h)) continue;
    let u: URL;
    try { u = new URL(h.replace(/&amp;/g, "&"), base); } catch { continue; }
    if (u.hostname.replace(/^www\./, "") !== host || !/^https?:$/.test(u.protocol)) continue;
    const p = u.pathname.toLowerCase();
    if (!/contact|quote|estimate|book|schedul|appointment|reserv|request|consult|order/.test(p) || /\.(pdf|jpe?g|png|webp)$/.test(p)) continue;
    u.hash = "";
    if (u.pathname === base.pathname) continue;
    seen.set(u.toString(), rank(p));
  }
  const list = [...seen].sort((a, b) => a[1] - b[1]).slice(0, 3).map(([u]) => u);
  const pages = await Promise.all(list.map((u) => fetchSafe(u).then((r) => (r.status < 400 ? r : null)).catch(() => null)));
  let form: string | null = null;
  let widget: [string, string] | null = null;
  pages.forEach((r, i) => {
    if (!r) return;
    const path = new URL(list[i]).pathname;
    const w = BOOKING.find(([, re]) => re.test(r.html))?.[0] ?? (IFRAME_BOOK.test(r.html) ? "embedded form" : null);
    if (w && !widget) widget = [w, path];
    if (!form && realForm(r.html)) form = path;
  });
  return { checked: pages.filter(Boolean).length, form, widget };
}

/** Business name + city hints for the Google lookup: schema first, then og:site_name / <title>. */
export function siteHints(html: string): { name: string; city: string | null } {
  const schemaName = html.match(/"@type"\s*:\s*"(?:LocalBusiness|[A-Za-z]*(?:Business|Service|Store|Restaurant|Dentist|Contractor|Salon|Spa|Plumber|Electrician))"[\s\S]{0,400}?"name"\s*:\s*"([^"]{2,80})"/)?.[1];
  const og = meta(html, "og:site_name");
  const title = strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const fromTitle = title.split(/\s[|–—-]\s|\s·\s/).map((x) => x.trim()).filter(Boolean).sort((a, b) => a.length - b.length)[0] ?? "";
  const city = html.match(/"addressLocality"\s*:\s*"([^"]{2,40})"/)?.[1] ?? null;
  return { name: (schemaName || og || fromTitle || "").slice(0, 80), city };
}

export async function loadSite(raw: string): Promise<Fetched> {
  const url = normalizeUrl(raw);
  let f = await fetchSafe(url);
  // sites that refuse https:// typed by us: retry plain http once
  if (f.status >= 400 && url.startsWith("https://")) f = await fetchSafe(url.replace(/^https:/, "http:")).catch(() => f);
  if (f.status >= 400) throw new Error(`That website returned an error (${f.status}). Check the address and try again.`);
  if (!/<html|<body|<head/i.test(f.html)) throw new Error("That address didn't return a web page.");
  return f;
}

export async function probeFiles(f: Fetched): Promise<{ robots: boolean; sitemap: boolean }> {
  const origin = new URL(f.url).origin;
  const [robots, sitemap] = await Promise.all([probe(`${origin}/robots.txt`), probe(`${origin}/sitemap.xml`).then((ok) => ok || probe(`${origin}/sitemap_index.xml`))]);
  return { robots, sitemap };
}

/** Non-streaming audit (fallback for the report email when no signed result is sent back). */
export async function auditSite(raw: string): Promise<AuditResult> {
  const f = await loadSite(raw);
  const [files, links, conv] = await Promise.all([probeFiles(f), scanLinks(f), probeConversion(f)]);
  return analyze(f, { ...files, links, conv });
}
