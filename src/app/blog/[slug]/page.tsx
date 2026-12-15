"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { DEFAULT_BLOG_POSTS, type BlogPost } from "@/data/siteData";

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gw_blog_posts");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPosts(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const post = posts.find((p) => p.slug === params?.slug) || DEFAULT_BLOG_POSTS[0];

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Blog", href: "/blog" },
                { label: post.category },
              ]}
            />
            <span className="section-kicker light">{post.category.toUpperCase()}</span>
            <h1>{post.title}</h1>
            <p className="subpage-lead">
              {post.date} · {post.readTime} · By {post.author}
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <div className="container">
            <article className="subpage-card article-body">
              <p className="article-excerpt">{post.excerpt}</p>
              {post.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <div className="article-actions">
                <Link href="/blog" className="text-link">
                  ← Back to all guides
                </Link>
                <Link href="/#calculator" className="button button-dark">
                  Calculate Your Gold
                </Link>
              </div>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
