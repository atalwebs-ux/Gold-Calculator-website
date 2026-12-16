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
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Blog", href: "/blog" },
                { label: post.category },
              ]}
            />
            <span className="sc-pill">{post.category.toUpperCase()}</span>
            <h1>{post.title}</h1>
            <p className="sc-hero-lead">
              {post.date} · {post.readTime} · By {post.author}
            </p>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <article className="sc-outer-card article-body">
              <img
                src={post.image || "/images/gold-bars-hero.jpg"}
                alt={post.imageAlt || post.title}
                className="sc-article-hero-img"
              />
              <p className="article-excerpt">{post.excerpt}</p>
              {post.content.map((para, i) => (
                <p key={i} style={{ marginTop: "14px", color: "#475569", lineHeight: 1.75 }}>
                  {para}
                </p>
              ))}
              <div className="article-actions">
                <Link href="/blog" className="sc-read-btn">
                  ← Back to all guides
                </Link>
                <Link href="/#calculator" className="sc-btn-primary">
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
