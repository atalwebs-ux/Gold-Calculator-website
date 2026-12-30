export interface CtaStripData {
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonText: string;
  ctaButtonUrl: string;
  ctaNewTab: boolean;
}

export const CTA_LIMITS = {
  title: 100,
  description: 260,
  buttonText: 45,
  buttonUrl: 300,
} as const;

export const DEFAULT_CTA_STRIP_DATA: CtaStripData = {
  ctaTitle: "Curious what your gold is worth today?",
  ctaDescription:
    "Run our live scrap gold calculator in seconds with 10K–24K purity math and real-time spot prices.",
  ctaButtonText: "Try the Calculator →",
  ctaButtonUrl: "/#calculator",
  ctaNewTab: false,
};

export function sanitizeCtaUrl(raw?: string): string {
  const trimmed = (raw || "").trim().slice(0, CTA_LIMITS.buttonUrl);
  if (!trimmed) return "/#calculator";
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // invalid URL falls back to safe default
  }
  return "/#calculator";
}

export function normalizeCtaData(input?: Partial<CtaStripData>): CtaStripData {
  return {
    ctaTitle: (input?.ctaTitle || DEFAULT_CTA_STRIP_DATA.ctaTitle)
      .trim()
      .slice(0, CTA_LIMITS.title),
    ctaDescription: (input?.ctaDescription ?? DEFAULT_CTA_STRIP_DATA.ctaDescription)
      .trim()
      .slice(0, CTA_LIMITS.description),
    ctaButtonText: (input?.ctaButtonText || DEFAULT_CTA_STRIP_DATA.ctaButtonText)
      .trim()
      .slice(0, CTA_LIMITS.buttonText),
    ctaButtonUrl: sanitizeCtaUrl(input?.ctaButtonUrl),
    ctaNewTab: Boolean(input?.ctaNewTab),
  };
}
