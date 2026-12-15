"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_SEO_PAGES,
  type BlogPost,
  type ContactMessage,
  type SeoPageConfig,
} from "@/data/siteData";

type AdminTab = "articles" | "seo" | "messages";

const EMPTY_POST: Omit<BlogPost, "id"> = {
  slug: "",
  title: "",
  category: "Purity Basics",
  readTime: "4 min read",
  date: "Dec 15, 2026",
  author: "GoldWorth Editorial",
  excerpt: "",
  content: [""],
  seoTitle: "",
  seoDescription: "",
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("articles");
  const [posts, setPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [seoPages, setSeoPages] = useState<SeoPageConfig[]>(DEFAULT_SEO_PAGES);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [spotRate, setSpotRate] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<BlogPost, "id">>(EMPTY_POST);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("gw_admin_authed") === "1") {
        setAuthed(true);
      }
      const savedPosts = localStorage.getItem("gw_blog_posts");
      if (savedPosts) {
        const parsed = JSON.parse(savedPosts);
        if (Array.isArray(parsed) && parsed.length > 0) setPosts(parsed);
      }
      const savedSeo = localStorage.getItem("gw_seo_pages");
      if (savedSeo) {
        const parsed = JSON.parse(savedSeo);
        if (Array.isArray(parsed) && parsed.length > 0) setSeoPages(parsed);
      }
      const savedMsgs = localStorage.getItem("gw_contact_messages");
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs);
        if (Array.isArray(parsed)) setMessages(parsed);
      }
    } catch {
      // ignore
    }

    fetch("/api/gold-price")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.price === "number") setSpotRate(d.price);
      })
      .catch(() => {});
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3000);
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
        setAuthError(data.error || "Invalid credentials");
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

  const persistPosts = (next: BlogPost[]) => {
    setPosts(next);
    localStorage.setItem("gw_blog_posts", JSON.stringify(next));
  };

  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    const cleanSlug =
      draft.slug.trim() ||
      draft.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const cleanPost: Omit<BlogPost, "id"> = {
      ...draft,
      slug: cleanSlug,
      content: draft.content.filter((c) => c.trim().length > 0),
    };

    if (editingId) {
      persistPosts(posts.map((p) => (p.id === editingId ? { id: editingId, ...cleanPost } : p)));
      showNotice("Article updated and published to /blog.");
    } else {
      persistPosts([{ id: Date.now().toString(), ...cleanPost }, ...posts]);
      showNotice("New article created and published to /blog.");
    }
    setEditingId(null);
    setDraft(EMPTY_POST);
  };

  const startEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setDraft({
      slug: post.slug,
      title: post.title,
      category: post.category,
      readTime: post.readTime,
      date: post.date,
      author: post.author,
      excerpt: post.excerpt,
      content: post.content.length ? post.content : [""],
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
    });
  };

  const deletePost = (id: string) => {
    persistPosts(posts.filter((p) => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDraft(EMPTY_POST);
    }
    showNotice("Article deleted.");
  };

  const saveSeo = (idx: number, field: "title" | "description", value: string) => {
    const next = seoPages.map((page, i) => (i === idx ? { ...page, [field]: value } : page));
    setSeoPages(next);
    localStorage.setItem("gw_seo_pages", JSON.stringify(next));
  };

  const toggleRead = (id: string) => {
    const next = messages.map((m) => (m.id === id ? { ...m, read: !m.read } : m));
    setMessages(next);
    localStorage.setItem("gw_contact_messages", JSON.stringify(next));
  };

  const deleteMessage = (id: string) => {
    const next = messages.filter((m) => m.id !== id);
    setMessages(next);
    localStorage.setItem("gw_contact_messages", JSON.stringify(next));
  };

  if (!authed) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <span className="logo-mark">
              <span>G</span>
            </span>
            <span className="logo-type">
              GOLD<span>WORTH</span>
            </span>
          </div>
          <h1>GoldWorth Admin Panel</h1>
          <p>Sign in to manage blog articles and SEO metadata</p>

          {authError && <div className="admin-error">{authError}</div>}

          <form onSubmit={handleLogin} className="admin-login-form">
            <label>
              <span>Username</span>
              <input
                type="text"
                placeholder="admin"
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
            <button type="submit" className="calculate-button" disabled={signingIn}>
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

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div>
            <strong>GoldWorth Admin Panel</strong>
            <span>Blog, SEO Metadata &amp; Inquiries</span>
          </div>
          <div className="admin-topbar-actions">
            <Link href="/" className="button button-outline">
              View Public Site
            </Link>
            <button type="button" className="button button-dark" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-main">
        <div className="admin-stats">
          <div className="admin-stat-card">
            <small>PUBLISHED GUIDES</small>
            <strong>{posts.length}</strong>
          </div>
          <div className="admin-stat-card">
            <small>SEO PAGES</small>
            <strong>{seoPages.length}</strong>
          </div>
          <div className="admin-stat-card">
            <small>CONTACT MESSAGES</small>
            <strong>{messages.length}</strong>
          </div>
          <div className="admin-stat-card">
            <small>LIVE XAU/USD SPOT</small>
            <strong>{spotRate ? `$${spotRate.toFixed(2)}` : "Loading..."}</strong>
          </div>
        </div>

        {notice && <div className="form-success-banner">{notice}</div>}

        <div className="admin-tabs">
          <button
            type="button"
            className={tab === "articles" ? "filter-pill active" : "filter-pill"}
            onClick={() => setTab("articles")}
          >
            Blog Articles ({posts.length})
          </button>
          <button
            type="button"
            className={tab === "seo" ? "filter-pill active" : "filter-pill"}
            onClick={() => setTab("seo")}
          >
            SEO Metadata ({seoPages.length})
          </button>
          <button
            type="button"
            className={tab === "messages" ? "filter-pill active" : "filter-pill"}
            onClick={() => setTab("messages")}
          >
            Messages ({messages.filter((m) => !m.read).length} unread)
          </button>
        </div>

        {tab === "articles" && (
          <div className="admin-grid">
            <div className="subpage-card">
              <h2>{editingId ? "Edit Article" : "New Blog Article"}</h2>
              <form className="contact-form" onSubmit={handleSavePost}>
                <label>
                  <span>Title</span>
                  <input
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="e.g. Understanding 18K vs 14K Gold Value"
                  />
                </label>
                <div className="admin-form-row">
                  <label>
                    <span>Slug</span>
                    <input
                      type="text"
                      value={draft.slug}
                      onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                      placeholder="auto-generated-from-title"
                    />
                  </label>
                  <label>
                    <span>Category</span>
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          category: e.target.value as BlogPost["category"],
                        })
                      }
                    >
                      <option value="Purity Basics">Purity Basics</option>
                      <option value="Selling Strategy">Selling Strategy</option>
                      <option value="Market Literacy">Market Literacy</option>
                      <option value="Jewelry Care">Jewelry Care</option>
                    </select>
                  </label>
                </div>
                <label>
                  <span>Excerpt</span>
                  <textarea
                    rows={2}
                    required
                    value={draft.excerpt}
                    onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                  />
                </label>
                <label>
                  <span>Article Content (separate paragraphs with blank line)</span>
                  <textarea
                    rows={5}
                    required
                    value={draft.content.join("\n\n")}
                    onChange={(e) =>
                      setDraft({ ...draft, content: e.target.value.split(/\n{2,}/) })
                    }
                  />
                </label>
                <label>
                  <span>SEO Meta Title</span>
                  <input
                    type="text"
                    value={draft.seoTitle}
                    onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                  />
                </label>
                <div className="cta-btn-row">
                  <button type="submit" className="calculate-button">
                    {editingId ? "Update Article" : "Publish Article"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="button button-outline"
                      onClick={() => {
                        setEditingId(null);
                        setDraft(EMPTY_POST);
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="subpage-card">
              <div className="admin-list-head">
                <h2>Published Guides</h2>
                <button
                  type="button"
                  className="refresh-rate-btn"
                  onClick={() => {
                    persistPosts(DEFAULT_BLOG_POSTS);
                    showNotice("Reset articles to default library.");
                  }}
                >
                  Reset Defaults
                </button>
              </div>
              <div className="admin-item-list">
                {posts.map((post) => (
                  <div key={post.id} className="admin-list-row">
                    <div>
                      <strong>{post.title}</strong>
                      <small>
                        /{post.slug} · {post.category} · {post.date}
                      </small>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="refresh-rate-btn"
                        onClick={() => startEdit(post)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="refresh-rate-btn danger"
                        onClick={() => deletePost(post.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "seo" && (
          <div className="subpage-card">
            <div className="admin-list-head">
              <h2>SEO Metadata Manager</h2>
              <button
                type="button"
                className="refresh-rate-btn"
                onClick={() => {
                  setSeoPages(DEFAULT_SEO_PAGES);
                  localStorage.setItem("gw_seo_pages", JSON.stringify(DEFAULT_SEO_PAGES));
                  showNotice("SEO metadata saved.");
                }}
              >
                Reset SEO Defaults
              </button>
            </div>
            <div className="admin-seo-list">
              {seoPages.map((page, idx) => (
                <div key={page.path} className="admin-seo-item">
                  <strong>
                    {page.label} <code>{page.path}</code>
                  </strong>
                  <label>
                    <span>Meta Title</span>
                    <input
                      type="text"
                      value={page.title}
                      onChange={(e) => saveSeo(idx, "title", e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Meta Description</span>
                    <textarea
                      rows={2}
                      value={page.description}
                      onChange={(e) => saveSeo(idx, "description", e.target.value)}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "messages" && (
          <div className="subpage-card">
            <h2>Contact Form Submissions</h2>
            {messages.length === 0 ? (
              <p className="mt-4">
                No contact messages yet. Messages submitted from{" "}
                <Link href="/contact-us">/contact-us</Link> appear here.
              </p>
            ) : (
              <div className="admin-item-list mt-4">
                {messages.map((msg) => (
                  <div key={msg.id} className="admin-list-row">
                    <div>
                      <strong>
                        {msg.subject} {!msg.read && <span className="unread-dot">NEW</span>}
                      </strong>
                      <small>
                        From {msg.name} ({msg.email}) · {new Date(msg.createdAt).toLocaleString()}
                      </small>
                      <p className="admin-msg-body">{msg.message}</p>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="refresh-rate-btn"
                        onClick={() => toggleRead(msg.id)}
                      >
                        {msg.read ? "Mark Unread" : "Mark Read"}
                      </button>
                      <button
                        type="button"
                        className="refresh-rate-btn danger"
                        onClick={() => deleteMessage(msg.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
