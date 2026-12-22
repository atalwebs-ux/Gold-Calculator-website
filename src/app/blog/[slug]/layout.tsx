import type { Metadata } from "next";
import { DEFAULT_BLOG_POSTS, type BlogPost } from "@/data/siteData";
import { getPool } from "@/lib/db";

async function loadPostBySlug(slug: string): Promise<BlogPost | undefined> {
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

  return posts.find((p) => p.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await loadPostBySlug(slug);
  const robotsStr = (post as (BlogPost & { robots?: string }) | undefined)?.robots?.toLowerCase() || "";
  const shouldIndex = !robotsStr.includes("noindex");
  const shouldFollow = !robotsStr.includes("nofollow");

  return {
    title: post ? `${post.seoTitle || post.title} | Scrap Gold Calculator` : "Gold Guide | Scrap Gold Calculator",
    description:
      post?.seoDescription ||
      post?.excerpt ||
      "Read expert scrap gold valuation, purity, and selling guides.",
    robots: {
      index: shouldIndex,
      follow: shouldFollow,
      googleBot: {
        index: shouldIndex,
        follow: shouldFollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    alternates: {
      canonical: `/blog/${slug}`,
    },
  };
}

export default async function BlogSlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = (await loadPostBySlug(slug)) as
    | (BlogPost & {
        customSchemaJson?: string;
        customSchemas?: { id: string; label: string; json: string }[];
      })
    | undefined;

  const validSchemas: string[] = [];
  const tryPush = (raw?: string) => {
    if (!raw || !raw.trim()) return;
    try {
      validSchemas.push(JSON.stringify(JSON.parse(raw)));
    } catch {
      // ignore invalid JSON
    }
  };

  if (Array.isArray(post?.customSchemas) && post.customSchemas.length > 0) {
    for (const s of post.customSchemas) {
      tryPush(s.json);
    }
  } else {
    tryPush(post?.customSchemaJson);
  }

  return (
    <>
      {validSchemas.map((json, idx) => (
        <script
          key={`blog-schema-${slug}-${idx}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: json }}
        />
      ))}
      {children}
    </>
  );
}
