import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Consistent per-page metadata: unique title/description, canonical URL,
 * and matching Open Graph / Twitter tags. `path` is the route (e.g. "/pricing").
 */
export function pageMetadata(
  path: string,
  title: string | Metadata["title"],
  description: string,
): Metadata {
  const url = `${SITE_URL}${path}`;
  const plain = typeof title === "string" ? title : title && typeof title === "object" && "absolute" in title ? String(title.absolute) : String(title ?? "");
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: plain,
      description,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: plain,
      description,
    },
  };
}

const SUFFIX = ` | ${SITE_NAME}`;

/**
 * Search-result title for long, generated titles (blog posts, agent landing pages): the visible
 * headline is untouched; only <title> is fitted to ~65 characters. Short titles keep the
 * " | Spotket Digital" suffix; longer ones drop it, then cut at a natural break ("?", ":", "(", " — ").
 */
export function fitTitle(title: string): Metadata["title"] {
  const t = title.trim();
  if ((t + SUFFIX).length <= 65) return t;
  if (t.length <= 65) return { absolute: t };
  for (const re of [/^(.{25,64}?\?)\s/, /^(.{25,64}?):\s/, /^(.{25,64}?)\s\(/, /^(.{25,64}?)\s[—–-]\s/]) {
    const m = t.match(re);
    if (m) return { absolute: m[1].trim() };
  }
  return { absolute: t.slice(0, 62).replace(/\s+\S*$/, "") + "…" };
}

/**
 * Meta description fitted to 120–160 characters without touching visible copy: long text is cut
 * at the last full sentence (or word) that fits; text under 120 is topped up from `more`.
 */
export function fitDescription(text: string, more = ""): string {
  const clean = (s: string) => s.replace(/^\s*#{1,6}\s.*$/gm, " ").replace(/[#*_`>\[\]]|\(https?:[^)]*\)/g, "").replace(/\s+/g, " ").trim();
  // curly quotes: straight ones are sent as &quot; and bloat the tag
  let d = clean(text).replace(/"([^"]*)"/g, "“$1”").replace(/"/g, "”");
  if (d.length < 120 && more) {
    const extra = clean(more).replace(/"([^"]*)"/g, "“$1”").replace(/"/g, "”");
    d = d && !extra.toLowerCase().startsWith(d.toLowerCase()) ? `${d.replace(/[.!?]?$/, ".")} ${extra}` : extra || d;
  }
  if (d.length <= 160) return d;
  const sentences = d.slice(0, 160).match(/^.*[.!?](?=\s|$)/)?.[0];
  if (sentences && sentences.length >= 110) return sentences;
  return d.slice(0, 157).replace(/[\s,;:]+\S*$/, "") + "…";
}

/** FAQPage JSON-LD for a page's FAQ section — pass straight to a <script> tag. */
export function faqSchema(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** BreadcrumbList JSON-LD — pass [{name, path}] from home down to the current page. */
export function breadcrumbSchema(items: readonly { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
