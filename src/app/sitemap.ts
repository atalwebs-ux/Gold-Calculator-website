import type { MetadataRoute } from "next";
import { DEFAULT_BLOG_POSTS, type BlogPost } from "@/data/siteData";
import { getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://scrapgoldcalculatorusa.com";
  const staticRoutes = [
    "/",
    "/about",
    "/how-it-works",
    "/blog",
    "/faq",
    "/contact-us",
    "/privacy-policy",
    "/terms-conditions",
    "/disclaimer",
    "/cookie-policy",
  ];

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));

  let blogPosts: BlogPost[] = DEFAULT_BLOG_POSTS;
  try {
    const pool = getPool();
    if (pool) {
      const [rows] = await pool.query("SELECT v FROM gw_kv WHERE k = 'blog_posts' LIMIT 1");
      const first = Array.isArray(rows) ? (rows[0] as { v?: string } | undefined) : undefined;
      if (first?.v) {
        const parsed = JSON.parse(first.v);
        if (Array.isArray(parsed) && parsed.length > 0) {
          blogPosts = parsed;
        }
      }
    }
  } catch {
    // Fallback to DEFAULT_BLOG_POSTS
  }

  const posts: MetadataRoute.Sitemap = blogPosts
    .filter((post) => post?.slug)
    .map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...pages, ...posts];
}
