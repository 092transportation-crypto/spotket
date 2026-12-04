export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.spotket.com";

export const SITE_NAME = "Spotket Digital";
export const SITE_TAGLINE =
  "Websites and 24/7 AI chat assistants for small businesses, with text alerts for every new lead and weekly SEO blog posts.";
export const CONTACT_EMAIL = "info@spotket.com";

/**
 * Business phone: set NEXT_PUBLIC_CONTACT_PHONE in Vercel (e.g. "(410) 555-0123"). Until it's set,
 * no phone number or tap-to-call link appears anywhere (never a placeholder).
 */
export const CONTACT_PHONE = (process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "").trim();
export const CONTACT_PHONE_TEL = CONTACT_PHONE ? `+${(CONTACT_PHONE.replace(/\D/g, "").length === 10 ? "1" : "") + CONTACT_PHONE.replace(/\D/g, "")}` : "";

/**
 * Google Business Profile. Set in Vercel once the profile is verified:
 * - NEXT_PUBLIC_GOOGLE_REVIEW_URL: the "Ask for reviews" link (https://g.page/r/…/review)
 * - NEXT_PUBLIC_GOOGLE_PROFILE_URL: the profile / Maps link (optional)
 * - GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID: pulls the real rating and reviews (see lib/google-reviews.ts)
 * Nothing review-related renders until these are set; ratings only ever come from Google.
 */
export const GOOGLE_REVIEW_URL = (process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ?? "").trim();
export const GOOGLE_PROFILE_URL = (process.env.NEXT_PUBLIC_GOOGLE_PROFILE_URL ?? "").trim();

/** The "Book a Call" link used in outbound emails. Set NEXT_PUBLIC_BOOKING_URL (a real Calendly link) to override — defaults to the contact page. */
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL || `${SITE_URL}/contact`;

export const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/results", label: "Results" },
  { href: "/pricing", label: "Pricing" },
  { href: "/audit", label: "Free Audit" },
  { href: "/contact", label: "Contact" },
] as const;

export const PRICING_TIERS = [
  {
    name: "Growth Package",
    price: 500,
    description:
      "Everything in the Spotket Growth Package from our Terms of Service, in one flat monthly price.",
    features: [
      "A new website for your business, designed for desktop and mobile",
      "A 24/7 AI chat assistant on your website that answers questions and collects contact details",
      "Text alerts to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts per week about your business and service area",
      "A monthly report of leads, website visitors and search performance",
      "3-month minimum, then month to month. No setup fee. Cancel with 30 days' notice",
    ],
    featured: true,
    icon: "rocket",
  },
] as const;

/** Pro tier: shown next to Growth via components/plan-cards.tsx (/pricing, home, /services). Sales-call only, no direct checkout yet. Keep in sync with /terms + /pro. */
export const PRO_TIER = {
  name: "Pro",
  price: 1000,
  description: "Everything in Growth, plus an AI receptionist that answers your business phone.",
  features: [
    "Everything in Growth",
    "AI receptionist that answers your calls 24/7",
    "Books appointments and takes messages",
    "Missed-call text-back",
    "Call summaries texted to you",
    "Up to 1,000 call minutes/month included",
    "Same 3-month minimum, no setup fee, 30 days' notice",
  ],
  cta: { label: "Book a call", href: "/contact" },
  icon: "phone",
} as const;

export const FEATURE_HIGHLIGHTS = [
  {
    name: "Custom Website",
    description:
      "A fast, mobile-optimized website built for your business — designed to turn visitors into booked customers.",
    image: {
      src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=75&w=1200&auto=format&fit=crop",
      alt: "A laptop on a desk displaying lines of website code in an editor",
    },
  },
  {
    name: "AI Chat Assistant",
    description:
      "Answers customer questions on your website 24/7, from pricing and hours to services, and collects their contact details.",
    image: {
      src: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?q=75&w=1200&auto=format&fit=crop",
      alt: "A sleek white robotic hand reaching outward, representing an AI assistant",
    },
  },
  {
    name: "Instant Text Alerts",
    description:
      "When the chat assistant captures a new lead, you get a text on your phone right away so you can follow up.",
    image: {
      src: "https://images.unsplash.com/photo-1557200134-90327ee9fafa?q=75&w=1200&auto=format&fit=crop",
      alt: "A laptop screen showing an email inbox with new message alerts",
    },
  },
  {
    name: "Weekly SEO Blog Posts",
    description:
      "3–4 blog posts a week about your business and service area, written to help customers find you on Google. You get a monthly report of leads, visitors and search performance.",
    image: {
      src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=75&w=1200&auto=format&fit=crop",
      alt: "A laptop displaying website traffic and SEO analytics charts",
    },
  },
] as const;

export const SERVICES_FAQ = [
  {
    question: "How long does setup take?",
    answer:
      "It depends on the size of your site. We give you a launch date on our first call, once we know your services and pages.",
  },
  {
    question: "Do I need a contract?",
    answer:
      "Yes, a short one: there's a 3-month minimum, then it's month to month. You can cancel with 30 days' written notice. Our Terms of Service cover the details.",
  },
  {
    question: "What businesses do you work with?",
    answer:
      "Any local business that gets customers through its website, from service providers to retail.",
  },
  {
    question: "What if I want to cancel?",
    answer:
      "Email us at least 30 days before you want to stop. The first 3 months are the minimum; after that, there's no cancellation fee. Months already paid are not refunded.",
  },
] as const;

export const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund Policy" },
] as const;

/** Totals of the five sites below, Google Search Console, Nov 2–29, 2026. */
export const RESULTS_STATS = [
  { value: "5", label: "Websites We Built and Manage" },
  { value: "512", label: "Google Clicks, Nov 2–29" },
  { value: "90,253", label: "Search Impressions, Nov 2–29" },
] as const;

/**
 * 92 Limo (92limo.com): REAL numbers from Google Search Console only.
 * Update them from Search Console with the exact dates; never estimate.
 * Pulled 2026-12-01: Nov 2–29, 2026 vs the 28 days before (Oct 5–Nov 1).
 */
export const LIMO_RESULT = {
  business: "92 Limo",
  period: "Nov 2–29, 2026",
  clicks: 111,
  prevClicks: 60,
  impressions: "17,544",
  impressionsChange: "up 72% from the month before",
  note: "92 Limo is a family business we work with.",
} as const;

/** Period for CASE_STUDIES numbers (Google Search Console, vs the 28 days before: Oct 5–Nov 1). */
export const RESULTS_PERIOD = "Nov 2–29, 2026";

/**
 * REAL numbers from Google Search Console only (domain properties), pulled 2026-12-01
 * for Nov 2–29, 2026 vs Oct 5–Nov 1. Update with exact dates; never estimate.
 * "built" lists only what is live on each site.
 */
export const CASE_STUDIES = [
  {
    business: "DCA Limos",
    location: "Washington, D.C.",
    site: "dcalimos.com",
    clicks: 94,
    prevClicks: 46,
    impressions: "20,765",
    impressionsChange: "up 75% from the month before",
    built:
      "A custom website with SEO landing pages, regular blog posts, and a quote request form that emails every inquiry to the team.",
    note: "DCA Limos is a family business we work with.",
  },
  {
    business: "BWI Chauffeur",
    location: "Baltimore, MD",
    site: "bwichauffeur.com",
    clicks: 167,
    prevClicks: 192,
    impressions: "32,921",
    impressionsChange: "up 20% from the month before",
    built:
      "A custom website with SEO landing pages, regular blog posts, and a quote request form that emails every inquiry to the team.",
    note: "BWI Chauffeur is a family business we work with.",
  },
  {
    business: "IAD Airport Limo",
    location: "Dulles / Northern Virginia",
    site: "iadairportlimo.com",
    clicks: 31,
    prevClicks: 26,
    impressions: "9,255",
    impressionsChange: "up 29% from the month before",
    built:
      "A custom website with SEO landing pages, regular blog posts, and a quote request form that emails every inquiry to the team.",
    note: "IAD Airport Limo is a family business we work with.",
  },
  {
    business: "MSY Limo Service",
    location: "New Orleans, LA",
    site: "msylimoservice.com",
    clicks: 109,
    prevClicks: 57,
    impressions: "9,768",
    impressionsChange: "up 32% from the month before",
    built:
      "A custom website with SEO landing pages, regular blog posts, and a quote request form that emails every inquiry to the team.",
    note: "MSY Limo Service is a family business we work with.",
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    title: "Free Audit",
    icon: "audit",
    summary: "We analyze your current setup.",
    description:
      "We review how customers reach your business today — your website, phone line, texts, and socials — and find exactly where inquiries get missed, delayed, or lost. No cost, no obligation.",
    faq: [
      {
        question: "Is the audit really free?",
        answer:
          "Yes. There's no cost and no obligation — we'll walk you through what we find either way.",
      },
      {
        question: "How long does the audit take?",
        answer:
          "Usually a day or two, depending on how many channels — phone, web, socials — we need to review.",
      },
    ],
  },
  {
    title: "Custom Build",
    icon: "build",
    summary: "We build your website and chat assistant.",
    description:
      "We build your website and set up your AI chat assistant around how your business actually runs: your services, hours, and pricing. No generic templates.",
    faq: [
      {
        question: "How long does the build take?",
        answer:
          "It depends on the size of your site. We give you a launch date before we start.",
      },
      {
        question: "Will it match my branding?",
        answer:
          "Yes — everything is customized to your business, services, hours, and pricing, not a generic template.",
      },
    ],
  },
  {
    title: "Go Live",
    icon: "launch",
    summary: "Your website and chat assistant go live.",
    description:
      "Your website launches with the AI chat assistant and text alerts switched on, answering website questions around the clock and texting you each new lead.",
    faq: [
      {
        question: "Do I need to do anything to launch?",
        answer:
          "No — we handle the full rollout and let you know the moment it's live.",
      },
      {
        question: "What if something needs adjusting after launch?",
        answer:
          "We fine-tune it in the first few days based on real customer interactions.",
      },
    ],
  },
  {
    title: "Ongoing Support",
    icon: "support",
    summary: "Weekly blog posts and a monthly report.",
    description:
      "We publish 3–4 SEO blog posts a week about your business and service area, and send you a monthly report of leads, website visitors and search performance.",
    faq: [
      {
        question: "What does ongoing support include?",
        answer:
          "3–4 SEO blog posts a week, a monthly report of leads, visitors and search performance, and updates to your chat assistant's answers.",
      },
      {
        question: "Is there more than one plan?",
        answer:
          "No. There is one plan, the $500/month Growth Package. Work outside it, such as ads, logos, photography or extra pages, is quoted separately.",
      },
    ],
  },
] as const;

export const WHAT_YOU_GET = [
  "A new website for your business, designed for desktop and mobile",
  "A 24/7 AI chat assistant that answers questions and collects contact details",
  "Text alerts to your phone for every new lead",
  "3–4 SEO blog posts per week",
  "A monthly report of leads, website visitors and search performance",
  "3-month minimum, then month to month. No setup fee",
] as const;

export const HERO_IMAGE = {
  src: "https://images.unsplash.com/photo-1694903089438-bf28d4697d9a?q=75&w=1200&auto=format&fit=crop",
  alt: "A robotic hand and a human hand reaching toward glowing glass letters that spell AI",
};

export const RESULTS_IMAGE = {
  src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=75&w=1400&auto=format&fit=crop",
  alt: "A laptop screen displaying analytics graphs and performance dashboards",
};

export const CONTACT_IMAGE = {
  src: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=75&w=1200&auto=format&fit=crop",
  alt: "A small business team smiling and collaborating around a laptop in a modern office",
};

export const OFFICE_HERO_IMAGE = {
  src: "https://images.unsplash.com/photo-1556761175-4b46a572b786?q=75&w=2000&auto=format&fit=crop",
  alt: "A modern tech workspace with a team working at monitors",
};

export const BUSINESS_PHOTO = {
  src: "https://images.unsplash.com/photo-1714624257449-b5495d1b8278?q=75&w=1400&auto=format&fit=crop",
  alt: "A black chauffeur car driving down a city street",
};

/** Real totals for the five sites on /results (Google Search Console, Nov 2–29, 2026). */
export const STATS = [
  { value: 5, suffix: "", label: "Websites We Manage" },
  { value: 512, suffix: "", label: "Google Clicks in 28 Days" },
  { value: 90, suffix: "K+", label: "Search Impressions in 28 Days" },
] as const;

export const TRUST_BADGES = [
  "Websites for Limo Companies",
  "24/7 AI Chat Assistant",
  "Real Search Console Results",
] as const;

export const HOME_FAQ = [
  {
    question: "What does Spotket actually build for my business?",
    answer:
      "A new website, a 24/7 AI chat assistant that answers customer questions and collects contact details, text alerts to your phone for every new lead, 3–4 SEO blog posts a week, and a monthly report. All for $500/month.",
  },
  {
    question: "Does the AI answer phone calls?",
    answer:
      "No. The chat assistant answers questions on your website at any hour and texts you each new lead so you can call them back. Phone answering isn't part of the package.",
  },
  {
    question: "How quickly can I get started?",
    answer:
      "As soon as you sign up and send us your business details. We give you a launch date on our first call.",
  },
] as const;

export const PRICING_FAQ = [
  {
    question: "Is there a setup fee?",
    answer: "No, on either plan. The monthly price covers the website build too.",
  },
  {
    question: "What's the difference between Growth and Pro?",
    answer:
      "Pro ($1,000/month) includes everything in Growth ($500/month) plus an AI receptionist: it answers your business calls 24/7, books appointments, takes messages, texts back missed calls and texts you a summary of each call. Up to 1,000 call minutes a month are included.",
  },
  {
    question: "How do I sign up for Pro?",
    answer:
      "Book a call with us first. We set the receptionist up around your business and you test it before it goes live.",
  },
  {
    question: "What isn't included?",
    answer:
      "Ads, logos, photography and extra pages are not part of the package. We quote them separately if you want them.",
  },
  {
    question: "What happens if I want to cancel?",
    answer:
      "Both plans have a 3-month minimum, then it's month to month. Cancel with 30 days' written notice (email is fine). Months already paid are not refunded.",
  },
] as const;

export const CONTACT_FAQ = [
  {
    question: "What happens after I submit the form?",
    answer:
      "We'll reach out within one business day to learn about your business and walk you through exactly what automation would look like for you — no pressure, no obligation.",
  },
  {
    question: "Do I need to prepare anything before reaching out?",
    answer:
      "No. There is one plan, and we'll walk you through what it would look like for your business on the call.",
  },
  {
    question: "Is the first call really free?",
    answer:
      "Yes, the 10-minute call and the automation audit that follows are both completely free, with no obligation to sign up.",
  },
] as const;

export const RESULTS_FAQ = [
  {
    question: "Are these real businesses?",
    answer:
      "Yes. 92 Limo, DCA Limos, BWI Chauffeur, IAD Airport Limo and MSY Limo Service are family businesses we work with. Spotket built and manages all five websites.",
  },
  {
    question: "Where do the numbers come from?",
    answer:
      "Straight from Google Search Console for each site: clicks and impressions for Nov 2–29, 2026, compared with the 28 days before (Oct 5–Nov 1). We don't round up or estimate, and we show months that went down too.",
  },
  {
    question: "Do you only work with limo and transportation companies?",
    answer:
      "No. These are simply the sites we've run longest. The same package works for any local business. Results depend on your market, and we don't guarantee rankings or leads.",
  },
] as const;

/**
 * Programmatic SEO landing pages, served at /lp/[slug]. Each targets one
 * specific keyword with its own meta title/description, H1, and FAQ —
 * `relatedSlugs` cross-links a handful of other pages in this list so the
 * set forms an internally-linked cluster rather than 20 orphan pages.
 */
export const LANDING_PAGES = [
  {
    slug: "ai-automation-for-barbershops",
    keyword: "AI automation for barbershops",
    metaTitle: "AI Automation for Barbershops | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for barbershops that answers questions about hours, prices and openings, and texts you every new lead. $500/month flat.",
    h1: "AI Automation for Barbershops",
    heroSubheading:
      "Let your website answer customers while you're mid-cut, and get a text when someone wants to book.",
    painPoints: [
      "Customers have questions while you're mid-cut and can't pick up",
      "People want to know your hours, prices and openings before they come in",
      "Your shop doesn't show up when people nearby search on Google",
      "You're running the shop and answering messages at the same time",
    ],
    included: [
      "A new website for your shop, designed for desktop and mobile",
      "A 24/7 AI chat assistant that answers hours, pricing and availability questions",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week about your shop and neighborhood, plus a monthly report",
    ],
    faq: [
      {
        question: "Can an AI chat assistant handle booking requests for a barbershop?",
        answer:
          "It answers questions about hours, pricing and availability on your website, collects the customer's contact details, and texts you so you can confirm the booking.",
      },
      {
        question: "Does it answer phone calls?",
        answer:
          "No. The assistant works on your website. Phone answering isn't part of the package.",
      },
      {
        question: "How fast can a barbershop get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-chatbot-for-salons-and-spas",
      "ai-automation-for-nail-salons",
      "booking-automation-for-small-business",
    ],
  },
  {
    slug: "ai-chatbot-for-limo-companies",
    keyword: "AI chatbot for limo companies",
    metaTitle: "AI Chatbot for Limo Companies | Spotket Digital",
    metaDescription:
      "Website and 24/7 AI chat for limo companies: answers quote questions and texts you every new lead, for airport, wedding and corporate runs. $500/month flat.",
    h1: "AI Chatbot for Limo Companies",
    heroSubheading:
      "Answer quote questions on your website at any hour, even at 2am before an airport run.",
    painPoints: [
      "Quote requests come in after hours and get booked with a competitor instead",
      "Repeat questions about pricing, availability and vehicles eat up dispatcher time",
      "Drivers and dispatchers can't answer messages and run routes at the same time",
      "Travelers searching for airport rides find competitors first on Google",
    ],
    included: [
      "A 24/7 AI chat assistant that answers from your fleet, pricing and service-area details",
      "A text to your team when the assistant captures a new quote request",
      "A new website plus 3–4 SEO blog posts a week about your service area",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Does the AI chat assistant know our pricing and vehicle options?",
        answer:
          "It answers from the services, rates and fleet details you give us, so answers are specific to your company. You review its answers, and it can make mistakes, so tell us anything that needs fixing.",
      },
      {
        question: "Can it handle airport run requests outside business hours?",
        answer:
          "Yes. It answers website questions 24/7 and texts your team the moment it captures a request, so you can confirm the ride.",
      },
      {
        question: "Do you already work with limo and chauffeur companies?",
        answer:
          "Yes. Spotket built and manages the websites for DCA Limos, BWI Chauffeur, IAD Airport Limo and MSY Limo Service. See their real Search Console numbers on our [results](/results) page.",
      },
    ],
    relatedSlugs: [
      "ai-receptionist-for-small-business",
      "booking-automation-for-small-business",
      "automated-review-requests-for-small-business",
    ],
  },
  {
    slug: "ai-automation-for-cleaning-companies",
    keyword: "AI automation for cleaning companies",
    metaTitle: "AI Automation for Cleaning Companies | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for cleaning companies that answers quote questions at night and on weekends and texts you every new lead. $500/month flat.",
    h1: "AI Automation for Cleaning Companies",
    heroSubheading:
      "Quote requests don't wait for business hours. Now your website doesn't either.",
    painPoints: [
      "Quote requests come in at night and on weekends and sit unanswered until Monday",
      "Crews are out cleaning, so no one's free to reply",
      "Customers searching for cleaners nearby find competitors first",
      "You never know how many people visited your site and left",
    ],
    included: [
      "A 24/7 AI chat assistant that answers pricing and scheduling questions",
      "A text to your phone the moment it captures a new quote request",
      "A new website plus 3–4 SEO blog posts a week about your service area",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can this handle recurring client requests?",
        answer:
          "The assistant collects the details for recurring and one-time requests and texts you each one, so your team can schedule it.",
      },
      {
        question: "Is there a contract?",
        answer:
          "There's a 3-month minimum, then it's month to month. You can cancel with 30 days' written notice.",
      },
      {
        question: "How fast can a cleaning company get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-automation-for-landscaping-companies",
      "booking-automation-for-small-business",
      "get-more-google-reviews-automatically",
    ],
  },
  {
    slug: "ai-receptionist-for-small-business",
    keyword: "AI receptionist for small business",
    metaTitle: "AI Receptionist Alternative for Small Business | Spotket Digital",
    metaDescription:
      "A 24/7 AI chat assistant on your website that answers customer questions, collects contact details and texts you every new lead. Not a phone line. $500/month flat.",
    h1: "An AI Receptionist for Your Website",
    heroSubheading:
      "A 24/7 AI chat assistant that greets website visitors, answers their questions and texts you every new lead.",
    painPoints: [
      "Website visitors leave when no one is there to answer a quick question",
      "Hiring a full-time receptionist is expensive for a small team",
      "Contact forms sit in an inbox until someone checks it",
      "After-hours visitors have no way to get an answer until the next business day",
    ],
    included: [
      "A 24/7 AI chat assistant on your website that answers questions and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Does it answer phone calls?",
        answer:
          "No. It works on your website, not your phone line. It answers chat questions and texts you each new lead so you can call them back.",
      },
      {
        question: "How does it know what to say?",
        answer:
          "It answers from the services, prices, hours and FAQs you give us. You review its answers, and it can make mistakes, so tell us anything that needs fixing.",
      },
      {
        question: "What happens with questions it can't answer?",
        answer:
          "It collects the visitor's contact details and texts you, so you or your team can follow up directly.",
      },
    ],
    relatedSlugs: [
      "24-7-ai-receptionist-for-small-business",
      "booking-automation-for-small-business",
      "custom-website-for-small-business",
    ],
  },
  {
    slug: "automated-review-requests-for-small-business",
    keyword: "automated review requests for small business",
    metaTitle: "Win More Customers Online for Small Business | Spotket Digital",
    metaDescription:
      "Review requests aren't in our package. Here's what is: a new website, a 24/7 AI chat assistant, text lead alerts and weekly SEO blog posts. $500/month flat.",
    h1: "Win More Customers Online, Beyond Reviews",
    heroSubheading:
      "Reviews matter, but so does what customers find when they click. We build the website, chat assistant and content that turn searches into leads.",
    painPoints: [
      "Competitors with stronger websites win the click, even with the same service quality",
      "Visitors leave when they can't get a quick answer",
      "There's no fresh content telling Google what you do and where",
      "You can't see how many people found you or what they did next",
    ],
    included: [
      "A new website for your business, designed for desktop and mobile",
      "A 24/7 AI chat assistant that answers questions and collects contact details",
      "A text to your phone for every new lead",
      "3–4 SEO blog posts a week, plus a monthly report of leads, visitors and search performance",
    ],
    faq: [
      {
        question: "Do you send automatic review requests?",
        answer:
          "No. Review requests aren't part of the Spotket Growth Package. We focus on your website, chat assistant, lead alerts and SEO content.",
      },
      {
        question: "Can you add review requests separately?",
        answer:
          "Work outside the package is quoted separately. Ask us on your first call.",
      },
      {
        question: "Do you guarantee more customers?",
        answer:
          "No. We do the work carefully, but leads, sales and rankings depend on factors outside our control.",
      },
    ],
    relatedSlugs: [
      "get-more-google-reviews-automatically",
      "booking-automation-for-small-business",
      "ai-receptionist-for-small-business",
    ],
  },
  {
    slug: "website-and-ai-automation-maryland",
    keyword: "website and AI automation Maryland",
    metaTitle: "Website & AI Automation for Maryland Businesses | Spotket Digital",
    metaDescription:
      "Website and AI automation for Maryland small businesses: a custom website plus a 24/7 AI chat assistant that texts you every new lead. $500/month flat.",
    h1: "Website and AI Automation for Maryland Small Businesses",
    heroSubheading:
      "A custom website plus a 24/7 AI chat assistant, built for small businesses across Maryland.",
    painPoints: [
      "An outdated or missing website costs you credibility with local customers",
      "Maryland small business owners juggle calls, texts and walk-ins with no central system",
      "Local competitors show up first on Google when their site is stronger",
      "No way to capture after-hours inquiries from your own website",
    ],
    included: [
      "A new website designed for desktop and mobile",
      "A 24/7 AI chat assistant on your site that answers questions and collects contact details",
      "A text to your phone for every new lead",
      "3–4 SEO blog posts a week about your business and service area, plus a monthly report",
    ],
    faq: [
      {
        question: "Do you work with businesses outside Maryland too?",
        answer:
          "Yes. Spotket is a Maryland company, and the websites we manage also serve D.C., Northern Virginia and New Orleans.",
      },
      {
        question: "Is the website included?",
        answer:
          "Yes. There is one plan, and the website is part of it, with no setup fee.",
      },
      {
        question: "How long does the website build take?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "custom-website-for-small-business",
      "ai-chatbot-for-limo-companies",
      "ai-receptionist-for-small-business",
    ],
  },
  {
    slug: "ai-automation-for-nail-salons",
    keyword: "AI automation for nail salons",
    metaTitle: "AI Automation for Nail Salons | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for nail salons that answers booking questions between appointments and texts you every new lead. $500/month flat.",
    h1: "AI Automation for Nail Salons",
    heroSubheading: "Answer booking questions on your website, even between appointments.",
    painPoints: [
      "Messages go unanswered while you're mid-appointment",
      "Clients don't know your prices or availability without asking",
      "Nearby customers find other salons first on Google",
      "You can't tell how many people visit your site and leave",
    ],
    included: [
      "A 24/7 AI chat assistant that answers pricing and availability questions",
      "A text to your phone the moment it captures a new request",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can clients book directly through the chat assistant?",
        answer:
          "The assistant answers questions and collects the request, then texts you so your team can confirm the appointment.",
      },
      {
        question: "Does it send appointment reminders?",
        answer:
          "No. Reminders aren't part of the package. The assistant answers website questions and texts you each new lead.",
      },
      {
        question: "How fast can a salon get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-chatbot-for-salons-and-spas",
      "ai-automation-for-barbershops",
      "get-more-google-reviews-automatically",
    ],
  },
  {
    slug: "get-more-google-reviews-automatically",
    keyword: "get more Google reviews automatically",
    metaTitle: "Get Found on Google, Beyond Reviews | Spotket Digital",
    metaDescription:
      "We don't send review requests. We help customers find you on Google with a new website, weekly SEO blog posts and a 24/7 AI chat assistant. $500/month flat.",
    h1: "Get Found on Google, Beyond Reviews",
    heroSubheading:
      "Reviews are one part of showing up on Google. Fresh content and a strong website are another, and that's what we build.",
    painPoints: [
      "A thin or outdated website gives Google little to rank",
      "No new content means no new searches you can show up for",
      "Visitors who do find you leave without an answer",
      "No clear picture of how people find you or what they search",
    ],
    included: [
      "3–4 SEO blog posts a week about your business and service area",
      "A new website designed for desktop and mobile",
      "A 24/7 AI chat assistant plus a text to your phone for every new lead",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Do you ask my customers for reviews?",
        answer:
          "No. Review requests aren't part of the Spotket Growth Package. Work outside the package is quoted separately.",
      },
      {
        question: "How do the blog posts help on Google?",
        answer:
          "Each post covers a service or area you serve, giving Google more pages to show for local searches. Your monthly report shows search performance.",
      },
      {
        question: "Do you guarantee rankings?",
        answer:
          "No. Rankings depend on factors outside our control, so we don't promise any specific result.",
      },
    ],
    relatedSlugs: [
      "automated-review-requests-for-small-business",
      "ai-automation-for-nail-salons",
      "booking-automation-for-small-business",
    ],
  },
  {
    slug: "ai-chatbot-for-restaurants",
    keyword: "AI chatbot for restaurants",
    metaTitle: "AI Chatbot for Restaurants | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for restaurants that answers reservation and menu questions, even during the dinner rush. $500/month flat.",
    h1: "AI Chatbot for Restaurants",
    heroSubheading:
      "Answer reservation and menu questions on your website, even during the dinner rush.",
    painPoints: [
      "Staff get pulled off the floor to answer the same questions about hours and menu",
      "Reservation questions come in when no one is free to reply",
      "Diners searching nearby find other restaurants first",
      "Your website doesn't answer the questions people actually ask",
    ],
    included: [
      "A 24/7 AI chat assistant that answers from your hours, menu and reservation policy",
      "A text to your phone when it captures a reservation request or lead",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can the chat assistant take reservations directly?",
        answer:
          "It answers questions and collects the request, then texts you so your team can confirm it.",
      },
      {
        question: "Will it know our current menu and hours?",
        answer:
          "It answers from the menu, hours and policies you give us. Tell us when they change and we'll update it.",
      },
      {
        question: "How fast can a restaurant get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "booking-automation-for-small-business",
      "ai-receptionist-for-small-business",
      "get-more-google-reviews-automatically",
    ],
  },
  {
    slug: "booking-automation-for-small-business",
    keyword: "booking automation for small business",
    metaTitle: "Booking Automation for Small Business | Spotket Digital",
    metaDescription:
      "Booking requests on your website get a 24/7 AI chat answer and a text alert to your phone. $500/month flat, 3-month minimum, then month to month.",
    h1: "Booking Automation for Small Business",
    heroSubheading:
      "Every booking question on your website gets an answer, and you get a text with the details.",
    painPoints: [
      "Slow replies to booking requests lose customers to faster competitors",
      "Contact forms sit in an inbox until someone checks it",
      "There's no single report showing the leads your website brought in",
      "Visitors leave when they can't get a quick answer",
    ],
    included: [
      "A 24/7 AI chat assistant that answers booking questions and collects contact details",
      "A text to your phone the moment it captures a new request",
      "A monthly report of leads, website visitors and search performance",
      "A new website plus 3–4 SEO blog posts a week",
    ],
    faq: [
      {
        question: "Which channels does it cover?",
        answer:
          "Your website chat. When the assistant captures a lead, it sends you a text. It doesn't answer phone calls or email.",
      },
      {
        question: "Does it put bookings straight into my calendar?",
        answer:
          "No. It collects the request and texts you the details so you can confirm the booking yourself.",
      },
      {
        question: "Can I see how many leads came in?",
        answer:
          "Yes. Your monthly report includes leads, website visitors and search performance.",
      },
    ],
    relatedSlugs: [
      "ai-receptionist-for-small-business",
      "automated-review-requests-for-small-business",
      "custom-website-for-small-business",
    ],
  },
  {
    slug: "ai-automation-for-dentists",
    keyword: "AI automation for dentists",
    metaTitle: "AI Automation for Dental Practices | Spotket Digital",
    metaDescription:
      "Website and 24/7 AI chat for dental practices that answers appointment and office-hours questions any time and texts your front desk new leads. $500/month flat.",
    h1: "AI Automation for Dental Practices",
    heroSubheading:
      "Patients get answers about appointments and office hours on your website, any time of day.",
    painPoints: [
      "Front desk staff are busy with patients in the office",
      "After-hours appointment questions go unanswered until the next morning",
      "New patients searching nearby find other practices first",
      "New patient inquiries get lost in a contact-form inbox",
    ],
    included: [
      "A 24/7 AI chat assistant that answers hours, insurance and appointment questions you provide",
      "A text to your front desk the moment it captures a new request",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it answer insurance-related questions?",
        answer:
          "It can answer the general insurance and policy information you give us, and collects details for anything specific so your front desk can follow up. It doesn't give medical advice.",
      },
      {
        question: "Will patients know it's AI?",
        answer:
          "Yes. It's presented as an AI assistant, and it makes clear that your team will follow up.",
      },
      {
        question: "How fast can a dental practice get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-receptionist-for-small-business",
      "booking-automation-for-small-business",
      "automated-review-requests-for-small-business",
    ],
  },
  {
    slug: "ai-automation-for-auto-repair-shops",
    keyword: "AI automation for auto repair shops",
    metaTitle: "AI Automation for Auto Repair Shops | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for auto repair shops that answers service and appointment questions and texts you every new lead. $500/month flat.",
    h1: "AI Automation for Auto Repair Shops",
    heroSubheading:
      "Customers get answers about services and appointments on your website while your techs keep working.",
    painPoints: [
      "Techs can't stop mid-repair to answer questions",
      "Estimate requests sent after hours sit until the shop reopens",
      "Customers don't know your hours or services without calling",
      "Drivers searching for a shop nearby find competitors first",
    ],
    included: [
      "A 24/7 AI chat assistant that answers service and pricing questions you provide",
      "A text to your phone the moment it captures a new request",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it give customers an exact price quote?",
        answer:
          "It answers general pricing and service questions from what you provide, and texts you specific estimate requests so your team can quote them.",
      },
      {
        question: "Does this help with after-hours drop-off requests?",
        answer:
          "Yes. After-hours website visitors get answers right away, and you get a text with their details.",
      },
      {
        question: "How fast can a shop get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-automation-for-hvac-companies",
      "ai-automation-for-plumbers",
      "booking-automation-for-small-business",
    ],
  },
  {
    slug: "ai-automation-for-hvac-companies",
    keyword: "AI automation for HVAC companies",
    metaTitle: "AI Automation for HVAC Companies | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for HVAC companies that answers repair questions at any hour and texts your dispatcher every new lead. $500/month flat.",
    h1: "AI Automation for HVAC Companies",
    heroSubheading:
      "When someone's AC dies at 2am, your website answers and your dispatcher gets a text.",
    painPoints: [
      "Repair requests come in at night when no one is in the office",
      "Techs in the field can't reply to new customers",
      "Requests pile up in an inbox without a system to flag them",
      "Competitors who reply first usually win the job",
    ],
    included: [
      "A 24/7 AI chat assistant on your website that answers repair and service questions",
      "A text to your dispatcher the moment it captures a new request",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Does it answer emergency phone calls?",
        answer:
          "No. It answers on your website, not your phone line. It collects the details and texts your team right away so you can call the customer back.",
      },
      {
        question: "Will my techs get notified immediately?",
        answer:
          "Yes. A text goes to the number you choose as soon as the assistant captures a new lead.",
      },
      {
        question: "How fast can an HVAC company get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-automation-for-plumbers",
      "24-7-ai-receptionist-for-small-business",
      "ai-automation-for-auto-repair-shops",
    ],
  },
  {
    slug: "ai-automation-for-plumbers",
    keyword: "AI automation for plumbers",
    metaTitle: "AI Automation for Plumbers | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for plumbers that answers leak and clog questions day or night and texts you every new lead. $500/month flat.",
    h1: "AI Automation for Plumbers",
    heroSubheading:
      "Answer leak, clog and emergency questions on your website, day or night, and get a text with every lead.",
    painPoints: [
      "A burst pipe at midnight shouldn't go unanswered",
      "Plumbers on a job site can't stop to reply to new customers",
      "People with an emergency go to the first plumber they find on Google",
      "Contact forms sit in an inbox until someone checks it",
    ],
    included: [
      "A 24/7 AI chat assistant on your website that answers emergency and routine questions",
      "A text to your phone the moment it captures a new job request",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it tell an emergency from a routine request?",
        answer:
          "It asks the questions you set up, and the text you receive includes what the customer said, so you can prioritize.",
      },
      {
        question: "Does it work if I'm the only plumber on staff?",
        answer:
          "Yes. It works the same for solo plumbers and crews of any size.",
      },
      {
        question: "How fast can a plumbing business get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-automation-for-hvac-companies",
      "24-7-ai-receptionist-for-small-business",
      "ai-automation-for-auto-repair-shops",
    ],
  },
  {
    slug: "ai-automation-for-real-estate-agents",
    keyword: "AI automation for real estate agents",
    metaTitle: "AI Automation for Real Estate Agents | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for real estate agents that answers listing and showing questions while you're with another client. $500/month flat.",
    h1: "AI Automation for Real Estate Agents",
    heroSubheading:
      "Answer showing requests and listing questions on your website, even while you're with another client.",
    painPoints: [
      "Showing requests come in while you're already with a client",
      "Buyers and renters expect a fast reply or they move to the next listing",
      "Following up on every website lead by hand takes hours each week",
      "Buyers searching your area find other agents first",
    ],
    included: [
      "A 24/7 AI chat assistant that answers listing and showing questions you provide",
      "A text to your phone the moment it captures a new lead",
      "A new website plus 3–4 SEO blog posts a week about your market",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it answer questions about specific listings?",
        answer:
          "It answers from the listing details you give us. Tell us when listings change and we'll update it.",
      },
      {
        question: "Will I lose the personal touch with leads?",
        answer:
          "No. It handles the first answer and texts you the lead, so you spend your time on serious buyers and sellers.",
      },
      {
        question: "How fast can an agent get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "custom-website-for-small-business",
      "booking-automation-for-small-business",
      "ai-receptionist-for-small-business",
    ],
  },
  {
    slug: "ai-chatbot-for-salons-and-spas",
    keyword: "AI chatbot for salons and spas",
    metaTitle: "AI Chatbot for Salons and Spas | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for salons and spas that answers booking and service questions while every stylist is busy. $500/month flat.",
    h1: "AI Chatbot for Salons and Spas",
    heroSubheading:
      "Answer booking and service questions on your website, even when every stylist is with a client.",
    painPoints: [
      "Messages go unanswered while staff are with clients",
      "Clients want answers on pricing and availability before booking",
      "Nearby clients find other salons first on Google",
      "Your website doesn't explain your services well",
    ],
    included: [
      "A 24/7 AI chat assistant that answers service and pricing questions",
      "A text to your phone the moment it captures a new request",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it describe our specific services and packages?",
        answer:
          "Yes. It answers from the services, pricing and policies you give us.",
      },
      {
        question: "Does it send appointment reminders?",
        answer:
          "No. Reminders aren't part of the package. The assistant answers website questions and texts you each new lead.",
      },
      {
        question: "How fast can a salon or spa get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-automation-for-nail-salons",
      "ai-automation-for-barbershops",
      "get-more-google-reviews-automatically",
    ],
  },
  {
    slug: "24-7-ai-receptionist-for-small-business",
    keyword: "24/7 AI receptionist for small business",
    metaTitle: "24/7 AI Website Assistant for Small Business | Spotket Digital",
    metaDescription:
      "A 24/7 AI chat assistant on your website that answers visitors every hour of every day and texts you each new lead, without hiring a night shift. $500/month flat.",
    h1: "A 24/7 AI Assistant for Your Website",
    heroSubheading:
      "Website visitors get answers every hour of every day, and you get a text with every new lead.",
    painPoints: [
      "Nights, weekends and holidays are when website questions go unanswered most",
      "A visitor who can't get an answer after hours often becomes a lost customer",
      "Round-the-clock staff isn't realistic for most small businesses",
      "Contact forms go unchecked for hours or days at a time",
    ],
    included: [
      "A 24/7 AI chat assistant on your website, including nights and holidays",
      "A text to your phone when it captures a new lead",
      "A new website plus 3–4 SEO blog posts a week",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Does it really work at 3am on a Sunday?",
        answer:
          "Yes. The website chat assistant answers at any hour, any day. It doesn't answer phone calls.",
      },
      {
        question: "What if a visitor needs a person?",
        answer:
          "It collects their contact details and texts you, so the right person can follow up.",
      },
      {
        question: "How fast can this be set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-receptionist-for-small-business",
      "ai-automation-for-hvac-companies",
      "ai-automation-for-plumbers",
    ],
  },
  {
    slug: "ai-automation-for-landscaping-companies",
    keyword: "AI automation for landscaping companies",
    metaTitle: "AI Automation for Landscaping Companies | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for landscaping companies that answers quote questions while your crew is out and texts you every new lead. $500/month flat.",
    h1: "AI Automation for Landscaping Companies",
    heroSubheading:
      "Quote requests don't stop when your crew is out mowing. Now your website keeps answering.",
    painPoints: [
      "Crews in the field can't stop to reply to new quote requests",
      "Seasonal rushes bring more requests than anyone can answer",
      "Homeowners searching nearby find competitors first",
      "Contact forms sit in an inbox until someone checks it",
    ],
    included: [
      "A 24/7 AI chat assistant that answers service and quote questions",
      "A text to your phone the moment it captures a new request",
      "A new website plus 3–4 SEO blog posts a week about your service area",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it handle seasonal spikes in requests?",
        answer:
          "Yes. It answers every website visitor the same way whether it's one request a day or fifty.",
      },
      {
        question: "Does it work for recurring maintenance clients?",
        answer:
          "It collects recurring requests the same way as one-time quotes and texts you each one.",
      },
      {
        question: "How fast can a landscaping company get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-automation-for-cleaning-companies",
      "booking-automation-for-small-business",
      "get-more-google-reviews-automatically",
    ],
  },
  {
    slug: "custom-website-for-small-business",
    keyword: "custom website for small business",
    metaTitle: "Custom Website for Small Business | Spotket Digital",
    metaDescription:
      "A custom website for small business, designed for desktop and mobile, with a 24/7 AI chat assistant and weekly SEO blog posts. $500/month flat, no setup fee.",
    h1: "Custom Website for Small Business",
    heroSubheading:
      "A website built around your services, with a 24/7 AI chat assistant that works while you don't.",
    painPoints: [
      "An outdated website turns customers away before they even call",
      "A site with no way to answer questions loses after-hours visitors",
      "DIY website builders rarely load fast or rank well on Google",
      "There's no way to capture leads from the site beyond a phone number",
    ],
    included: [
      "A new website for your business, designed for desktop and mobile",
      "A 24/7 AI chat assistant built into the site, with a text to you for every new lead",
      "3–4 SEO blog posts a week about your business and service area",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Is the website included in the price?",
        answer:
          "Yes. There is one plan at $500/month, and the website is part of it, with no setup fee.",
      },
      {
        question: "What about extra pages, logos or photos?",
        answer:
          "Work outside the package, such as extra pages, logos or photography, is quoted separately.",
      },
      {
        question: "How long does the build take?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "website-and-ai-automation-maryland",
      "booking-automation-for-small-business",
      "ai-receptionist-for-small-business",
    ],
  },
  {
    slug: "ai-automation-for-law-firms",
    keyword: "AI automation for law firms",
    metaTitle: "AI Automation for Law Firms | Spotket Digital",
    metaDescription:
      "A website and 24/7 AI chat assistant for law firms that answers general intake questions and texts you every consultation request. $500/month flat.",
    h1: "AI Automation for Law Firms",
    heroSubheading:
      "Give every potential client an answer on your website before they contact the next firm on the list.",
    painPoints: [
      "Consultation requests after hours sit in an inbox until morning",
      "Staff spend hours sorting through new website inquiries",
      "Slow replies lose leads to firms that answer first",
      "People searching for a lawyer nearby find other firms first",
    ],
    included: [
      "A 24/7 AI chat assistant that answers general intake questions and collects contact details",
      "A text to your team the moment it captures a consultation request",
      "A new website plus 3–4 SEO blog posts a week about your practice areas",
      "A monthly report of leads, website visitors and search performance",
    ],
    faq: [
      {
        question: "Can it screen leads by practice area?",
        answer:
          "It can ask the qualifying questions you set up, and the text you receive includes the answers. It doesn't give legal advice.",
      },
      {
        question: "Is client information handled carefully?",
        answer:
          "The assistant collects only what's needed to follow up on an inquiry, which your team then handles directly.",
      },
      {
        question: "How fast can a firm get set up?",
        answer:
          "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: [
      "ai-receptionist-for-small-business",
      "ai-automation-for-real-estate-agents",
      "booking-automation-for-small-business",
    ],
  },
  // ---- Maryland niche pages (2026-12-03). Real info only: plan facts from PRICING_TIERS/PRO_TIER,
  // general Maryland context, no stats, no reviews. sampleNiche links to a labeled sample site.
  {
    slug: "websites-for-hvac-companies-maryland",
    keyword: "HVAC websites in Maryland",
    metaTitle: "Websites for Maryland HVAC Companies | Spotket Digital",
    metaDescription:
      "A fast website and 24/7 AI chat for Maryland HVAC companies: tap-to-call, service-area pages, a text for every new lead. From $500/month, no setup fee.",
    h1: "Websites + AI for Maryland HVAC Companies",
    heroSubheading:
      "When a furnace quits in January or the AC gives out in July, the homeowner grabs their phone. Your website should get you the call.",
    painPoints: [
      "Your phone number is hard to find or can't be tapped on a phone",
      "Customers in the towns you cover can't tell if you serve them",
      "Questions sent at night sit unanswered until the next morning",
      "Techs are on jobs and can't pick up every call",
    ],
    included: [
      "A new website built for phones first, with a tap-to-call button on every page",
      "Pages for your services and the Maryland towns and counties you cover",
      "A 24/7 AI chat assistant that answers questions from your information and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week and a monthly report of leads, visitors and search performance",
    ],
    localHeading: "Built around how Maryland HVAC work actually comes in",
    localNotes: [
      "Maryland swings from humid summers to cold winters, so most HVAC companies here see two rushes a year: cooling calls in summer and heating calls once the weather turns. Your site should make both easy to find: AC repair, heat pumps, furnaces and boilers, maintenance plans, whatever you really offer, each with its own clear section.",
      "List the counties and towns you actually serve, such as Anne Arundel, Howard, Baltimore County or Prince George's, so a homeowner in Laurel or Glen Burnie can see at a glance that you cover them. If you hold a Maryland HVACR license, show the license number so customers can check it.",
      "If calls are the bottleneck, our Pro plan adds an AI receptionist that answers your business phone 24/7, books appointments, texts back missed calls and texts you a summary of each call.",
    ],
    sampleNiche: "hvac",
    faq: [
      {
        question: "Does the chat assistant answer my phone?",
        answer:
          "No. The Growth plan's assistant works on your website. The Pro plan ($1,000/month) adds an AI receptionist that answers your business phone 24/7.",
      },
      {
        question: "Can you add pages for each area we serve?",
        answer: "Yes. We build pages around your real services and the Maryland areas you cover.",
      },
      {
        question: "How long does setup take?",
        answer: "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: ["ai-automation-for-hvac-companies", "website-and-ai-automation-maryland", "24-7-ai-receptionist-for-small-business"],
  },
  {
    slug: "websites-for-roofing-companies-maryland",
    keyword: "roofing websites in Maryland",
    metaTitle: "Websites for Maryland Roofing Companies | Spotket Digital",
    metaDescription:
      "Websites for Maryland roofers: storm-repair and replacement pages, MHIC license shown, tap-to-call and 24/7 AI chat that texts you leads. From $500/month.",
    h1: "Websites + AI for Maryland Roofing Companies",
    heroSubheading:
      "After a storm, homeowners search, compare a few roofers and call the one they trust. Make that you.",
    painPoints: [
      "Homeowners can't see your license, insurance or past work",
      "Storm calls spike and some go unanswered",
      "Your site doesn't show which areas you cover",
      "Quote requests arrive with no address or photos, so you call back just to ask",
    ],
    included: [
      "A new website built for phones first, with tap-to-call and a quote request that asks for the details you need",
      "Separate pages for repair, replacement and storm damage, plus the areas you serve",
      "A 24/7 AI chat assistant that answers questions from your information and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week and a monthly report of leads, visitors and search performance",
    ],
    localHeading: "What Maryland homeowners look for before they call a roofer",
    localNotes: [
      "Home improvement contractors in Maryland, roofers included, are licensed by the Maryland Home Improvement Commission (MHIC). Put your MHIC number where people can see it, along with your insurance and how long you've been working, so a homeowner can check you out in a minute.",
      "Summer thunderstorms and winter weather keep repair work coming in across the state, from Bowie to Frederick to the Eastern Shore. A clear storm-damage page and a short quote form that asks for the address and a photo help you sort urgent jobs from routine ones.",
      "Use real photos of your own jobs. We never add stock \"before and after\" shots or reviews you didn't receive.",
    ],
    sampleNiche: "roofing",
    faq: [
      {
        question: "Can the site show photos of our real jobs?",
        answer: "Yes, send us your photos and we'll build galleries for each kind of work you do.",
      },
      {
        question: "Can it answer calls during a storm rush?",
        answer:
          "The Growth plan's chat assistant covers your website. The Pro plan adds an AI receptionist that answers your business phone 24/7 and texts you a summary of each call.",
      },
      {
        question: "Do you write the service pages?",
        answer: "Yes, from the information you give us about your services and areas. You review them before launch.",
      },
    ],
    relatedSlugs: ["custom-website-for-small-business", "website-and-ai-automation-maryland", "24-7-ai-receptionist-for-small-business"],
  },
  {
    slug: "websites-for-plumbers-maryland",
    keyword: "plumber websites in Maryland",
    metaTitle: "Websites for Maryland Plumbers | Spotket Digital",
    metaDescription:
      "Websites for Maryland plumbers: emergency and service pages, tap-to-call on every page, and 24/7 AI chat that texts you every new lead. From $500/month.",
    h1: "Websites + AI for Maryland Plumbers",
    heroSubheading:
      "A burst pipe doesn't wait for business hours. Your website should make calling you the obvious next step.",
    painPoints: [
      "Emergency customers can't find your number fast on a phone",
      "Your site doesn't say whether you do emergencies, drains, water heaters or remodels",
      "You're under a sink when new customers call",
      "After-hours website visitors leave without getting in touch",
    ],
    included: [
      "A new website built for phones first, with tap-to-call on every page",
      "Clear pages for emergency service and each type of job you take",
      "A 24/7 AI chat assistant that answers questions from your information and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week and a monthly report of leads, visitors and search performance",
    ],
    localHeading: "Made for how Maryland plumbing jobs come in",
    localNotes: [
      "Cold snaps bring frozen and burst pipes; older homes in Baltimore and the older suburbs bring drain and water-line work. Spell out what you handle, and whether you take emergency calls, so the right customers call and the wrong ones don't.",
      "Plumbers in Maryland are licensed through the State Board of Plumbing. Showing your license number and the areas you serve, such as Montgomery, Howard or Harford County, builds trust before the first call.",
      "If missing calls is the real problem, Pro adds an AI receptionist that answers your business phone 24/7, books appointments and texts back missed calls.",
    ],
    faq: [
      {
        question: "Can the website take emergency requests at night?",
        answer:
          "The chat assistant answers website visitors at any hour, collects their details and texts you. It doesn't answer phone calls; that's the Pro plan's AI receptionist.",
      },
      {
        question: "Do I need a contract?",
        answer: "There's a 3-month minimum, then it's month to month. Cancel with 30 days' notice.",
      },
      {
        question: "Is there a setup fee?",
        answer: "No. Growth is $500/month and Pro is $1,000/month, with no setup fee on either.",
      },
    ],
    relatedSlugs: ["ai-automation-for-plumbers", "website-and-ai-automation-maryland", "24-7-ai-receptionist-for-small-business"],
  },
  {
    slug: "websites-for-med-spas-maryland",
    keyword: "med spa websites in Maryland",
    metaTitle: "Websites for Maryland Med Spas | Spotket Digital",
    metaDescription:
      "Websites for Maryland med spas: treatment pages, provider credentials, easy booking requests and 24/7 AI chat that texts you every new lead. From $500/month.",
    h1: "Websites + AI for Maryland Med Spas",
    heroSubheading:
      "Clients research treatments late at night. Your site should answer their questions and make it easy to book a consultation.",
    painPoints: [
      "Treatment questions come in after hours and wait until morning",
      "Clients can't tell who performs treatments or what their credentials are",
      "Booking takes too many steps on a phone",
      "Your site looks dated next to the spas clients compare you with",
    ],
    included: [
      "A new website built for phones first, with a page for each treatment you offer",
      "Provider bios and credentials, and a clear way to request a consultation",
      "A 24/7 AI chat assistant that answers questions from the information you approve and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week and a monthly report of leads, visitors and search performance",
    ],
    localHeading: "Careful, credible content for a medical service",
    localNotes: [
      "Med spa clients care about who is doing the treatment. Each treatment page should say what it is, who performs it and their credentials, what a consultation involves, and how to prepare, written in plain language without promises about results.",
      "The chat assistant only answers from the information you give it. It doesn't give medical advice; for anything clinical it collects the person's details so your team can follow up.",
      "Whether you're in Bethesda, Columbia or Annapolis, list your location, hours and parking clearly, since many clients are comparing a few spas nearby.",
    ],
    sampleNiche: "medspa",
    faq: [
      {
        question: "Will the AI give medical advice?",
        answer:
          "No. It answers from the information you approve, like treatments, hours and how consultations work, and passes anything clinical to your team.",
      },
      {
        question: "Can you show before-and-after photos?",
        answer: "Only your own photos that you have permission to use. We never use stock images as results.",
      },
      {
        question: "How long does setup take?",
        answer: "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: ["ai-chatbot-for-salons-and-spas", "website-and-ai-automation-maryland", "custom-website-for-small-business"],
  },
  {
    slug: "websites-for-barbershops-maryland",
    keyword: "barbershop websites in Maryland",
    metaTitle: "Websites for Maryland Barbershops | Spotket Digital",
    metaDescription:
      "Websites for Maryland barbershops: services, prices and hours up front, tap-to-call and 24/7 AI chat that answers clients while you cut. From $500/month.",
    h1: "Websites + AI for Maryland Barbershops",
    heroSubheading:
      "You're mid-cut when the phone rings. Your website can answer the hours, prices and walk-in questions for you.",
    painPoints: [
      "The same questions about prices, hours and walk-ins come in all day",
      "Your Instagram looks great, but Google shows little about your shop",
      "People message late at night and book somewhere else by morning",
      "New clients can't find your barbers, services or parking info",
    ],
    included: [
      "A new website built for phones first, with services, prices and hours up front",
      "Barber profiles and a link to the booking system you already use",
      "A 24/7 AI chat assistant that answers questions from your information and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week and a monthly report of leads, visitors and search performance",
    ],
    localHeading: "What a Maryland barbershop site needs",
    localNotes: [
      "Most people searching for a barber want three things fast: what you charge, when you're open and whether they can walk in. Put them at the top. Then show your barbers, your work and how to book.",
      "Barbers in Maryland are licensed through the State Board of Barbers. Shops in Silver Spring, College Park or Towson often compete within a few blocks, so a site that loads fast and answers questions quickly matters.",
      "If you already book through an app, we link it from the site rather than replacing it.",
    ],
    sampleNiche: "barber",
    faq: [
      {
        question: "Do I have to switch booking apps?",
        answer: "No. We link to the booking system you already use from your website.",
      },
      {
        question: "Can the chat answer price questions?",
        answer: "Yes, from the prices and services you give us. You review its answers, and it can make mistakes, so tell us anything to fix.",
      },
      {
        question: "Is there a setup fee?",
        answer: "No. $500/month, a 3-month minimum, then month to month.",
      },
    ],
    relatedSlugs: ["ai-automation-for-barbershops", "website-and-ai-automation-maryland", "ai-chatbot-for-salons-and-spas"],
  },
  {
    slug: "websites-for-landscaping-companies-maryland",
    keyword: "landscaping websites in Maryland",
    metaTitle: "Websites for Maryland Landscapers | Spotket Digital",
    metaDescription:
      "Websites for Maryland landscaping companies: seasonal service pages, real project photos, quote requests and 24/7 AI chat that texts you leads. From $500/month.",
    h1: "Websites + AI for Maryland Landscaping Companies",
    heroSubheading:
      "Spring cleanups, mowing, fall leaves, hardscaping: make it easy for homeowners to see what you do and ask for a quote.",
    painPoints: [
      "Quote requests come in while your crews are out on jobs",
      "Your site doesn't show your real work or the areas you serve",
      "Seasonal services are buried or missing",
      "Homeowners can't easily send you the details you need for a quote",
    ],
    included: [
      "A new website built for phones first, with tap-to-call and a quote request form",
      "Pages for each service and season, plus galleries of your own projects",
      "A 24/7 AI chat assistant that answers questions from your information and collects contact details",
      "A text to your phone when the assistant captures a new lead",
      "3–4 SEO blog posts a week and a monthly report of leads, visitors and search performance",
    ],
    localHeading: "Built around the Maryland landscaping year",
    localNotes: [
      "Landscaping work in Maryland follows the seasons: spring cleanups and planting, mowing through summer, leaf removal in fall, and in many places snow or hardscaping work over winter. Give each service you actually offer its own section so homeowners searching for it find you.",
      "List the areas you cover, such as Ellicott City, Columbia or Clarksville, and show photos of your own projects. A quote form that asks for the address, the property size and the work needed saves a round of phone tag.",
    ],
    sampleNiche: "landscaping",
    faq: [
      {
        question: "Can homeowners request a quote at night?",
        answer: "Yes. The chat assistant and quote form collect their details any time and you get a text with each new lead.",
      },
      {
        question: "Can you write seasonal blog posts?",
        answer: "Yes. Growth includes 3–4 SEO blog posts a week about your business and service area.",
      },
      {
        question: "How long does setup take?",
        answer: "It depends on the size of your site. We give you a launch date on our first call.",
      },
    ],
    relatedSlugs: ["ai-automation-for-landscaping-companies", "website-and-ai-automation-maryland", "custom-website-for-small-business"],
  },
] as const;

export const PHOTO_ENHANCEMENT = {
  name: "AI Listing Photo Enhancement",
  shortDescription:
    "Better photos for Airbnb, Zillow, and realtor listings, delivered in 24-48 hours.",
  disclaimer:
    "We only enhance lighting, color, and cleanup. We never alter the actual space.",
} as const;

export const PHOTO_ENHANCEMENT_PRICING = [
  {
    name: "5 Photos",
    price: 50,
    description: "Lighting, color, and cleanup enhancement for 5 listing photos.",
  },
  {
    name: "15 Photos",
    price: 120,
    description: "Lighting, color, and cleanup enhancement for 15 listing photos.",
  },
  {
    name: "Photos + Walkthrough Video",
    price: 200,
    description: "15 enhanced photos plus a polished walkthrough video for your listing.",
  },
] as const;

export const PHOTO_ENHANCEMENT_ADD_ON_NOTE =
  "Already on a Spotket monthly plan? Add AI Listing Photo Enhancement any time — just mention it on your next check-in and it's billed alongside your flat rate.";

export const PHOTO_ENHANCEMENT_FAQ = [
  {
    question: "Will the photos still look like my actual listing?",
    answer:
      "Yes. We only enhance lighting, color, and cleanup — we never alter the actual space.",
  },
  {
    question: "How fast will I get my photos back?",
    answer: "Within 24-48 hours of us receiving your originals.",
  },
  {
    question: "Can this be added to my monthly plan?",
    answer:
      "Yes — it's available as a one-time service or as an add-on to any Spotket monthly plan.",
  },
] as const;

/**
 * Before/after sample gallery for the photo enhancement page. Keep this
 * false until real client samples replace the placeholder slots — flip it
 * to true (and swap in real images) to publish the section.
 */
export const PHOTO_GALLERY_PUBLISHED = false;

export const PHOTO_GALLERY_PLACEHOLDERS = [
  { id: "sample-1", label: "Living Room" },
  { id: "sample-2", label: "Kitchen" },
  { id: "sample-3", label: "Exterior" },
] as const;

export type LandingPageSlug = (typeof LANDING_PAGES)[number]["slug"];

/**
 * Landing pages kept online but hidden (owner request 2026-12-03): noindex, out of the sitemap,
 * footer, homepage, related-guide and blog links. Don't delete them; remove a slug here to restore it.
 */
export const HIDDEN_LANDING_SLUGS: readonly string[] = ["ai-chatbot-for-limo-companies"];
export const isHiddenLandingSlug = (slug: string) => HIDDEN_LANDING_SLUGS.includes(slug);
/** LANDING_PAGES minus the hidden ones: use this for every list of links and the sitemap. */
export const PUBLIC_LANDING_PAGES = LANDING_PAGES.filter((page) => !isHiddenLandingSlug(page.slug));

/** A handful of landing pages linked from the footer on every page for crawl depth. */
export const FOOTER_GUIDE_LINKS = [
  "ai-receptionist-for-small-business",
  "booking-automation-for-small-business",
  "get-more-google-reviews-automatically",
  "custom-website-for-small-business",
  "website-and-ai-automation-maryland",
] as const;

/**
 * Cal.com booking link for the free 10-minute call ("username/event-slug", e.g. "spotket/10min").
 * Set NEXT_PUBLIC_CAL_LINK in Vercel; until it's set, no calendar or "book" section renders.
 */
export const CAL_LINK = (process.env.NEXT_PUBLIC_CAL_LINK ?? "").trim().replace(/^https?:\/\/(app\.)?cal\.com\//, "").replace(/\/$/, "");

/**
 * "Our work" gallery: sample sites built for FICTIONAL demo businesses (555 phone numbers, no reviews
 * or ratings). Static snapshots live in public/samples/<niche>/ and carry a "Sample site · demo business"
 * banner; they're noindex. Always label them as samples wherever they're shown.
 */
export const SAMPLE_SITES = [
  { niche: "hvac", business: "Comfort Peak Heating & Air", category: "HVAC contractor", city: "Laurel, MD" },
  { niche: "roofing", business: "Ridgeline Roofing Co.", category: "Roofing contractor", city: "Bowie, MD" },
  { niche: "medspa", business: "Willow & Glow Med Spa", category: "Med spa", city: "Bethesda, MD" },
  { niche: "barber", business: "Crown & Fade Barbershop", category: "Barbershop", city: "Silver Spring, MD" },
  { niche: "landscaping", business: "Greenfield Lawn & Landscape", category: "Landscaper", city: "Ellicott City, MD" },
  { niche: "cleaning", business: "Brightway Home Cleaning", category: "House cleaning", city: "Columbia, MD" },
] as const;

/** Homepage demo video: a sample landscaping site vs. an outdated one (fictional business, labeled in the video). */
export const DEMO_VIDEO = {
  src: "/video/demo-website-a-vs-b.mp4",
  poster: "/video/demo-website-a-vs-b-poster.jpg",
  label:
    "Demo video: the same fictional landscaping business with two websites. The old one fails on phones; the new one loads fast, takes bookings, answers questions at night and has a tap-to-call button.",
} as const;
