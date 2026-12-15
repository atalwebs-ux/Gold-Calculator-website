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
      // fallback to defaults
    }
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
      <div className="blog-controls">
        <div className="blog-filters" role="tablist" aria-label="Blog topics">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={category === cat ? "filter-pill active" : "filter-pill"}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="blog-search"
          placeholder="Search guides..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search blog articles"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="subpage-card mt-6">
          <p>No guides matched your search. Try another keyword or reset filters.</p>
        </div>
      ) : (
        <div className="blog-grid">
          {filtered.map((post) => (
            <article className="blog-card" key={post.id}>
              <div className="blog-card-meta">
                <span className="blog-cat">{post.category}</span>
                <span>{post.readTime}</span>
              </div>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
              <div className="blog-card-footer">
                <small>
                  {post.date} · {post.author}
                </small>
                <Link href={`/blog/${post.slug}`} className="text-link">
                  Read Full Guide →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
