"use client";

import { useState } from "react";
import type { BlogPost } from "@/data/siteData";

export type ExtendedArticle = BlogPost & {
  modifiedDate?: string;
  featured?: boolean;
  tags?: string[];
  authorRole?: string;
  heroImage?: string;
  heroAlt?: string;
  heroCaption?: string;
  robots?: string;
  focusKeywords?: string;
  canonicalOverride?: string;
  schemaType?: string;
  customSchemaJson?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
};

type EditorMode = "editor" | "html" | "sections" | "preview";

export default function ArticleEditor({
  initial,
  categories,
  onSave,
  onCancel,
  onOpenCategories,
}: {
  initial: ExtendedArticle | null;
  categories: string[];
  onSave: (article: ExtendedArticle) => void;
  onCancel: () => void;
  onOpenCategories: () => void;
}) {
  const today = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const [form, setForm] = useState<ExtendedArticle>(
    initial ?? {
      id: Date.now().toString(),
      slug: "",
      title: "",
      category: (categories[0] as BlogPost["category"]) || "Purity Basics",
      readTime: "5 min read",
      date: today,
      modifiedDate: today,
      author: "Scrap Gold Calculator Editorial",
      authorRole: "Precious Metals Analyst",
      excerpt: "",
      content: [""],
      featured: false,
      tags: ["gold", "melt value"],
      heroImage: "/images/gold-bars-hero.jpg",
      heroAlt: "",
      heroCaption: "",
      robots: "index, follow",
      seoTitle: "",
      seoDescription: "",
      focusKeywords: "",
      canonicalOverride: "",
      schemaType: "BlogPosting",
      customSchemaJson: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: "/favicon.png",
    },
  );

  const [mode, setMode] = useState<EditorMode>("editor");
  const [tagInput, setTagInput] = useState("");
  const [bodyText, setBodyText] = useState((form.content || [""]).join("\n\n"));
  const [sections, setSections] = useState<
    { heading: string; paragraphs: string; takeaway: string; quote: string }[]
  >([
    {
      heading: "Key Valuation Overview",
      paragraphs: bodyText,
      takeaway: "",
      quote: "",
    },
  ]);

  const computedSlug =
    form.slug.trim() ||
    form.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") ||
    "new-article";

  const addTag = () => {
    const clean = tagInput.trim();
    if (!clean) return;
    if (!(form.tags || []).includes(clean)) {
      setForm({ ...form, tags: [...(form.tags || []), clean] });
    }
    setTagInput("");
  };

  const insertSnippet = (snippet: string) => {
    setBodyText((prev) => (prev ? `${prev}\n\n${snippet}` : snippet));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const finalParagraphs =
      mode === "sections"
        ? sections
            .flatMap((s) => [
              s.heading ? `## ${s.heading}` : "",
              ...s.paragraphs.split(/\n{2,}/),
              s.takeaway ? `Takeaway: ${s.takeaway}` : "",
              s.quote ? `"${s.quote}"` : "",
            ])
            .filter((p) => p.trim().length > 0)
        : bodyText
            .replace(/<[^>]+>/g, " ")
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean);

    onSave({
      ...form,
      slug: computedSlug,
      content: finalParagraphs.length ? finalParagraphs : [form.excerpt || form.title],
    });
  };

  const seoTitleLen = (form.seoTitle || form.title).length;
  const seoDescLen = (form.seoDescription || form.excerpt).length;

  let schemaValid = true;
  if (form.customSchemaJson?.trim()) {
    try {
      JSON.parse(form.customSchemaJson);
    } catch {
      schemaValid = false;
    }
  }

  return (
    <form onSubmit={handleSubmit} className="sa-editor-wrap">
      <div className="sa-page-head">
        <div>
          <button type="button" className="sa-back-link" onClick={onCancel}>
            ← Back to Articles List
          </button>
          <h1>{initial ? "Edit Blog Article" : "Create New Blog Article"}</h1>
        </div>
        <div className="sa-head-actions">
          <button type="button" className="sa-btn sa-btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="sa-btn sa-btn-primary">
            Save Article &amp; SEO
          </button>
        </div>
      </div>

      {/* 1. Basic Article Information */}
      <div className="sa-card">
        <h2 className="sa-card-title">1. Basic Article Information</h2>
        <div className="sa-form-grid">
          <label className="sa-field sa-col-2">
            <span>Article Title *</span>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. How to Calculate 14K Scrap Gold Value"
            />
          </label>

          <label className="sa-field sa-col-2">
            <span>URL Slug *</span>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-from-title"
            />
            <small className="sa-hint">
              Live URL: <code>/blog/{computedSlug}</code>
            </small>
          </label>

          <label className="sa-field sa-col-2">
            <span>Subtitle / Excerpt *</span>
            <textarea
              rows={2}
              required
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="Short summary displayed on the blog directory card..."
            />
          </label>

          <div className="sa-field">
            <span>Category</span>
            <div className="sa-inline-group">
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as BlogPost["category"] })
                }
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="sa-btn sa-btn-secondary sa-btn-sm"
                onClick={onOpenCategories}
              >
                ⚙️ Manage
              </button>
            </div>
            <small className="sa-hint">Category for URL routing &amp; breadcrumbs</small>
          </div>

          <label className="sa-field">
            <span>Read Time</span>
            <input
              type="text"
              value={form.readTime}
              onChange={(e) => setForm({ ...form, readTime: e.target.value })}
            />
          </label>

          <label className="sa-field">
            <span>Publish Date</span>
            <input
              type="text"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>

          <div className="sa-field">
            <span>Modified / Updated Date</span>
            <div className="sa-inline-group">
              <input
                type="text"
                value={form.modifiedDate || form.date}
                onChange={(e) => setForm({ ...form, modifiedDate: e.target.value })}
              />
              <button
                type="button"
                className="sa-btn sa-btn-secondary sa-btn-sm"
                onClick={() => setForm({ ...form, modifiedDate: today })}
              >
                📅 Today
              </button>
            </div>
          </div>

          <label className="sa-checkbox sa-col-2">
            <input
              type="checkbox"
              checked={Boolean(form.featured)}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Featured Post on Blog Home</span>
          </label>

          <div className="sa-field sa-col-2">
            <span>Article Tags</span>
            <div className="sa-inline-group">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag..."
              />
              <button
                type="button"
                className="sa-btn sa-btn-secondary sa-btn-sm"
                onClick={addTag}
              >
                + Add Tag
              </button>
            </div>
            <div className="sa-tags-wrap">
              {(form.tags || []).map((tag) => (
                <span key={tag} className="sa-tag-pill">
                  #{tag}
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, tags: (form.tags || []).filter((t) => t !== tag) })
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Blog Article Body & Content */}
      <div className="sa-card">
        <h2 className="sa-card-title">2. Blog Article Body &amp; Content</h2>
        <div className="sa-mode-tabs">
          <button
            type="button"
            className={mode === "editor" ? "active" : ""}
            onClick={() => setMode("editor")}
          >
            ✍️ Full Article Editor
          </button>
          <button
            type="button"
            className={mode === "html" ? "active" : ""}
            onClick={() => setMode("html")}
          >
            {"</>"} Direct Code / HTML Mode
          </button>
          <button
            type="button"
            className={mode === "sections" ? "active" : ""}
            onClick={() => setMode("sections")}
          >
            🧩 Sections Builder ({sections.length})
          </button>
          <button
            type="button"
            className={mode === "preview" ? "active" : ""}
            onClick={() => setMode("preview")}
          >
            👁️ Live Article Preview
          </button>
        </div>

        {mode === "editor" && (
          <div className="sa-editor-box">
            <div className="sa-toolbar">
              <button type="button" onClick={() => insertSnippet("## Section Heading")}>
                H2
              </button>
              <button type="button" onClick={() => insertSnippet("### Subheading")}>
                H3
              </button>
              <button type="button" onClick={() => insertSnippet("**Bold text**")}>
                B
              </button>
              <button type="button" onClick={() => insertSnippet("*Italic text*")}>
                I
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("• Bullet item 1\n• Bullet item 2")}
              >
                • List
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("🛡️ Key Takeaway: Always separate gold by karat.")}
              >
                🛡️ Takeaway
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('💬 "Compare at least three buyer quotes."')}
              >
                💬 Quote
              </button>
            </div>
            <textarea
              rows={10}
              className="sa-code-area"
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Write your article paragraphs separated by blank lines..."
            />
          </div>
        )}

        {mode === "html" && (
          <div className="sa-editor-box">
            <div className="sa-toolbar">
              <button
                type="button"
                onClick={() =>
                  setBodyText((t) =>
                    t.replace(/\n{3,}/g, "\n\n").trim(),
                  )
                }
              >
                🧹 Clean Spaces
              </button>
              <button
                type="button"
                onClick={() =>
                  setBodyText(
                    "<article>\n  <h2>Gold Purity Guide</h2>\n  <p>Check 585 (14K) or 750 (18K) stamps before selling.</p>\n</article>",
                  )
                }
              >
                📋 Load Template
              </button>
              <button type="button" onClick={() => setMode("preview")}>
                👁️ Preview Output
              </button>
            </div>
            <textarea
              rows={10}
              className="sa-code-area mono"
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </div>
        )}

        {mode === "sections" && (
          <div className="sa-sections-list">
            <button
              type="button"
              className="sa-btn sa-btn-secondary sa-btn-sm"
              onClick={() =>
                setSections([
                  ...sections,
                  { heading: "", paragraphs: "", takeaway: "", quote: "" },
                ])
              }
            >
              + Add Section
            </button>
            {sections.map((sec, idx) => (
              <div key={idx} className="sa-section-item">
                <div className="sa-section-item-head">
                  <strong>Section #{idx + 1}</strong>
                  {sections.length > 1 && (
                    <button
                      type="button"
                      className="sa-btn sa-btn-danger sa-btn-sm"
                      onClick={() => setSections(sections.filter((_, i) => i !== idx))}
                    >
                      Remove Section
                    </button>
                  )}
                </div>
                <label className="sa-field">
                  <span>Section Heading</span>
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) =>
                      setSections(
                        sections.map((s, i) =>
                          i === idx ? { ...s, heading: e.target.value } : s,
                        ),
                      )
                    }
                  />
                </label>
                <label className="sa-field">
                  <span>Paragraphs</span>
                  <textarea
                    rows={3}
                    value={sec.paragraphs}
                    onChange={(e) =>
                      setSections(
                        sections.map((s, i) =>
                          i === idx ? { ...s, paragraphs: e.target.value } : s,
                        ),
                      )
                    }
                  />
                </label>
                <div className="sa-form-grid">
                  <label className="sa-field">
                    <span>Key Takeaway Box (Optional)</span>
                    <input
                      type="text"
                      value={sec.takeaway}
                      onChange={(e) =>
                        setSections(
                          sections.map((s, i) =>
                            i === idx ? { ...s, takeaway: e.target.value } : s,
                          ),
                        )
                      }
                    />
                  </label>
                  <label className="sa-field">
                    <span>Callout Quote (Optional)</span>
                    <input
                      type="text"
                      value={sec.quote}
                      onChange={(e) =>
                        setSections(
                          sections.map((s, i) =>
                            i === idx ? { ...s, quote: e.target.value } : s,
                          ),
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {mode === "preview" && (
          <div className="sa-live-preview">
            <span className="sa-badge-blue">{form.category}</span>
            <h3>{form.title || "Untitled Article"}</h3>
            <p className="sa-preview-meta">
              {form.date} · {form.readTime} · By {form.author}
            </p>
            <p className="sa-preview-excerpt">{form.excerpt}</p>
            <div className="sa-preview-body">
              {bodyText.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Author & Featured Media */}
      <div className="sa-card">
        <h2 className="sa-card-title">3. Author &amp; Featured Media</h2>
        <div className="sa-form-grid">
          <label className="sa-field">
            <span>Author Name</span>
            <input
              type="text"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />
          </label>
          <label className="sa-field">
            <span>Author Role / Title</span>
            <input
              type="text"
              value={form.authorRole || ""}
              onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
            />
          </label>
          <label className="sa-field">
            <span>Featured Hero Image URL</span>
            <input
              type="text"
              value={form.heroImage || ""}
              onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
            />
          </label>
          <label className="sa-field">
            <span>Image Alt Text (SEO &amp; Accessibility)</span>
            <input
              type="text"
              value={form.heroAlt || ""}
              onChange={(e) => setForm({ ...form, heroAlt: e.target.value })}
            />
          </label>
          <label className="sa-field sa-col-2">
            <span>Image Caption</span>
            <input
              type="text"
              value={form.heroCaption || ""}
              onChange={(e) => setForm({ ...form, heroCaption: e.target.value })}
            />
          </label>
        </div>
      </div>

      {/* 4. Article SEO & Search Engine Optimization */}
      <div className="sa-card">
        <h2 className="sa-card-title">4. Article SEO &amp; Search Engine Optimization</h2>
        <div className="sa-form-grid">
          <label className="sa-field">
            <span>Robots Meta Tag</span>
            <select
              value={form.robots || "index, follow"}
              onChange={(e) => setForm({ ...form, robots: e.target.value })}
            >
              <option value="index, follow">index, follow</option>
              <option value="noindex, follow">noindex, follow</option>
              <option value="index, nofollow">index, nofollow</option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
          </label>

          <label className="sa-field">
            <span>Schema Type</span>
            <select
              value={form.schemaType || "BlogPosting"}
              onChange={(e) => setForm({ ...form, schemaType: e.target.value })}
            >
              <option value="BlogPosting">BlogPosting</option>
              <option value="Article">Article</option>
              <option value="NewsArticle">NewsArticle</option>
              <option value="TechArticle">TechArticle</option>
              <option value="FAQPage">FAQPage</option>
              <option value="HowTo">HowTo</option>
            </select>
          </label>

          <label className="sa-field sa-col-2">
            <span>
              SEO Meta Title ({seoTitleLen} / 60 chars — Recommended: 50–60)
            </span>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              placeholder={form.title}
            />
          </label>

          <label className="sa-field sa-col-2">
            <span>
              SEO Meta Description ({seoDescLen} / 160 chars — Recommended: 140–160)
            </span>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              placeholder={form.excerpt}
            />
          </label>

          <label className="sa-field">
            <span>Focus SEO Keywords</span>
            <input
              type="text"
              value={form.focusKeywords || ""}
              onChange={(e) => setForm({ ...form, focusKeywords: e.target.value })}
              placeholder="14k gold value, scrap gold calculator"
            />
          </label>

          <label className="sa-field">
            <span>Canonical URL Override (Optional)</span>
            <input
              type="text"
              value={form.canonicalOverride || ""}
              onChange={(e) => setForm({ ...form, canonicalOverride: e.target.value })}
              placeholder={`https://scrapgoldcalculatorusa.com/blog/${computedSlug}`}
            />
          </label>

          <label className="sa-field sa-col-2">
            <span>
              Custom Schema JSON-LD (Optional Override) —{" "}
              <strong className={schemaValid ? "text-ok" : "text-err"}>
                {schemaValid ? "Valid JSON" : "Invalid JSON"}
              </strong>
            </span>
            <textarea
              rows={3}
              className="mono"
              value={form.customSchemaJson || ""}
              onChange={(e) => setForm({ ...form, customSchemaJson: e.target.value })}
              placeholder='{"@context":"https://schema.org","@type":"BlogPosting"}'
            />
          </label>

          <label className="sa-field">
            <span>OpenGraph Title (OG:Title)</span>
            <input
              type="text"
              value={form.ogTitle || ""}
              onChange={(e) => setForm({ ...form, ogTitle: e.target.value })}
              placeholder={form.seoTitle || form.title}
            />
          </label>

          <label className="sa-field">
            <span>Social Share Image (OG:Image)</span>
            <input
              type="text"
              value={form.ogImage || ""}
              onChange={(e) => setForm({ ...form, ogImage: e.target.value })}
            />
          </label>
        </div>

        <div className="sa-serp-box">
          <small>⚡ Real-Time Google Search Result Preview</small>
          <div className="sa-serp-url">
            https://scrapgoldcalculatorusa.com › blog › {computedSlug}
          </div>
          <div className="sa-serp-title">
            {form.seoTitle || form.title || "Article Title | Scrap Gold Calculator"}
          </div>
          <div className="sa-serp-desc">
            {form.seoDescription ||
              form.excerpt ||
              "Meta description preview appears here as you type..."}
          </div>
        </div>
      </div>
    </form>
  );
}
