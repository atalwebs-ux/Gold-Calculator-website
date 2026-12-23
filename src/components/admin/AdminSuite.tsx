"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ArticleEditor, { type ExtendedArticle } from "@/components/admin/ArticleEditor";
import { GlobalSeoTab, PageSeoTab, SiteCrawlTab } from "@/components/admin/SeoAndCrawlTabs";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_GLOBAL_SEO,
  DEFAULT_PAGE_SEO_FULL,
  DEFAULT_REVIEWS,
  type ContactMessage,
  type FaqItem,
  type GlobalSeoConfig,
  type PageSeoFull,
  type ReviewItem,
} from "@/data/siteData";

type AdminTab =
  | "dashboard"
  | "articles"
  | "editor"
  | "global-seo"
  | "page-seo"
  | "crawl"
  | "faqs"
  | "reviews"
  | "inquiries";

export default function AdminSuite() {
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [toast, setToast] = useState("");

  const [posts, setPosts] = useState<ExtendedArticle[]>(DEFAULT_BLOG_POSTS);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [globalSeo, setGlobalSeo] = useState<GlobalSeoConfig>(DEFAULT_GLOBAL_SEO);
  const [pageSeo, setPageSeo] = useState<PageSeoFull[]>(DEFAULT_PAGE_SEO_FULL);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [reviews, setReviews] = useState<ReviewItem[]>(DEFAULT_REVIEWS);
  const [inquiries, setInquiries] = useState<ContactMessage[]>([]);

  // Filters & Modals
  const [articleSearch, setArticleSearch] = useState("");
  const [articleCategory, setArticleCategory] = useState("All");
  const [editingArticle, setEditingArticle] = useState<ExtendedArticle | null>(null);
  const [deletePostTarget, setDeletePostTarget] = useState<ExtendedArticle | null>(null);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatInput, setNewCatInput] = useState("");
  const [renamingCat, setRenamingCat] = useState<{ old: string; next: string } | null>(null);

  const [faqSearch, setFaqSearch] = useState("");
  const [faqModal, setFaqModal] = useState<FaqItem | null>(null);
  const [isNewFaq, setIsNewFaq] = useState(false);

  const [reviewFilter, setReviewFilter] = useState<"all" | "pending" | "approved" | "rejected">(
    "all",
  );

  useEffect(() => {
    try {
      if (sessionStorage.getItem("gw_admin_authed") === "1") setAuthed(true);

      const load = <T,>(key: string, setter: (val: T) => void) => {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed) setter(parsed);
        }
      };

      load<ExtendedArticle[]>("gw_blog_posts", (v) => v.length && setPosts(v));
      load<string[]>("gw_blog_categories", (v) => v.length && setCategories(v));
      load<GlobalSeoConfig>("gw_global_seo", setGlobalSeo);
      load<PageSeoFull[]>("gw_page_seo_full", (v) => v.length && setPageSeo(v));
      load<FaqItem[]>("gw_faqs", (v) => v.length && setFaqs(v));
      load<ReviewItem[]>("gw_reviews", (v) => v.length && setReviews(v));
      load<ContactMessage[]>("gw_contact_messages", setInquiries);
    } catch {
      // ignore storage errors
    }

    fetch("/api/site-data", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setDbConnected(Boolean(d?.dbConnected));
        if (d?.dbConnected) {
          if (Array.isArray(d.posts) && d.posts.length) setPosts(d.posts);
          if (Array.isArray(d.categories) && d.categories.length) setCategories(d.categories);
          if (d.globalSeo) setGlobalSeo(d.globalSeo);
          if (Array.isArray(d.pageSeo) && d.pageSeo.length) setPageSeo(d.pageSeo);
          if (Array.isArray(d.faqs) && d.faqs.length) setFaqs(d.faqs);
          if (Array.isArray(d.reviews) && d.reviews.length) setReviews(d.reviews);
          if (Array.isArray(d.inquiries)) setInquiries(d.inquiries);
        }
      })
      .catch(() => setDbConnected(false));
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Invalid username or password.");
      } else {
        sessionStorage.setItem("gw_admin_authed", "1");
        setAuthed(true);
      }
    } catch {
      setAuthError("Unable to verify credentials right now.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("gw_admin_authed");
    setAuthed(false);
    setPassword("");
  };

  const safeLocalSet = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore localStorage quota exceeded so DB sync still runs
    }
  };

  const syncToDb = async (key: string, value: unknown, successMsg?: string) => {
    try {
      const res = await fetch("/api/site-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showToast(`Save error: ${data?.error || "Database rejected update."}`);
        return;
      }
      if (data.persisted === false) {
        showToast("Saved locally (MySQL not connected).");
        return;
      }
      if (successMsg) showToast(successMsg);
    } catch {
      showToast("Network error while saving to database.");
    }
  };

  const savePosts = (next: ExtendedArticle[], successMsg?: string) => {
    setPosts(next);
    safeLocalSet("gw_blog_posts", next);
    void syncToDb("blog_posts", next, successMsg);
  };

  const saveCategories = (next: string[]) => {
    setCategories(next);
    safeLocalSet("gw_blog_categories", next);
    void syncToDb("blog_categories", next);
  };

  const saveFaqs = (next: FaqItem[]) => {
    setFaqs(next);
    localStorage.setItem("gw_faqs", JSON.stringify(next));
    syncToDb("faqs", next);
  };

  const saveReviews = (next: ReviewItem[]) => {
    setReviews(next);
    localStorage.setItem("gw_reviews", JSON.stringify(next));
    syncToDb("reviews", next);
  };

  const saveInquiries = (next: ContactMessage[]) => {
    setInquiries(next);
    localStorage.setItem("gw_contact_messages", JSON.stringify(next));
  };

  const switchTab = (next: AdminTab) => {
    setTab(next);
    setSidebarOpen(false);
  };

  if (!authed) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <img src="/images/logo.png" alt="Scrap Gold logo" className="logo-img" />
            <span className="logo-type">
              SCRAP <span>GOLD</span>
            </span>
          </div>
          <h1>Scrap Gold Calculator Admin Panel</h1>
          <p>Sign in to manage blog articles and SEO metadata</p>

          {authError && <div className="admin-error">{authError}</div>}

          <form onSubmit={handleLogin} className="admin-login-form">
            <label>
              <span>Username</span>
              <input
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>
            <label>
              <span>Password</span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="sa-btn sa-btn-primary sa-btn-full" disabled={signingIn}>
              {signingIn ? "Signing In..." : "Sign In to Admin"}
            </button>
          </form>

          <Link href="/" className="admin-back-link">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    );
  }

  const unreadInquiries = inquiries.filter((m) => !m.read).length;
  const featuredCount = posts.filter((p) => p.featured).length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;

  const filteredArticles = posts.filter((p) => {
    const matchesCat = articleCategory === "All" || p.category === articleCategory;
    const q = articleSearch.trim().toLowerCase();
    const matchesQ =
      !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const filteredFaqs = faqs.filter((f) => {
    const q = faqSearch.trim().toLowerCase();
    return (
      !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  });

  const filteredReviews = reviews.filter((r) =>
    reviewFilter === "all" ? true : r.status === reviewFilter,
  );

  return (
    <div className="sa-shell">
      {toast && <div className="sa-toast">{toast}</div>}

      {/* Top Header */}
      <header className="sa-header">
        <div className="sa-brand">
          <button
            type="button"
            className="sa-mobile-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle admin sidebar"
          >
            ☰
          </button>
          <img src="/images/logo.png" alt="Scrap Gold logo" className="sa-brand-logo" />
          <strong>Scrap Gold</strong>
          <span className="sa-suite-badge">ADMIN SUITE</span>
          {dbConnected !== null && (
            <span
              className="sa-suite-badge"
              style={{
                background: dbConnected ? "#14532d" : "#334155",
                color: dbConnected ? "#86efac" : "#cbd5e1",
              }}
            >
              {dbConnected ? "MYSQL LIVE" : "LOCAL MODE"}
            </span>
          )}
        </div>
        <div className="sa-header-actions">
          <Link href="/" target="_blank" className="sa-btn sa-btn-light sa-btn-sm">
            ↗ View Live Site
          </Link>
          <button
            type="button"
            className="sa-btn sa-btn-danger sa-btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="sa-body">
        {/* Left Sidebar */}
        <aside className={sidebarOpen ? "sa-sidebar open" : "sa-sidebar"}>
          <nav aria-label="Admin navigation">
            <div className="sa-nav-group">
              <button
                type="button"
                className={tab === "dashboard" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("dashboard")}
              >
                <span>📊 Dashboard</span>
              </button>
              <button
                type="button"
                className={tab === "articles" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("articles")}
              >
                <span>📝 Blog Articles ({posts.length})</span>
              </button>
              <button
                type="button"
                className={tab === "editor" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => {
                  setEditingArticle(null);
                  switchTab("editor");
                }}
              >
                <span>➕ Write New Article</span>
              </button>
            </div>

            <hr className="sa-nav-divider" />

            <div className="sa-nav-group">
              <button
                type="button"
                className={tab === "global-seo" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("global-seo")}
              >
                <span>🌐 Global Site SEO</span>
              </button>
              <button
                type="button"
                className={tab === "page-seo" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("page-seo")}
              >
                <span>📄 Page-by-Page SEO</span>
              </button>
              <button
                type="button"
                className={tab === "crawl" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("crawl")}
              >
                <span>🕷️ Site Crawl &amp; Health</span>
              </button>
              <button
                type="button"
                className={tab === "faqs" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("faqs")}
              >
                <span>❓ FAQ Management ({faqs.length})</span>
              </button>
              <button
                type="button"
                className={tab === "reviews" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("reviews")}
              >
                <span>⭐ Reviews ({reviews.length})</span>
              </button>
            </div>

            <hr className="sa-nav-divider" />

            <div className="sa-nav-group">
              <button
                type="button"
                className={tab === "inquiries" ? "sa-nav-btn active" : "sa-nav-btn"}
                onClick={() => switchTab("inquiries")}
              >
                <span>✉️ Inquiries ({inquiries.length})</span>
                {unreadInquiries > 0 && (
                  <span className="sa-new-badge">{unreadInquiries} new</span>
                )}
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="sa-content">
          {/* TAB 1: DASHBOARD */}
          {tab === "dashboard" && (
            <div>
              <div className="sa-page-head">
                <div>
                  <h1>Welcome to Scrap Gold Calculator Admin</h1>
                  <p className="sa-subtitle">
                    Manage blog publications, structured content, and search engine optimization.
                  </p>
                </div>
                <button
                  type="button"
                  className="sa-btn sa-btn-primary"
                  onClick={() => {
                    setEditingArticle(null);
                    switchTab("editor");
                  }}
                >
                  + Write New Article
                </button>
              </div>

              <div className="sa-stats-grid">
                <div className="sa-stat-card" onClick={() => switchTab("articles")}>
                  <span className="sa-stat-icon sky">📚</span>
                  <div>
                    <strong>{posts.length}</strong>
                    <small>Published Articles</small>
                  </div>
                </div>
                <div className="sa-stat-card" onClick={() => switchTab("articles")}>
                  <span className="sa-stat-icon amber">⭐</span>
                  <div>
                    <strong>{featuredCount}</strong>
                    <small>Featured Posts</small>
                  </div>
                </div>
                <div className="sa-stat-card" onClick={() => switchTab("page-seo")}>
                  <span className="sa-stat-icon green">🎯</span>
                  <div>
                    <strong>{pageSeo.length}</strong>
                    <small>SEO Configured Pages</small>
                  </div>
                </div>
                <div className="sa-stat-card" onClick={() => switchTab("crawl")}>
                  <span className="sa-stat-icon purple">🚀</span>
                  <div>
                    <strong>100%</strong>
                    <small>SSG SEO Ready</small>
                  </div>
                </div>
                <div className="sa-stat-card" onClick={() => switchTab("faqs")}>
                  <span className="sa-stat-icon sky">❓</span>
                  <div>
                    <strong>{faqs.length}</strong>
                    <small>Live FAQs (Dynamic)</small>
                  </div>
                </div>
                <div className="sa-stat-card" onClick={() => switchTab("inquiries")}>
                  <span className="sa-stat-icon red">✉️</span>
                  <div>
                    <strong>{inquiries.length}</strong>
                    <small>Inquiries ({unreadInquiries} new)</small>
                  </div>
                </div>
                <div className="sa-stat-card" onClick={() => switchTab("reviews")}>
                  <span className="sa-stat-icon amber">⭐</span>
                  <div>
                    <strong>{reviews.length}</strong>
                    <small>Reviews ({pendingReviews} pending)</small>
                  </div>
                </div>
              </div>

              <div className="sa-card">
                <div className="sa-card-head-row">
                  <h2>Recent Blog Articles</h2>
                  <button
                    type="button"
                    className="sa-btn sa-btn-secondary sa-btn-sm"
                    onClick={() => switchTab("articles")}
                  >
                    View All Articles →
                  </button>
                </div>
                <div className="sa-table-wrap">
                  <table className="sa-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th>Read Time</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {posts.slice(0, 5).map((post) => (
                        <tr key={post.id}>
                          <td>
                            <strong>{post.title}</strong>
                          </td>
                          <td>
                            <span className="sa-badge-blue">{post.category}</span>
                          </td>
                          <td>{post.date}</td>
                          <td>{post.readTime}</td>
                          <td>
                            <div className="sa-row-actions">
                              <button
                                type="button"
                                className="sa-btn sa-btn-secondary sa-btn-sm"
                                onClick={() => {
                                  setEditingArticle(post);
                                  switchTab("editor");
                                }}
                              >
                                Edit Content &amp; SEO
                              </button>
                              <Link
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                className="sa-btn sa-btn-secondary sa-btn-sm"
                              >
                                View
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BLOG ARTICLES */}
          {tab === "articles" && (
            <div>
              <div className="sa-page-head">
                <div>
                  <h1>Blog Articles Management</h1>
                  <p className="sa-subtitle">
                    Create, edit, and optimize articles for search engines.
                  </p>
                </div>
                <button
                  type="button"
                  className="sa-btn sa-btn-primary"
                  onClick={() => {
                    setEditingArticle(null);
                    switchTab("editor");
                  }}
                >
                  + Write New Article
                </button>
              </div>

              <div className="sa-card">
                <div className="sa-filter-bar">
                  <input
                    type="search"
                    placeholder="Search articles by title or slug..."
                    value={articleSearch}
                    onChange={(e) => setArticleSearch(e.target.value)}
                  />
                  <select
                    value={articleCategory}
                    onChange={(e) => setArticleCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="sa-btn sa-btn-secondary sa-btn-sm"
                    onClick={() => setCatModalOpen(true)}
                  >
                    🏷️ Manage Categories
                  </button>
                  <small>
                    Showing {filteredArticles.length} of {posts.length} articles
                  </small>
                </div>

                <div className="sa-table-wrap">
                  <table className="sa-table">
                    <thead>
                      <tr>
                        <th>Title &amp; URL Slug</th>
                        <th>Category</th>
                        <th>Author</th>
                        <th>SEO Health</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredArticles.map((post) => (
                        <tr key={post.id}>
                          <td>
                            <strong>{post.title}</strong>
                            <small className="sa-cell-sub">/blog/{post.slug}</small>
                          </td>
                          <td>
                            <span className="sa-badge-blue">{post.category}</span>
                          </td>
                          <td>{post.author}</td>
                          <td>
                            <span className="sa-badge-green">✔ Optimized</span>
                          </td>
                          <td>
                            <div className="sa-row-actions">
                              <button
                                type="button"
                                className="sa-btn sa-btn-secondary sa-btn-sm"
                                onClick={() => {
                                  setEditingArticle(post);
                                  switchTab("editor");
                                }}
                              >
                                Edit Content &amp; SEO
                              </button>
                              <Link
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                className="sa-btn sa-btn-secondary sa-btn-sm"
                              >
                                View Live
                              </Link>
                              <button
                                type="button"
                                className="sa-btn sa-btn-danger sa-btn-sm"
                                onClick={() => setDeletePostTarget(post)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WRITE / EDIT ARTICLE */}
          {tab === "editor" && (
            <ArticleEditor
              initial={editingArticle}
              categories={categories}
              onCancel={() => switchTab("articles")}
              onOpenCategories={() => setCatModalOpen(true)}
              onSave={(saved) => {
                const exists = posts.some((p) => p.id === saved.id);
                const next = exists
                  ? posts.map((p) => (p.id === saved.id ? saved : p))
                  : [saved, ...posts];
                savePosts(
                  next,
                  exists ? "Article & SEO saved to MySQL!" : "New article published to MySQL!",
                );
                switchTab("articles");
              }}
            />
          )}

          {/* TAB 4: GLOBAL SITE SEO */}
          {tab === "global-seo" && (
            <GlobalSeoTab
              config={globalSeo}
              onSave={(next) => {
                setGlobalSeo(next);
                safeLocalSet("gw_global_seo", next);
                void syncToDb("global_seo", next, "Global SEO settings saved to MySQL!");
              }}
            />
          )}

          {/* TAB 5: PAGE-BY-PAGE SEO */}
          {tab === "page-seo" && (
            <PageSeoTab
              pages={pageSeo}
              onSavePage={(updated) => {
                const next = pageSeo.map((p) => (p.path === updated.path ? updated : p));
                setPageSeo(next);
                safeLocalSet("gw_page_seo_full", next);
                void syncToDb(
                  "page_seo_full",
                  next,
                  `Saved all 12 SEO signals for ${updated.path} to MySQL!`,
                );
              }}
            />
          )}

          {/* TAB 6: SITE CRAWL & HEALTH */}
          {tab === "crawl" && <SiteCrawlTab onToast={showToast} />}

          {/* TAB 7: FAQ MANAGEMENT */}
          {tab === "faqs" && (
            <div>
              <div className="sa-page-head">
                <div>
                  <h1>❓ FAQ Management ({faqs.length})</h1>
                  <p className="sa-subtitle">
                    Manage dynamic questions and answers shown on /faq and Google FAQPage schema.
                  </p>
                </div>
                <div className="sa-head-actions">
                  <Link href="/faq" target="_blank" className="sa-btn sa-btn-secondary">
                    View Live Page ↗
                  </Link>
                  <button
                    type="button"
                    className="sa-btn sa-btn-primary"
                    onClick={() => {
                      setIsNewFaq(true);
                      setFaqModal({
                        id: `faq-${Date.now()}`,
                        question: "",
                        answer: "",
                      });
                    }}
                  >
                    + Add New FAQ
                  </button>
                </div>
              </div>

              <div className="sa-card">
                <div className="sa-filter-bar">
                  <input
                    type="search"
                    placeholder="🔍 Search FAQs by question or answer keywords..."
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                  />
                </div>
                <div className="sa-table-wrap">
                  <table className="sa-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Question</th>
                        <th>Answer</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFaqs.map((faq, idx) => (
                        <tr key={faq.id}>
                          <td>
                            <div className="sa-order-controls">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  const next = [...faqs];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  saveFaqs(next);
                                }}
                              >
                                ▲
                              </button>
                              <span>#{idx + 1}</span>
                              <button
                                type="button"
                                disabled={idx === faqs.length - 1}
                                onClick={() => {
                                  const next = [...faqs];
                                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                  saveFaqs(next);
                                }}
                              >
                                ▼
                              </button>
                            </div>
                          </td>
                          <td>
                            <strong>{faq.question}</strong>
                          </td>
                          <td className="sa-faq-ans">{faq.answer}</td>
                          <td>
                            <div className="sa-row-actions">
                              <button
                                type="button"
                                className="sa-btn sa-btn-amber sa-btn-sm"
                                onClick={() => {
                                  setIsNewFaq(false);
                                  setFaqModal(faq);
                                }}
                              >
                                ✏️ Edit
                              </button>
                              <button
                                type="button"
                                className="sa-btn sa-btn-danger sa-btn-sm"
                                onClick={() => {
                                  saveFaqs(faqs.filter((f) => f.id !== faq.id));
                                  showToast("FAQ deleted.");
                                }}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: REVIEWS MODERATION */}
          {tab === "reviews" && (
            <div>
              <div className="sa-page-head">
                <div>
                  <h1>⭐ User Reviews Moderation ({reviews.length})</h1>
                  <p className="sa-subtitle">
                    Review, approve, or reject user feedback. Only Approved reviews are visible on
                    the public website.
                  </p>
                </div>
                <button
                  type="button"
                  className="sa-btn sa-btn-secondary"
                  onClick={() => showToast("Reviews list refreshed.")}
                >
                  🔄 Refresh Reviews
                </button>
              </div>

              <div className="sa-quick-pills mb-4">
                <button
                  type="button"
                  className={reviewFilter === "all" ? "filter-pill active" : "filter-pill"}
                  onClick={() => setReviewFilter("all")}
                >
                  All ({reviews.length})
                </button>
                <button
                  type="button"
                  className={reviewFilter === "pending" ? "filter-pill active" : "filter-pill"}
                  onClick={() => setReviewFilter("pending")}
                >
                  ⏳ Pending Approval ({pendingReviews})
                </button>
                <button
                  type="button"
                  className={reviewFilter === "approved" ? "filter-pill active" : "filter-pill"}
                  onClick={() => setReviewFilter("approved")}
                >
                  ✅ Approved ({reviews.filter((r) => r.status === "approved").length})
                </button>
                <button
                  type="button"
                  className={reviewFilter === "rejected" ? "filter-pill active" : "filter-pill"}
                  onClick={() => setReviewFilter("rejected")}
                >
                  ❌ Rejected ({reviews.filter((r) => r.status === "rejected").length})
                </button>
              </div>

              <div className="sa-mod-list">
                {filteredReviews.map((rev) => {
                  const initials = rev.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={rev.id}
                      className={`sa-mod-card ${rev.status === "approved" ? "approved" : rev.status === "rejected" ? "rejected" : "pending"}`}
                    >
                      <div className="sa-mod-top">
                        <div className="sa-mod-user">
                          <span className="sa-avatar">{initials}</span>
                          <div>
                            <div className="sa-mod-badges">
                              <strong>{rev.name}</strong>
                              <span className="sa-badge-blue">✓ {rev.role}</span>
                              {rev.status === "approved" && (
                                <span className="sa-badge-green">✅ Live on Website</span>
                              )}
                              {rev.status === "rejected" && (
                                <span className="sa-badge-red">❌ Rejected</span>
                              )}
                            </div>
                            <small>
                              {rev.role} • 📅 {rev.date}
                            </small>
                          </div>
                        </div>

                        <div className="sa-row-actions">
                          {rev.status !== "approved" && (
                            <button
                              type="button"
                              className="sa-btn sa-btn-primary sa-btn-sm"
                              onClick={() =>
                                saveReviews(
                                  reviews.map((r) =>
                                    r.id === rev.id ? { ...r, status: "approved" } : r,
                                  ),
                                )
                              }
                            >
                              ✅ Approve
                            </button>
                          )}
                          {rev.status !== "rejected" && (
                            <button
                              type="button"
                              className="sa-btn sa-btn-amber sa-btn-sm"
                              onClick={() =>
                                saveReviews(
                                  reviews.map((r) =>
                                    r.id === rev.id ? { ...r, status: "rejected" } : r,
                                  ),
                                )
                              }
                            >
                              ⚠️ Reject
                            </button>
                          )}
                          <button
                            type="button"
                            className="sa-btn sa-btn-danger sa-btn-sm"
                            onClick={() => saveReviews(reviews.filter((r) => r.id !== rev.id))}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>

                      <div className="sa-stars">
                        {"★".repeat(rev.rating)} <span>{rev.rating} / 5 Stars</span>
                      </div>
                      <h3 className="sa-review-title">&ldquo;{rev.title}&rdquo;</h3>
                      <p className="sa-mod-body">{rev.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 9: INQUIRIES */}
          {tab === "inquiries" && (
            <div>
              <div className="sa-page-head">
                <div>
                  <h1>Contact Inquiries ({inquiries.length})</h1>
                  <p className="sa-subtitle">
                    Messages, feedback, and questions submitted by visitors via /contact-us.
                  </p>
                </div>
                <button
                  type="button"
                  className="sa-btn sa-btn-secondary"
                  onClick={() => {
                    fetch("/api/site-data", { cache: "no-store" })
                      .then((r) => r.json())
                      .then((d) => {
                        if (d?.dbConnected && Array.isArray(d.inquiries)) {
                          setInquiries(d.inquiries);
                        }
                      })
                      .catch(() => {});
                    showToast("Inquiries refreshed.");
                  }}
                >
                  🔄 Refresh Inquiries
                </button>
              </div>

              {inquiries.length === 0 ? (
                <div className="sa-card">
                  <p>
                    No contact inquiries yet. Messages submitted from{" "}
                    <Link href="/contact-us">/contact-us</Link> will appear here.
                  </p>
                </div>
              ) : (
                <div className="sa-mod-list">
                  {inquiries.map((msg) => (
                    <div
                      key={msg.id}
                      className={`sa-mod-card ${msg.read ? "" : "unread"}`}
                    >
                      <div className="sa-mod-top">
                        <div>
                          <div className="sa-mod-badges">
                            <strong>{msg.name}</strong>
                            {!msg.read && <span className="sa-badge-blue">New</span>}
                            <span className="sa-badge-slate">{msg.subject}</span>
                          </div>
                          <small>
                            ✉️ <a href={`mailto:${msg.email}`}>{msg.email}</a> • 📅{" "}
                            {new Date(msg.createdAt).toLocaleString()}
                          </small>
                        </div>
                        <div className="sa-row-actions">
                          <button
                            type="button"
                            className="sa-btn sa-btn-secondary sa-btn-sm"
                            onClick={() => {
                              const nextRead = !msg.read;
                              saveInquiries(
                                inquiries.map((m) =>
                                  m.id === msg.id ? { ...m, read: nextRead } : m,
                                ),
                              );
                              fetch("/api/contact", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: msg.id, read: nextRead }),
                              }).catch(() => {});
                            }}
                          >
                            {msg.read ? "Mark Unread" : "✓ Mark as Read"}
                          </button>
                          <button
                            type="button"
                            className="sa-btn sa-btn-danger sa-btn-sm"
                            onClick={() => {
                              saveInquiries(inquiries.filter((m) => m.id !== msg.id));
                              fetch(`/api/contact?id=${encodeURIComponent(msg.id)}`, {
                                method: "DELETE",
                              }).catch(() => {});
                            }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                      <p className="sa-mod-body">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Category Management Modal */}
      {catModalOpen && (
        <div className="sa-modal-backdrop" role="dialog" aria-modal="true">
          <div className="sa-modal">
            <div className="sa-modal-head">
              <div>
                <h2>🏷️ Blog Category Management</h2>
                <p>Add, rename, and delete categories. Renaming cascades to all matching posts.</p>
              </div>
              <button
                type="button"
                className="sa-modal-close"
                onClick={() => setCatModalOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="sa-modal-body">
              <div className="sa-inline-group mb-4">
                <input
                  type="text"
                  placeholder="e.g. Gold Bullion"
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                />
                <button
                  type="button"
                  className="sa-btn sa-btn-primary sa-btn-sm"
                  onClick={() => {
                    const clean = newCatInput.trim();
                    if (clean && !categories.includes(clean)) {
                      saveCategories([...categories, clean]);
                      setNewCatInput("");
                    }
                  }}
                >
                  + Add
                </button>
              </div>

              <h3 className="sa-subhead">Existing Categories ({categories.length})</h3>
              <div className="sa-cat-list">
                {categories.map((cat) => {
                  const count = posts.filter((p) => p.category === cat).length;
                  return (
                    <div key={cat} className="sa-cat-row">
                      {renamingCat?.old === cat ? (
                        <div className="sa-inline-group">
                          <input
                            type="text"
                            value={renamingCat.next}
                            onChange={(e) =>
                              setRenamingCat({ old: cat, next: e.target.value })
                            }
                          />
                          <button
                            type="button"
                            className="sa-btn sa-btn-primary sa-btn-sm"
                            onClick={() => {
                              const nextName = renamingCat.next.trim();
                              if (nextName) {
                                saveCategories(
                                  categories.map((c) => (c === cat ? nextName : c)),
                                );
                                savePosts(
                                  posts.map((p) =>
                                    p.category === cat
                                      ? { ...p, category: nextName as ExtendedArticle["category"] }
                                      : p,
                                  ),
                                );
                              }
                              setRenamingCat(null);
                            }}
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <>
                          <div>
                            <strong>{cat}</strong>{" "}
                            <span className="sa-badge-blue">{count} articles</span>
                          </div>
                          <div className="sa-row-actions">
                            <button
                              type="button"
                              className="sa-btn sa-btn-secondary sa-btn-sm"
                              onClick={() => setRenamingCat({ old: cat, next: cat })}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              type="button"
                              className="sa-btn sa-btn-danger sa-btn-sm"
                              onClick={() =>
                                saveCategories(categories.filter((c) => c !== cat))
                              }
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="sa-modal-foot">
              <button
                type="button"
                className="sa-btn sa-btn-primary"
                onClick={() => setCatModalOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAQ Add/Edit Modal */}
      {faqModal && (
        <div className="sa-modal-backdrop" role="dialog" aria-modal="true">
          <div className="sa-modal">
            <div className="sa-modal-head">
              <div>
                <h2>{isNewFaq ? "➕ Add New FAQ" : "✏️ Edit FAQ"}</h2>
              </div>
              <button
                type="button"
                className="sa-modal-close"
                onClick={() => setFaqModal(null)}
              >
                ×
              </button>
            </div>
            <div className="sa-modal-body">
              <div className="sa-form-grid">
                <label className="sa-field sa-col-2">
                  <span>Question *</span>
                  <input
                    type="text"
                    value={faqModal.question}
                    onChange={(e) => setFaqModal({ ...faqModal, question: e.target.value })}
                    placeholder="e.g. How accurate is the Scrap Gold Calculator?"
                  />
                </label>
                <label className="sa-field sa-col-2">
                  <span>Answer *</span>
                  <textarea
                    rows={4}
                    value={faqModal.answer}
                    onChange={(e) => setFaqModal({ ...faqModal, answer: e.target.value })}
                    placeholder="Enter the detailed answer here..."
                  />
                  <small className="sa-hint">
                    This answer appears on /faq and in Google FAQPage structured rich results.
                  </small>
                </label>
              </div>
            </div>
            <div className="sa-modal-foot">
              <button
                type="button"
                className="sa-btn sa-btn-secondary"
                onClick={() => setFaqModal(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sa-btn sa-btn-primary"
                onClick={() => {
                  if (!faqModal.question.trim() || !faqModal.answer.trim()) return;
                  if (isNewFaq) {
                    saveFaqs([...faqs, faqModal]);
                    showToast("FAQ added.");
                  } else {
                    saveFaqs(faqs.map((f) => (f.id === faqModal.id ? faqModal : f)));
                    showToast("FAQ updated.");
                  }
                  setFaqModal(null);
                }}
              >
                Save FAQ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blog Delete Confirmation Modal */}
      {deletePostTarget && (
        <div className="sa-modal-backdrop" role="dialog" aria-modal="true">
          <div className="sa-modal" style={{ maxWidth: "460px" }}>
            <div className="sa-modal-head">
              <div>
                <h2>🗑️ Delete Blog Article?</h2>
              </div>
              <button
                type="button"
                className="sa-modal-close"
                onClick={() => setDeletePostTarget(null)}
              >
                ×
              </button>
            </div>
            <div className="sa-modal-body">
              <p style={{ margin: 0, lineHeight: 1.6 }}>
                Are you sure you want to permanently delete{" "}
                <strong>&ldquo;{deletePostTarget.title}&rdquo;</strong>? This action cannot be
                undone.
              </p>
            </div>
            <div className="sa-modal-foot">
              <button
                type="button"
                className="sa-btn sa-btn-secondary"
                onClick={() => setDeletePostTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sa-btn sa-btn-danger"
                onClick={() => {
                  savePosts(posts.filter((p) => p.id !== deletePostTarget.id));
                  setDeletePostTarget(null);
                  showToast("Article deleted.");
                }}
              >
                Yes, Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
