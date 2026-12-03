/**
 * What kind of business a homepage belongs to, so the audit asks for the right things
 * (a pizza place needs online ordering, a roofer a quote form, a clothing brand a checkout
 * or waitlist) and words every issue and fix for that business.
 * Detected from the homepage only (schema types, store platform, title/headings/description words),
 * so every step of a scan sees the same kind.
 */

export type Kind = "restaurant" | "salon" | "contractor" | "limo" | "medical" | "professional" | "auto" | "fitness" | "store" | "local";

export type Profile = {
  kind: Kind;
  /** "Restaurant", shown to the visitor ("Looks like: Restaurant") */
  name: string;
  /** one customer transaction: "order", "appointment", "job"… */
  noun: string;
  /** the online-booking check, worded for this business */
  bookLabel: string;
  bookFix: string;
  chatFix: string;
  /** null = a contact form isn't something this business needs (restaurants, stores) */
  formFix: string | null;
  ctaFix: string;
  titleExample: string;
  h1Example: string;
  schemaType: string;
  contentFix: (words: number) => string;
};

const local = (p: Partial<Profile> & Pick<Profile, "kind" | "name">): Profile => ({
  noun: "job",
  bookLabel: "Online booking, ordering or quote request",
  bookFix: "Visitors can't book, order or request a quote online. Most customers want to do it without calling, especially after hours.",
  chatFix: "There's no chat on your site. Visitors who have a quick question at 9 PM just leave. An AI chat answers 24/7 and collects their details.",
  formFix: "There's no contact form, so visitors who don't want to call have no easy way to reach you.",
  ctaFix: "There's no clear 'Call now' or 'Get a quote' button, so visitors aren't told what to do next.",
  titleExample: "'Plumber in Columbia, MD | Your Business'",
  h1Example: "'Emergency Plumber in Columbia, MD'",
  schemaType: "LocalBusiness",
  contentFix: (w) => `The homepage has only about ${w} words. Google needs more to understand your services and area; aim for 400+.`,
  ...p,
});

export const PROFILES: Record<Kind, Profile> = {
  restaurant: local({
    kind: "restaurant",
    name: "Restaurant",
    noun: "order",
    bookLabel: "Online ordering or reservations",
    bookFix: "Hungry visitors can't order or reserve a table online. Most people order from their phone; an online ordering link (Toast, ChowNow, Square) or reservations (OpenTable, Resy) turns those visits into orders.",
    chatFix: "There's no chat on your site. Questions about hours, the menu, allergies or catering go unanswered while you're busy or closed. An AI chat answers 24/7 and takes catering requests.",
    formFix: null,
    ctaFix: "There's no clear 'Order online' or 'Reserve a table' button, so visitors aren't told what to do next.",
    titleExample: "'Pizza in Columbia, MD | Order Online | Your Restaurant'",
    h1Example: "'Hand-Tossed Pizza in Columbia, MD'",
    schemaType: "Restaurant",
    contentFix: (w) => `The homepage has only about ${w} words. Google needs more to understand your food and area; a short intro, your specialties and the neighborhoods you deliver to (400+ words) help you show up for "near me" searches.`,
  }),
  salon: local({
    kind: "salon",
    name: "Salon / spa",
    noun: "appointment",
    bookLabel: "Online booking",
    bookFix: "Clients can't book online. Most salon clients book from their phone, often late at night; an online booking link (Vagaro, Booksy, Square, GlossGenius) fills your chair without phone tag.",
    chatFix: "There's no chat on your site. Clients asking about prices, availability or which service to pick at 10 PM just leave. An AI chat answers 24/7 and sends them to your booking page.",
    ctaFix: "There's no clear 'Book now' button, so visitors aren't told what to do next.",
    formFix: null, // the booking page is how salon clients reach you
    titleExample: "'Hair Salon in Ellicott City, MD | Your Salon'",
    h1Example: "'Hair Salon in Ellicott City, MD'",
    schemaType: "HairSalon / BeautySalon",
  }),
  contractor: local({
    kind: "contractor",
    name: "Home services / contractor",
    bookLabel: "Quote request form",
    bookFix: "There's no way to request a quote online. Homeowners compare 2–3 companies and contact whoever makes it easiest; a short quote form (name, phone, job details, photos) catches them even after hours.",
    chatFix: "There's no chat on your site. Homeowners with a question about price or timing at 9 PM just call the next company. An AI chat answers 24/7 and collects the job details for your quote.",
    formFix: "There's no contact or quote form, so homeowners who don't want to call have no easy way to reach you.",
    ctaFix: "There's no clear 'Get a free estimate' or 'Call now' button, so visitors aren't told what to do next.",
    titleExample: "'Roofing Contractor in Baltimore, MD | Your Company'",
    h1Example: "'Roof Repair & Replacement in Baltimore, MD'",
    schemaType: "RoofingContractor / Plumber / HomeAndConstructionBusiness",
  }),
  limo: local({
    kind: "limo",
    name: "Limo / transportation",
    noun: "ride",
    bookLabel: "Online quote or reservation",
    bookFix: "Clients can't get a quote or reserve a ride online. Airport and event clients plan ahead, often at night; an online quote/reservation form gets you the booking before they call a competitor.",
    chatFix: "There's no chat on your site. Clients pricing an airport run or a wedding at 11 PM just book whoever answers. An AI chat quotes 24/7 and texts you the trip details.",
    ctaFix: "There's no clear 'Get a quote' or 'Reserve now' button, so visitors aren't told what to do next.",
    titleExample: "'BWI Airport Limo & Car Service | Your Company'",
    h1Example: "'Airport Limo & Black Car Service in Baltimore'",
    schemaType: "LocalBusiness (TaxiService / limousine)",
  }),
  medical: local({
    kind: "medical",
    name: "Dental / medical practice",
    noun: "visit",
    bookLabel: "Online appointment requests",
    bookFix: "Patients can't request an appointment online. Many new patients pick the practice that lets them book from their phone after work; an online request form or scheduler (NexHealth, LocalMed, Zocdoc) brings them in.",
    chatFix: "There's no chat on your site. New patients asking about insurance, emergencies or availability after hours just call another office. An AI chat answers 24/7 and collects appointment requests.",
    formFix: "There's no contact or appointment form, so patients who don't want to call have no easy way to reach you.",
    ctaFix: "There's no clear 'Request an appointment' or 'Call now' button, so visitors aren't told what to do next.",
    titleExample: "'Dentist in Columbia, MD | Your Practice'",
    h1Example: "'Family Dentist in Columbia, MD'",
    schemaType: "Dentist / MedicalClinic",
  }),
  professional: local({
    kind: "professional",
    name: "Professional services",
    noun: "client",
    bookLabel: "Consultation request",
    bookFix: "There's no way to request a consultation online. People researching a lawyer, accountant or agent contact whoever makes it easiest; a short consultation form or scheduler catches them after hours.",
    chatFix: "There's no chat on your site. Prospects with a quick question after hours just contact the next firm. An AI chat answers 24/7 and collects their details for a consultation.",
    ctaFix: "There's no clear 'Free consultation' or 'Call now' button, so visitors aren't told what to do next.",
    titleExample: "'Personal Injury Lawyer in Baltimore, MD | Your Firm'",
    h1Example: "'Personal Injury Lawyer in Baltimore, MD'",
    schemaType: "LegalService / AccountingService / ProfessionalService",
  }),
  auto: local({
    kind: "auto",
    name: "Auto shop",
    noun: "repair",
    bookLabel: "Online service scheduling",
    bookFix: "Drivers can't schedule service online. Many book car repairs from their phone after work; an online appointment form or scheduler fills your bays without phone tag.",
    chatFix: "There's no chat on your site. Drivers asking 'how much for brakes?' at 9 PM just go elsewhere. An AI chat answers 24/7 and books them in.",
    ctaFix: "There's no clear 'Schedule service' or 'Call now' button, so visitors aren't told what to do next.",
    titleExample: "'Auto Repair in Laurel, MD | Your Shop'",
    h1Example: "'Auto Repair & Tires in Laurel, MD'",
    schemaType: "AutoRepair",
  }),
  fitness: local({
    kind: "fitness",
    name: "Gym / fitness studio",
    noun: "member",
    bookLabel: "Class booking or free trial signup",
    bookFix: "Visitors can't book a class or start a free trial online. Most new members sign up from their phone; an online class schedule or trial form (Mindbody, Glofox, PushPress) turns interest into visits.",
    chatFix: "There's no chat on your site. Questions about prices, classes or a free trial after hours go unanswered. An AI chat answers 24/7 and signs them up.",
    ctaFix: "There's no clear 'Start your free trial' or 'Book a class' button, so visitors aren't told what to do next.",
    titleExample: "'Gym in Columbia, MD | Your Gym'",
    h1Example: "'Strength & Fitness Classes in Columbia, MD'",
    schemaType: "ExerciseGym / SportsActivityLocation",
  }),
  store: {
    kind: "store",
    name: "Online store / brand",
    noun: "order",
    bookLabel: "Checkout or waitlist signup",
    bookFix: "There's no way to buy or sign up. Add a cart and checkout, or before launch a waitlist form, so every interested visitor becomes an order or an email.",
    chatFix: "There's no chat on your site. Shoppers with a sizing, shipping or drop-date question at midnight leave instead of buying. An AI chat answers 24/7 and collects their email.",
    formFix: null,
    ctaFix: "There's no clear 'Shop now' or 'Join the waitlist' button, so visitors aren't told what to do next.",
    titleExample: "'Heavyweight Hoodies & Streetwear | Your Brand'",
    h1Example: "a line that says what you sell",
    schemaType: "Organization + Product",
    contentFix: (w) => `The homepage has only about ${w} words. Google needs some text to know what you sell; a short brand intro and product descriptions (300+ words) help you show up in searches.`,
  },
  local: local({ kind: "local", name: "Local business" }),
};

const SIGNALS: { kind: Exclude<Kind, "local">; schema: RegExp; words: RegExp }[] = [
  {
    kind: "restaurant",
    schema: /^(Restaurant|FoodEstablishment|CafeOrCoffeeShop|Bakery|BarOrPub|FastFoodRestaurant|IceCreamShop|Winery|Brewery)$/,
    words: /\b(restaurants?|pizza|pizzeria|menu|grill|caf[eé]|bistro|diner|tacos?|taqueria|sushi|bbq|barbecue|burgers?|wings|subs|deli|bakery|brunch|takeout|carry ?out|dine[- ]in|catering|cuisine|eatery|kitchen|trattoria|ramen|pho|bar & grill)\b/gi,
  },
  {
    kind: "salon",
    schema: /^(BeautySalon|HairSalon|NailSalon|DaySpa|HealthAndBeautyBusiness|TattooParlor)$/,
    words: /\b(salon|spa|barber(shop)?|nails?|lash(es)?|brows?|haircuts?|hair (stylist|color|studio)|stylists?|massage|waxing|facials?|med ?spa|esthetics?|blowouts?|braids)\b/gi,
  },
  {
    kind: "contractor",
    schema: /^(HomeAndConstructionBusiness|Plumber|Electrician|HVACBusiness|RoofingContractor|GeneralContractor|HousePainter|Locksmith|MovingCompany)$/,
    words: /\b(roof(ing|er|ers)?|plumb(ing|er|ers)|hvac|heating|air conditioning|electricians?|electrical|remodel(ing)?|contractors?|construction|landscap(ing|ers?)|lawn care|painting|painters?|cleaning|pest control|gutters?|siding|flooring|concrete|fenc(e|ing)|handyman|pressure washing|junk removal|movers|moving company|tree service|drains?|water heaters?|estimates?)\b/gi,
  },
  {
    kind: "limo",
    schema: /^(TaxiService|LimousineService)$/,
    words: /\b(limo(usine)?s?|chauffeur(ed)?|black car|car service|airport (transfer|transportation|shuttle)|party bus|sprinter|sedan service|transportation service)\b/gi,
  },
  {
    kind: "medical",
    schema: /^(Dentist|Physician|MedicalBusiness|MedicalClinic|Optician|Pharmacy|VeterinaryCare|Physiotherapy|Chiropractor)$/,
    words: /\b(dentist(ry)?|dental|orthodont\w*|chiropract\w*|clinic|medical|patients?|physical therapy|dermatolog\w*|optometr\w*|veterinar\w*|pediatric\w*|implants|teeth|cleanings)\b/gi,
  },
  {
    kind: "professional",
    schema: /^(LegalService|Attorney|AccountingService|FinancialService|RealEstateAgent|InsuranceAgency|Notary)$/,
    words: /\b(law firm|attorneys?|lawyers?|legal|accounting|cpa|tax (preparation|services)|bookkeeping|insurance agen\w+|financial advis\w+|realtors?|real estate)\b/gi,
  },
  {
    kind: "auto",
    schema: /^(AutoRepair|AutomotiveBusiness|AutoBodyShop|TireShop|AutoWash|AutoDealer)$/,
    words: /\b(auto repair|mechanics?|collision|body shop|oil change|tires?|brakes|transmission|detailing|car wash|alignment|inspections?|automotive)\b/gi,
  },
  {
    kind: "fitness",
    schema: /^(ExerciseGym|SportsActivityLocation|HealthClub|SportsClub)$/,
    words: /\b(gym|fitness|yoga|pilates|crossfit|martial arts|jiu[- ]jitsu|karate|boxing|personal train(er|ing)|bootcamp|spin class|classes)\b/gi,
  },
  {
    kind: "store",
    schema: /^(OnlineStore|OnlineBusiness|Product|ProductGroup|Offer|ClothingStore|Brand)$/,
    words: /\b(shop (now|all|the)|add to (cart|bag)|cart|checkout|free shipping|shipping|returns|collections?|new arrivals|best ?sellers|apparel|clothing|streetwear|hoodies?|tees|sneakers|jewel(ry|lery)|waitlist|drop \d+|pre-?order|sold out|in stock)\b/gi,
  },
];

/** Platforms that only an online store runs on */
const STORE_PLATFORM = /cdn\.shopify\.com|Shopify\.theme|woocommerce|bigcommerce\.com|wix-ecommerce|ecom\.wixapps|sqs-add-to-cart|static\.squarespace\.com\/[^"']*commerce|snipcart|ecwid\.com|lemonsqueezy|gumroad\.com|\/cart\.js|"@type"\s*:\s*"Product"/i;

export function detectKind(input: { html: string; types: Set<string>; title: string; desc: string; h1s: string[]; text: string }): Kind {
  const strong = `${input.title} ${input.desc} ${input.h1s.join(" ")}`;
  const body = input.text.slice(0, 40_000);
  const score: Partial<Record<Kind, number>> = {};
  for (const s of SIGNALS) {
    let n = 0;
    for (const t of input.types) if (s.schema.test(t)) n += 8;
    n += Math.min(4, (strong.match(s.words) ?? []).length) * 3;
    n += Math.min(6, (body.match(s.words) ?? []).length);
    score[s.kind] = n;
  }
  // A real store platform is strong evidence, but a restaurant on Square Online or a salon
  // selling a few products is still a restaurant/salon when its own words say so.
  if (STORE_PLATFORM.test(input.html)) score.store = (score.store ?? 0) + 10;
  const ranked = (Object.entries(score) as [Kind, number][]).sort((a, b) => b[1] - a[1]);
  const [best, n] = ranked[0];
  return n >= 6 ? best : "local";
}
