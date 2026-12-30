"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { BlogPost } from "@/data/siteData";

const RichTextEditor = dynamic(() => import("@/components/admin/RichTextEditor"), {
  ssr: false,
  loading: () => (
    <div style={{ padding: "20px", color: "#64748b", fontSize: "13px" }}>
      Loading CKEditor 5...
    </div>
  ),
});

function ensureHtmlForEditor(article: Partial<BlogPost> | null): string {
  if (article?.htmlContent && article.htmlContent.trim()) {
    return article.htmlContent;
  }
  const blocks = article?.content || [];
  if (blocks.length === 0) return "<p></p>";
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("<")) return trimmed;
      if (trimmed.startsWith("## ")) return `<h2>${trimmed.slice(3)}</h2>`;
      if (trimmed.startsWith("### ")) return `<h3>${trimmed.slice(4)}</h3>`;
      return `<p>${trimmed}</p>`;
    })
    .filter(Boolean)
    .join("\n");
}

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
  customSchemas?: { id: string; label: string; json: string }[];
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

  const [form, setForm] = useState<ExtendedArticle>(() => {
    if (initial) {
      const existingSchemas = Array.isArray(initial.customSchemas)
        ? initial.customSchemas
        : initial.customSchemaJson?.trim()
          ? [
              {
                id: "schema-legacy",
                label: `${initial.schemaType || "BlogPosting"} Schema`,
                json: initial.customSchemaJson,
              },
            ]
          : [];
      return {
        ...initial,
        heroImage: initial.heroImage || initial.image || "/images/gold-bars-hero.jpg",
        heroAlt: initial.heroAlt || initial.imageAlt || "",
        customSchemas: existingSchemas,
      };
    }
    return {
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
      customSchemas: [],
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
      ctaTitle: "Curious what your gold is worth today?",
      ctaDescription:
        "Run our live scrap gold calculator in seconds with exact karat purity and buyer offer comparison.",
      ctaButtonText: "Try the Calculator →",
      ctaButtonLink: "/#calculator",
    };
  });

  const [mode, setMode] = useState<EditorMode>("editor");
  const [tagInput, setTagInput] = useState("");
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [expandedSchemaId, setExpandedSchemaId] = useState<string | null>(null);

  const quickAddBlogSchema = (type: string) => {
    const slugVal =
      form.slug.trim() ||
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      "gold-guide";
    const template =
      type === "FAQPage"
        ? {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: form.title || "Sample Gold Question?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: form.excerpt || "Detailed answer here.",
                },
              },
            ],
          }
        : type === "HowTo"
          ? {
              "@context": "https://schema.org",
              "@type": "HowTo",
              name: form.title || "How to Calculate Scrap Gold",
              description: form.seoDescription || form.excerpt || "",
              step: [{ "@type": "HowToStep", name: "Step 1", text: "Weigh your gold item." }],
            }
          : {
              "@context": "https://schema.org",
              "@type": type === "Custom JSON-LD" ? "WebPage" : type,
              headline: form.seoTitle || form.title || "Gold Guide",
              description: form.seoDescription || form.excerpt || "",
              url: `https://scrapgoldcalculatorusa.com/blog/${slugVal}`,
              author: { "@type": "Organization", name: form.author || "Scrap Gold Calculator" },
            };

    const newSchema = {
      id: `blog-schema-${Date.now()}`,
      label: `${type} Schema`,
      json: JSON.stringify(template, null, 2),
    };
    setForm((prev) => ({
      ...prev,
      customSchemas: [...(prev.customSchemas || []), newSchema],
    }));
    setExpandedSchemaId(newSchema.id);
  };
  const [bodyText, setBodyText] = useState(() => ensureHtmlForEditor(initial));
  const [sections, setSections] = useState<
    { heading: string; paragraphs: string; takeaway: string; quote: string }[]
  >([
    {
      heading: "Key Valuation Overview",
      paragraphs: (form.content || [""]).join("\n\n"),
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const htmlOutput =
      mode === "sections"
        ? sections
            .map((s) =>
              [
                s.heading ? `<h2>${s.heading}</h2>` : "",
                ...s.paragraphs
                  .split(/\n{2,}/)
                  .filter(Boolean)
                  .map((p) => `<p>${p}</p>`),
                s.takeaway ? `<blockquote><p><strong>Key Takeaway:</strong> ${s.takeaway}</p></blockquote>` : "",
                s.quote ? `<blockquote><p>${s.quote}</p></blockquote>` : "",
              ]
                .filter(Boolean)
                .join("\n"),
            )
            .join("\n")
        : bodyText;

    const finalParagraphs = htmlOutput
      .replace(/<\/(p|h2|h3|h4|li|blockquote|tr)>/gi, "\n\n")
      .replace(/<[^>]+>/g, " ")
      .split(/\n{2,}/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean);

    const resolvedHero = form.heroImage?.trim() || form.image || "/images/gold-bars-hero.jpg";
    const resolvedAlt = form.heroAlt?.trim() || form.imageAlt || form.title;
    const resolvedOgImage =
      form.ogImage?.trim() && form.ogImage.trim() !== "/favicon.png"
        ? form.ogImage.trim()
        : resolvedHero;

    onSave({
      ...form,
      slug: computedSlug,
      image: resolvedHero,
      imageAlt: resolvedAlt,
      heroImage: resolvedHero,
      heroAlt: resolvedAlt,
      ogImage: resolvedOgImage,
      htmlContent: htmlOutput,
      content: finalParagraphs.length ? finalParagraphs : [form.excerpt || form.title],
    });
  };

  const handleFeaturedImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploadingHero(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        setUploadError(data?.error?.message || "Failed to upload featured image.");
      } else {
        setForm((prev) => ({
          ...prev,
          heroImage: data.url,
          image: data.url,
          ogImage:
            !prev.ogImage || prev.ogImage === "/favicon.png" || prev.ogImage === prev.heroImage
              ? data.url
              : prev.ogImage,
        }));
      }
    } catch {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploadingHero(false);
      e.target.value = "";
    }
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
          <RichTextEditor value={bodyText} onChange={setBodyText} />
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
            <div
              className="sa-preview-body sc-rich-html"
              dangerouslySetInnerHTML={{ __html: bodyText }}
            />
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
          <div className="sa-field sa-col-2">
            <span>Featured Image (Upload or Paste URL)</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
              <label
                className="sa-btn sa-btn-secondary"
                style={{ cursor: uploadingHero ? "wait" : "pointer", margin: 0 }}
              >
                {uploadingHero ? "⏳ Uploading..." : "📤 Upload Featured Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFeaturedImageUpload}
                  disabled={uploadingHero}
                  style={{ display: "none" }}
                />
              </label>
              <input
                type="text"
                value={form.heroImage || ""}
                onChange={(e) =>
                  setForm({ ...form, heroImage: e.target.value, image: e.target.value })
                }
                placeholder="/images/gold-bars-hero.jpg or https://..."
                style={{ flex: "1 1 260px" }}
              />
            </div>
            {uploadError && (
              <small style={{ color: "#b91c1c", marginTop: "6px", display: "block" }}>
                {uploadError}
              </small>
            )}
            {(form.heroImage || form.image) && (
              <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "12px" }}>
                <img
                  src={form.heroImage || form.image}
                  alt={form.heroAlt || "Featured preview"}
                  style={{
                    width: "140px",
                    height: "84px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <small className="sa-hint">
                  Live preview of the featured image shown on /blog and the article page.
                </small>
              </div>
            )}
          </div>
          <label className="sa-field sa-col-2">
            <span>Image Alt Text (SEO &amp; Accessibility)</span>
            <input
              type="text"
              value={form.heroAlt || ""}
              onChange={(e) => setForm({ ...form, heroAlt: e.target.value, imageAlt: e.target.value })}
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

          <div className="sa-field sa-col-2">
            <div className="sa-schema-manager">
              <div style={{ marginBottom: "10px" }}>
                <strong style={{ display: "block", fontSize: "14px" }}>
                  🧩 Active Blog Schemas ({(form.customSchemas || []).length})
                </strong>
                <small className="sa-hint">
                  Customized: Existing schemas edited/deleted or new schemas added.
                </small>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                <button
                  type="button"
                  className="sa-btn sa-btn-secondary sa-btn-sm"
                  onClick={() => {
                    setForm({ ...form, customSchemas: [] });
                    setExpandedSchemaId(null);
                  }}
                >
                  ↺ Reset to Auto Defaults
                </button>
                <button
                  type="button"
                  className="sa-btn sa-btn-primary sa-btn-sm"
                  onClick={() => quickAddBlogSchema("BlogPosting")}
                >
                  + Add New Schema
                </button>
              </div>

              <div
                style={{
                  border: "1px dashed #cbd5e1",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  background: "#ffffff",
                  marginBottom: "10px",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", marginRight: "4px" }}>
                  Quick Add Template:
                </span>
                {["BlogPosting", "Article", "FAQPage", "HowTo", "Custom JSON-LD"].map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    className="sa-btn sa-btn-secondary sa-btn-sm"
                    onClick={() => quickAddBlogSchema(tpl)}
                  >
                    + {tpl}
                  </button>
                ))}
              </div>

              {(form.customSchemas || []).length === 0 && (
                <p className="sa-hint" style={{ margin: "8px 0 0" }}>
                  No custom schemas added yet. Click &ldquo;+ Add New Schema&rdquo; or any template above to add, edit, or delete JSON-LD schemas.
                </p>
              )}

              {(form.customSchemas || []).map((s, idx) => {
                let isValid = true;
                try {
                  JSON.parse(s.json);
                } catch {
                  isValid = false;
                }
                return (
                  <div key={s.id} className="sa-schema-item">
                    <div className="sa-schema-item-top">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span
                          style={{
                            background: "#0284c7",
                            color: "#ffffff",
                            borderRadius: "999px",
                            padding: "2px 9px",
                            fontSize: "11px",
                            fontWeight: 700,
                          }}
                        >
                          #{idx + 1}
                        </span>
                        <strong>{s.label}</strong>
                        <em
                          style={{
                            fontStyle: "normal",
                            background: isValid ? "#dcfce7" : "#fee2e2",
                            color: isValid ? "#166534" : "#991b1b",
                            borderRadius: "999px",
                            padding: "2px 8px",
                            fontSize: "11px",
                            fontWeight: 600,
                          }}
                        >
                          {isValid ? "✓ Valid" : "✗ Invalid JSON"}
                        </em>
                      </span>
                      <div className="sa-row-actions">
                        <button
                          type="button"
                          className="sa-btn sa-btn-secondary sa-btn-sm"
                          onClick={() =>
                            setExpandedSchemaId(expandedSchemaId === s.id ? null : s.id)
                          }
                        >
                          {expandedSchemaId === s.id ? "▲ Close Editor" : "✏️ Edit Schema"}
                        </button>
                        <button
                          type="button"
                          className="sa-btn sa-btn-danger sa-btn-sm"
                          onClick={() =>
                            setForm({
                              ...form,
                              customSchemas: (form.customSchemas || []).filter(
                                (x) => x.id !== s.id,
                              ),
                            })
                          }
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                    {expandedSchemaId === s.id && (
                      <div style={{ marginTop: "8px", display: "grid", gap: "8px" }}>
                        <input
                          type="text"
                          value={s.label}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              customSchemas: (form.customSchemas || []).map((x) =>
                                x.id === s.id ? { ...x, label: e.target.value } : x,
                              ),
                            })
                          }
                          placeholder="Schema Label (e.g. FAQPage Schema)"
                        />
                        <textarea
                          rows={6}
                          className="sa-code-area mono"
                          value={s.json}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              customSchemas: (form.customSchemas || []).map((x) =>
                                x.id === s.id ? { ...x, json: e.target.value } : x,
                              ),
                            })
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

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
              placeholder={form.heroImage || form.image || "/images/gold-bars-hero.jpg"}
            />
          </label>

          <label className="sa-field sa-col-2">
            <span>
              OpenGraph Description (OG:Description) (
              {(form.ogDescription || form.seoDescription || form.excerpt).length} / 155 chars)
            </span>
            <textarea
              rows={2}
              value={form.ogDescription || ""}
              onChange={(e) => setForm({ ...form, ogDescription: e.target.value })}
              placeholder={form.seoDescription || form.excerpt || "Social share description..."}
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

      {/* 5. Bottom CTA Strip */}
      <div className="sa-card">
        <h2 className="sa-card-title">5. Bottom CTA Strip (Blog Detail Page)</h2>
        <div className="sa-form-grid">
          <label className="sa-field sa-col-2">
            <span>Strip Title</span>
            <input
              type="text"
              value={form.ctaTitle ?? ""}
              onChange={(e) => setForm({ ...form, ctaTitle: e.target.value })}
              placeholder="Curious what your gold is worth today?"
            />
          </label>

          <label className="sa-field sa-col-2">
            <span>Strip Description / Content</span>
            <textarea
              rows={2}
              value={form.ctaDescription ?? ""}
              onChange={(e) => setForm({ ...form, ctaDescription: e.target.value })}
              placeholder="Run our live scrap gold calculator in seconds with exact karat purity and buyer offer comparison."
            />
          </label>

          <label className="sa-field">
            <span>CTA Button Text</span>
            <input
              type="text"
              value={form.ctaButtonText ?? ""}
              onChange={(e) => setForm({ ...form, ctaButtonText: e.target.value })}
              placeholder="Try the Calculator →"
            />
          </label>

          <label className="sa-field">
            <span>CTA Button Link</span>
            <input
              type="text"
              value={form.ctaButtonLink ?? ""}
              onChange={(e) => setForm({ ...form, ctaButtonLink: e.target.value })}
              placeholder="/#calculator or https://..."
            />
          </label>
        </div>
      </div>
    </form>
  );
}
