import type { Metadata } from "next";
import { DEFAULT_BLOG_POSTS, type BlogPost } from "@/data/siteData";
import { getPool } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let posts: BlogPost[] = DEFAULT_BLOG_POSTS;

  try {
    const pool = getPool();
    if (pool) {
      const [rows] = await pool.query("SELECT v FROM gw_kv WHERE k = 'blog_posts' LIMIT 1");
      const first = Array.isArray(rows) ? (rows[0] as { v?: string } | undefined) : undefined;
      if (first?.v) {
        const parsed = JSON.parse(first.v);
        if (Array.isArray(parsed) && parsed.length > 0) {
          posts = parsed;
        }
      }
    }
  } catch {
    // Fallback to DEFAULT_BLOG_POSTS
  }

  const post = posts.find((p) => p.slug === slug);

  return {
    title: post ? `${post.seoTitle || post.title} | Scrap Gold Calculator` : "Gold Guide | Scrap Gold Calculator",
    description:
      post?.seoDescription ||
      post?.excerpt ||
      "Read expert scrap gold valuation, purity, and selling guides.",
    alternates: {
      canonical: `/blog/${slug}`,
    },
  };
}

export default function BlogSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
