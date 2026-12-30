"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CTA_LIMITS,
  DEFAULT_CTA_STRIP_DATA,
  type CtaStripData,
} from "./CtaStripTypes";

const QUICK_LINKS = [
  { label: "Calculator", url: "/#calculator" },
  { label: "Home", url: "/" },
  { label: "How It Works", url: "/how-it-works" },
  { label: "Blog", url: "/blog" },
  { label: "FAQ", url: "/faq" },
  { label: "About", url: "/about" },
];

export default function CtaStripModal({
  open,
  initialData,
  onClose,
  onSubmit,
}: {
  open: boolean;
  initialData: CtaStripData | null;
  onClose: () => void;
  onSubmit: (data: CtaStripData) => void;
}) {
  const [title, setTitle] = useState(DEFAULT_CTA_STRIP_DATA.ctaTitle);
  const [description, setDescription] = useState(DEFAULT_CTA_STRIP_DATA.ctaDescription);
  const [buttonText, setButtonText] = useState(DEFAULT_CTA_STRIP_DATA.ctaButtonText);
  const [buttonUrl, setButtonUrl] = useState(DEFAULT_CTA_STRIP_DATA.ctaButtonUrl);
  const [newTab, setNewTab] = useState(false);

  useEffect(() => {
    if (!open) return;
    const base = initialData ?? DEFAULT_CTA_STRIP_DATA;
    setTitle(base.ctaTitle);
    setDescription(base.ctaDescription);
    setButtonText(base.ctaButtonText);
    setButtonUrl(base.ctaButtonUrl);
    setNewTab(Boolean(base.ctaNewTab));
  }, [open, initialData]);

  if (!open || typeof document === "undefined") return null;

  const isEditing = Boolean(initialData);

  const handleSave = () => {
    onSubmit({
      ctaTitle: title.trim() || DEFAULT_CTA_STRIP_DATA.ctaTitle,
      ctaDescription: description.trim(),
      ctaButtonText: buttonText.trim() || DEFAULT_CTA_STRIP_DATA.ctaButtonText,
      ctaButtonUrl: buttonUrl.trim() || "/#calculator",
      ctaNewTab: newTab,
    });
  };

  return createPortal(
    <div className="sa-modal-backdrop" role="dialog" aria-modal="true" aria-label="Insert or Edit CTA Strip">
      <div className="sa-modal" style={{ maxWidth: "600px" }}>
        <div className="sa-modal-head">
          <div>
            <h2>{isEditing ? "✏️ Edit Inline CTA Strip" : "📣 Insert Inline CTA Strip"}</h2>
            <p className="sa-subtitle" style={{ margin: "2px 0 0" }}>
              Add a call-to-action banner inside the article body (never appears in Table of Contents).
            </p>
          </div>
          <button type="button" className="sa-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="sa-modal-body">
          <div className="sa-form-grid">
            <label className="sa-field sa-col-2">
              <span>
                CTA Title ({title.length} / {CTA_LIMITS.title})
              </span>
              <input
                type="text"
                maxLength={CTA_LIMITS.title}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Curious what your gold is worth today?"
              />
            </label>

            <label className="sa-field sa-col-2">
              <span>
                CTA Description ({description.length} / {CTA_LIMITS.description})
              </span>
              <textarea
                rows={2}
                maxLength={CTA_LIMITS.description}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Run our live scrap gold calculator in seconds..."
              />
            </label>

            <label className="sa-field">
              <span>
                Button Text ({buttonText.length} / {CTA_LIMITS.buttonText})
              </span>
              <input
                type="text"
                maxLength={CTA_LIMITS.buttonText}
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                placeholder="Try the Calculator →"
              />
            </label>

            <label className="sa-field">
              <span>Button URL</span>
              <input
                type="text"
                maxLength={CTA_LIMITS.buttonUrl}
                value={buttonUrl}
                onChange={(e) => setButtonUrl(e.target.value)}
                placeholder="/#calculator or https://..."
              />
            </label>

            <div className="sa-field sa-col-2">
              <span>Quick Links</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {QUICK_LINKS.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    className="sa-btn sa-btn-secondary sa-btn-sm"
                    onClick={() => setButtonUrl(item.url)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <label
              className="sa-col-2"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={newTab}
                onChange={(e) => setNewTab(e.target.checked)}
              />
              Open link in new tab
            </label>
          </div>
        </div>

        <div className="sa-modal-foot">
          <button type="button" className="sa-btn sa-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="sa-btn sa-btn-primary" onClick={handleSave}>
            {isEditing ? "Update CTA Strip" : "Insert CTA Strip"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
