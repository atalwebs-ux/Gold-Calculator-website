import type { Metadata } from "next";
import type { RowDataPacket } from "mysql2";
import {
  DEFAULT_GLOBAL_SEO,
  DEFAULT_PAGE_SEO_FULL,
  type GlobalSeoConfig,
  type PageSeoFull,
} from "@/data/siteData";
import { getPool } from "@/lib/db";

export async function loadSeoConfig(): Promise<{
  globalSeo: GlobalSeoConfig;
  pageSeoList: PageSeoFull[];
}> {
  let globalSeo: GlobalSeoConfig = DEFAULT_GLOBAL_SEO;
  let pageSeoList: PageSeoFull[] = DEFAULT_PAGE_SEO_FULL;

  try {
    const pool = getPool();
    if (pool) {
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT k, v FROM gw_kv WHERE k IN ('global_seo', 'page_seo_full')",
      );
      for (const row of rows) {
        try {
          const parsed = JSON.parse(String(row.v));
          if (row.k === "global_seo" && parsed && typeof parsed === "object") {
            globalSeo = { ...DEFAULT_GLOBAL_SEO, ...parsed };
          }
          if (row.k === "page_seo_full" && Array.isArray(parsed) && parsed.length > 0) {
            pageSeoList = parsed;
          }
        } catch {
          // ignore malformed JSON
        }
      }
    }
  } catch {
    // fallback to defaults
  }

  return { globalSeo, pageSeoList };
}

export async function getDynamicPageMetadata(
  path: string,
  fallback: { title: string; description: string },
): Promise<Metadata> {
  const { globalSeo, pageSeoList } = await loadSeoConfig();
  const page = pageSeoList.find((p) => p.path === path);

  const title = page?.title?.trim() || fallback.title;
  const description = page?.description?.trim() || fallback.description;
  const canonical = page?.canonical?.trim() || path;
  const robotsStr = (page?.robots || globalSeo.robotsDirective || "index, follow").toLowerCase();
  const shouldIndex = !robotsStr.includes("noindex");
  const shouldFollow = !robotsStr.includes("nofollow");

  const ogTitle = page?.ogTitle?.trim() || title;
  const ogDescription = page?.ogDescription?.trim() || description;
  const ogImage = page?.ogImage?.trim() || globalSeo.defaultOgImage || "/favicon.png";

  const keywords = page?.keywords
    ? page.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : undefined;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: {
      index: shouldIndex,
      follow: shouldFollow,
      googleBot: {
        index: shouldIndex,
        follow: shouldFollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      images: ogImage ? [{ url: ogImage }] : undefined,
      type: "website",
    },
    verification: globalSeo.gscVerification?.trim()
      ? { google: globalSeo.gscVerification.trim() }
      : undefined,
  };
}
