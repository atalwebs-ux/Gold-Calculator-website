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

    fetch("/api/site-data", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.dbConnected && Array.isArray(d.posts) && d.posts.length > 0) {
          setPosts(d.posts);
        }
      })
      .catch(() => {});
  }, []);

  const currentIndex = Math.max(
    0,
    posts.findIndex((p) => p.slug === params?.slug),
  );
  const post = posts[currentIndex] || DEFAULT_BLOG_POSTS[0];
  const prevPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const nextPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;

  const initials = post.author
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sections = [
    {
      id: "introduction",
      num: "1",
      title: "Introduction",
      body: post.content[0] || post.excerpt,
    },
    {
      id: "key-valuation-details",
      num: "2",
      title: "Key Gold Valuation Details",
      body:
        post.content[1] ||
        "Always check the hallmark stamp (10K, 14K, 18K, 22K, or 24K) and weigh items in grams, pennyweight (DWT), or troy ounces before requesting buyer quotes.",
    },
    {
      id: "practical-strategy",
      num: "3",
      title: "Practical Selling Strategy",
      body:
        post.content[2] ||
        "Comparing at least three quotes against today's live XAU/USD melt value helps you avoid blended-karat pricing and secure a fair payout percentage.",
    },
    {
      id: "frequently-asked-questions",
      num: "4",
      title: "Frequently Asked Questions",
      body: "Below are quick answers to common questions readers ask alongside this guide.",
    },
  ];

  const tags = [
    "Scrap Gold",
    post.category,
    "Gold Melt Value",
    "10K 14K 18K 22K 24K",
    "Gold Purity",
    "Buyer Payout",
    "XAU/USD Spot",
  ];

  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-article-header-wrap">
          <div className="container">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Blog", href: "/blog" },
                { label: post.category },
              ]}
            />

            <header className="sc-article-header">
              <div className="sc-article-meta-bar">
                <span className="sc-pill">{post.category.toUpperCase()}</span>
                <span>·</span>
                <span>{post.readTime}</span>
                <span>·</span>
                <span>Published {post.date}</span>
                <span>·</span>
                <strong>Updated {post.date}</strong>
              </div>

              <h1>{post.title}</h1>
              <p className="sc-article-subtitle">{post.excerpt}</p>

              <div className="sc-byline">
                <span className="sc-byline-avatar">{initials}</span>
                <div>
                  <strong>{post.author}</strong>
                  <small>Gold Valuation &amp; Market Analysts</small>
                </div>
              </div>
            </header>

            <figure className="sc-article-hero">
              <img
                src={post.image || "/images/gold-bars-hero.jpg"}
                alt={post.imageAlt || post.title}
                className="sc-article-hero-img"
              />
              <figcaption>
                {post.imageAlt ||
                  "Understanding gold hallmarks, purity math, and live melt value helps you sell with confidence."}
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container sc-article-layout">
            {/* Sticky Left Table of Contents */}
            <aside className="sc-toc-box" aria-label="Table of Contents">
              <div className="sc-toc-title">
                <span>📖</span> TABLE OF CONTENTS
              </div>
              <ol className="sc-toc-list">
                {sections.map((sec) => (
                  <li key={sec.id}>
                    <a href={`#${sec.id}`}>
                      <span>{sec.num}.</span> {sec.title}
                    </a>
                  </li>
                ))}
              </ol>
              <Link href="/blog" className="sc-toc-all">
                ← All blog articles
              </Link>
            </aside>

            {/* Main Prose Column */}
            <article className="sc-article-prose">
              {post.htmlContent && post.htmlContent.trim() ? (
                <div
                  className="sc-rich-html"
                  dangerouslySetInnerHTML={{ __html: post.htmlContent }}
                />
              ) : (
                sections.map((sec) => (
                  <section key={sec.id} id={sec.id} className="sc-article-section">
                    <h2>
                      <span className="sc-sec-badge">{sec.num}</span> {sec.title}
                    </h2>
                    <p>{sec.body}</p>
                    {sec.id === "key-valuation-details" && (
                      <ul className="sc-prose-list">
                        <li>
                          Verify karat stamp: 10K (417), 14K (585), 18K (750), 22K (916), 24K (999).
                        </li>
                        <li>Weigh gold separately by karat in grams, DWT, or troy ounces.</li>
                        <li>Benchmark buyer quotes against 75%–90% of live melt value.</li>
                      </ul>
                    )}
                    {sec.id === "frequently-asked-questions" && (
                      <div className="sc-article-faq">
                        <div className="sc-article-faq-item">
                          <h3>
                            <span className="sc-sub-badge">4.1</span> How do I verify my gold&apos;s
                            exact melt value?
                          </h3>
                          <p>
                            Enter your item weight and karat into our{" "}
                            <Link href="/#calculator" className="sc-inline-link">
                              Scrap Gold Calculator
                            </Link>{" "}
                            to compute live melt value from the XAU/USD spot price.
                          </p>
                        </div>
                        <div className="sc-article-faq-item">
                          <h3>
                            <span className="sc-sub-badge">4.2</span> Why is a buyer&apos;s cash
                            offer below 100% melt value?
                          </h3>
                          <p>
                            Refiners and jewelers deduct assay testing, refining costs, and dealer
                            margin. Comparing 3+ offers helps you secure 80%–90%.
                          </p>
                        </div>
                      </div>
                    )}
                  </section>
                ))
              )}

              {/* Important Notice Box */}
              <div className="sc-article-note">
                <span className="sc-note-icon" aria-hidden="true">
                  i
                </span>
                <p>
                  <strong>Important Notice:</strong> Scrap Gold Calculator calculations are
                  informational benchmarks based on live XAU/USD spot prices. Final buyer offers
                  depend on professional purity testing, scale verification, and dealer terms.
                </p>
              </div>

              {/* Tags Bar */}
              <div className="sc-article-tags">
                {tags.map((tag) => (
                  <span key={tag} className="sc-tag-chip">
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Author Bio Card */}
              <div className="sc-author-card">
                <span className="sc-byline-avatar lg">{initials}</span>
                <div>
                  <strong>About {post.author}</strong>
                  <small>Gold Valuation &amp; Market Analysts</small>
                  <p>
                    Independent researchers helping US gold sellers decode karat hallmarks, live
                    troy-ounce pricing, and buyer payout spreads with transparent math.
                  </p>
                </div>
              </div>

              {/* Previous / Next Guide */}
              <div className="sc-article-nav-grid">
                {prevPost ? (
                  <Link href={`/blog/${prevPost.slug}`} className="sc-article-nav-card">
                    <small>← PREVIOUS GUIDE</small>
                    <strong>{prevPost.title}</strong>
                  </Link>
                ) : (
                  <div />
                )}
                {nextPost && (
                  <Link href={`/blog/${nextPost.slug}`} className="sc-article-nav-card next">
                    <small>NEXT GUIDE →</small>
                    <strong>{nextPost.title}</strong>
                  </Link>
                )}
              </div>
            </article>
          </div>
        </section>

        {/* Full-width Bottom CTA Banner */}
        <section className="sc-band-cta">
          <div className="container">
            <div className="sc-dark-cta">
              <div>
                <h2>{post.ctaTitle?.trim() || "Curious what your gold is worth today?"}</h2>
                <p>
                  {post.ctaDescription?.trim() ||
                    "Run our live scrap gold calculator in seconds with exact karat purity and buyer offer comparison."}
                </p>
              </div>
              {(() => {
                const ctaHref = post.ctaButtonLink?.trim() || "/#calculator";
                const ctaLabel = post.ctaButtonText?.trim() || "Try the Calculator →";
                const isExternal = /^https?:\/\//i.test(ctaHref);
                return isExternal ? (
                  <a
                    href={ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sc-btn-white"
                  >
                    {ctaLabel}
                  </a>
                ) : (
                  <Link href={ctaHref} className="sc-btn-white">
                    {ctaLabel}
                  </Link>
                );
              })()}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
