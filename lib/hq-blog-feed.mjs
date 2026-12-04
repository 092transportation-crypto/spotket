/**
 * HQ blog feed → Spotket blog post conversion, shared by the build-time snapshot script
 * (scripts/fetch-hq-blog-posts.mjs) and the request-time merge in lib/supabase.ts.
 * Plain ESM with no imports so both Node and Next can load it.
 *
 * The feed (https://hq-indol-sigma.vercel.app/api/blog/feed/spotket, or HQ_BLOG_FEED_URL + "/spotket")
 * returns only PUBLISHED posts as plain text. Each post becomes a post in the same shape as
 * lib/static-blog-posts.ts, with the body written in the markdown subset lib/markdown.ts renders.
 */

export const HQ_BLOG_SITE_KEY = "spotket";
export const HQ_BLOG_DEFAULT_FEED_BASE = "https://hq-indol-sigma.vercel.app/api/blog/feed";
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Feed URL for this site; HQ_BLOG_FEED_URL overrides the base (local testing). */
export function hqBlogFeedUrl(base) {
  const root = String(base || HQ_BLOG_DEFAULT_FEED_BASE).replace(/\/+$/, "");
  return `${root}/${HQ_BLOG_SITE_KEY}`;
}

const str = (v) => (typeof v === "string" ? v : "");
const arr = (v) => (Array.isArray(v) ? v : []);

/** One line of plain text that lib/markdown.ts can't misread as a heading, list item or link. */
function plain(value) {
  return str(value)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:#{1,6}\s+|[-*]\s+)+/, "")
    .replace(/\]\(/g, "] (");
}

function texts(values) {
  return arr(values).map(plain).filter(Boolean);
}

function block(paragraphs, list) {
  const out = [];
  for (const p of texts(paragraphs)) out.push(p, "");
  const items = texts(list);
  if (items.length) {
    for (const item of items) out.push(`- ${item}`);
    out.push("");
  }
  return out;
}

/** Site-relative path HQ checked against the sitemap; anything else is dropped. */
function relativePath(value) {
  const p = str(value).trim();
  if (!p.startsWith("/") || p.startsWith("//") || /[\s()[\]<>"]/.test(p)) return "";
  return p;
}

/** Converts a feed post to the markdown subset in lib/markdown.ts. */
export function hqPostToMarkdown(post) {
  const lines = [...block(post.intro, [])];
  for (const section of arr(post.sections)) {
    const heading = plain(section && section.heading);
    if (heading) lines.push(`## ${heading}`, "");
    lines.push(...block(section && section.paragraphs, section && section.list));
    for (const sub of arr(section && section.subsections)) {
      const subHeading = plain(sub && sub.heading);
      if (subHeading) lines.push(`### ${subHeading}`, "");
      lines.push(...block(sub && sub.paragraphs, sub && sub.list));
    }
  }
  const faqs = arr(post.faqs).filter((f) => f && plain(f.q) && plain(f.a));
  if (faqs.length) {
    lines.push("## Frequently asked questions", "");
    for (const faq of faqs) lines.push(`### ${plain(faq.q)}`, "", plain(faq.a), "");
  }
  const links = arr(post.relatedLinks)
    .map((l) => ({ label: plain(l && l.label).replace(/[[\]]/g, ""), to: relativePath(l && l.to) }))
    .filter((l) => l.label && l.to);
  if (links.length) {
    lines.push("## Related links", "");
    for (const l of links) lines.push(`- [${l.label}](${l.to})`);
    lines.push("");
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function isoDate(post) {
  const published = str(post.publishedAt);
  if (published && !Number.isNaN(Date.parse(published))) return new Date(published).toISOString();
  const date = str(post.date);
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return `${date}T12:00:00.000Z`;
  return "";
}

/**
 * Validated, converted posts from a feed response, newest first. Posts missing slug/title/sections,
 * with a bad slug, a duplicate slug or a slug in `skipSlugs` are dropped (reported via `onSkip`).
 * Throws if the response isn't a feed object with a posts array.
 *
 * @param {unknown} feed
 * @param {{ skipSlugs?: Iterable<string>, onSkip?: (slug: string, reason: string) => void }} [options]
 * @returns {Array<{ slug: string, title: string, excerpt: string, content: string, topic: string,
 *   published_at: string, meta_title: string, meta_description: string, lastmod: string, source: "hq" }>}
 */
export function hqFeedToPosts(feed, options = {}) {
  if (!feed || typeof feed !== "object" || !Array.isArray(feed.posts)) {
    throw new Error("HQ blog feed: response has no posts array");
  }
  const skip = new Set(options.skipSlugs || []);
  const onSkip = options.onSkip || (() => {});
  const seen = new Set();
  const posts = [];
  for (const raw of feed.posts) {
    if (!raw || typeof raw !== "object") continue;
    const slug = str(raw.slug).trim();
    const title = plain(raw.title);
    if (!slug || !title || !Array.isArray(raw.sections) || raw.sections.length === 0) {
      onSkip(slug || "(no slug)", "missing slug, title or sections");
      continue;
    }
    if (!SLUG_RE.test(slug)) {
      onSkip(slug, "invalid slug");
      continue;
    }
    if (skip.has(slug) || seen.has(slug)) {
      onSkip(slug, "slug collides with an existing post");
      continue;
    }
    const published_at = isoDate(raw);
    if (!published_at) {
      onSkip(slug, "missing date");
      continue;
    }
    const content = hqPostToMarkdown(raw);
    if (!content) {
      onSkip(slug, "empty body");
      continue;
    }
    seen.add(slug);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(str(raw.date)) ? str(raw.date) : published_at.slice(0, 10);
    posts.push({
      slug,
      title,
      excerpt: plain(raw.excerpt) || plain(raw.metaDescription),
      content,
      topic: plain(arr(raw.keywords)[0]) || plain(raw.category) || title,
      published_at,
      meta_title: plain(raw.metaTitle),
      meta_description: plain(raw.metaDescription),
      lastmod: date,
      source: "hq",
    });
  }
  posts.sort((a, b) => b.published_at.localeCompare(a.published_at));
  return posts;
}
