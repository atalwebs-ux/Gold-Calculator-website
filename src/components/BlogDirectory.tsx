"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_BLOG_POSTS, type BlogPost } from "@/data/siteData";

const CATEGORIES = ["All", "Purity Basics", "Selling Strategy", "Market Literacy", "Jewelry Care"];

export default function BlogDirectory() {
  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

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

    fetch("/api/site-data", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.dbConnected && Array.isArray(d.posts) && d.posts.length > 0) {
          setPosts(d.posts);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      const matchesCat = category === "All" || post.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, category, query]);

  return (
    <>
      <section className="sc-blog-hero">
        <div className="container">
          <span className="sc-pill">GOLD GUIDES &amp; RESOURCES</span>
          <h1>Smarter Gold Selling Guides</h1>
          <p>
            Practical guides on gold hallmarks, unit conversions, and maximizing scrap gold
            payouts.
          </p>
          <div className="sc-blog-search-bar">
            <span className="sc-search-bubble" aria-hidden="true">
              🔍
            </span>
            <input
              type="search"
              placeholder="Search gold guides, hallmarks, or selling tips..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search blog articles"
            />
            <span className="sc-guide-count">{posts.length} guides</span>
          </div>
        </div>
      </section>

      <section className="sc-band-1">
        <div className="container">
          <div className="sc-cat-pills" role="tablist" aria-label="Blog topics">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={category === cat ? "sc-cat-pill active" : "sc-cat-pill"}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="sc-outer-card">
              <p>No guides matched your search. Try another keyword or reset filters.</p>
            </div>
          ) : (
            <div className="sc-post-grid">
              {filtered.map((post) => (
                <article className="sc-post-card" key={post.id}>
                  <Link href={`/blog/${post.slug}`} className="sc-post-thumb-wrap">
                    <img
                      src={post.image || "/images/gold-bars-hero.jpg"}
                      alt={post.imageAlt || post.title}
                      className="sc-post-thumb"
                      loading="lazy"
                    />
                  </Link>
                  <div className="blog-card-meta">
                    <span className="sc-post-cat">{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                  <div className="sc-post-footer">
                    <small style={{ color: "#6c8696" }}>
                      {post.date} · {post.author}
                    </small>
                    <Link href={`/blog/${post.slug}`} className="sc-read-btn">
                      Read Full Guide →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
