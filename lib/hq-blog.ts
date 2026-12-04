/**
 * Posts HQ has published for Spotket, merged into listBlogPosts()/getBlogPost() in lib/supabase.ts.
 *
 * At request time the feed is fetched through Next's data cache (revalidated every 10 minutes), so
 * a newly published post shows up without a redeploy. If that fetch fails, the build-time snapshot
 * in lib/hq-blog-posts.generated.ts (written by scripts/fetch-hq-blog-posts.mjs) is used instead,
 * so a failed fetch never makes a published post disappear.
 */
import { HQ_BLOG_POSTS, type HqBlogPost } from "@/lib/hq-blog-posts.generated";
import { hqBlogFeedUrl, hqFeedToPosts } from "@/lib/hq-blog-feed.mjs";

export type { HqBlogPost };

const REVALIDATE_SECONDS = 600;

export async function loadHqBlogPosts(): Promise<HqBlogPost[]> {
  try {
    const res = await fetch(hqBlogFeedUrl(process.env.HQ_BLOG_FEED_URL), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: REVALIDATE_SECONDS, tags: ["hq-blog-feed"] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return hqFeedToPosts(await res.json()) as HqBlogPost[];
  } catch (error) {
    console.error(
      "HQ blog feed fetch failed, using the build-time snapshot:",
      error instanceof Error ? error.message : error,
    );
    return HQ_BLOG_POSTS;
  }
}
