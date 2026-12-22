import type { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_GLOBAL_SEO,
  DEFAULT_PAGE_SEO_FULL,
  DEFAULT_REVIEWS,
} from "@/data/siteData";
import { ensureTables } from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED_KEYS = new Set([
  "blog_posts",
  "blog_categories",
  "global_seo",
  "page_seo_full",
  "faqs",
  "reviews",
]);

export async function GET() {
  try {
    const pool = await ensureTables();
    if (!pool) {
      return NextResponse.json({
        dbConnected: false,
        posts: DEFAULT_BLOG_POSTS,
        categories: DEFAULT_CATEGORIES,
        globalSeo: DEFAULT_GLOBAL_SEO,
        pageSeo: DEFAULT_PAGE_SEO_FULL,
        faqs: DEFAULT_FAQS,
        reviews: DEFAULT_REVIEWS,
        inquiries: [],
      });
    }

    const [kvRows] = await pool.query<RowDataPacket[]>("SELECT k, v FROM gw_kv");
    const map: Record<string, unknown> = {};
    for (const row of kvRows) {
      try {
        map[String(row.k)] = JSON.parse(String(row.v));
      } catch {
        // ignore invalid json
      }
    }

    const [msgRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, subject, message, created_at, is_read FROM gw_inquiries ORDER BY created_at DESC",
    );

    return NextResponse.json({
      dbConnected: true,
      posts: Array.isArray(map.blog_posts) && map.blog_posts.length ? map.blog_posts : DEFAULT_BLOG_POSTS,
      categories:
        Array.isArray(map.blog_categories) && map.blog_categories.length
          ? map.blog_categories
          : DEFAULT_CATEGORIES,
      globalSeo: map.global_seo || DEFAULT_GLOBAL_SEO,
      pageSeo:
        Array.isArray(map.page_seo_full) && map.page_seo_full.length
          ? map.page_seo_full
          : DEFAULT_PAGE_SEO_FULL,
      faqs: Array.isArray(map.faqs) && map.faqs.length ? map.faqs : DEFAULT_FAQS,
      reviews: Array.isArray(map.reviews) && map.reviews.length ? map.reviews : DEFAULT_REVIEWS,
      inquiries: msgRows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        email: String(r.email),
        subject: String(r.subject),
        message: String(r.message),
        createdAt: String(r.created_at),
        read: Boolean(r.is_read),
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        dbConnected: false,
        error: err instanceof Error ? err.message : "Database error",
        posts: DEFAULT_BLOG_POSTS,
        categories: DEFAULT_CATEGORIES,
        globalSeo: DEFAULT_GLOBAL_SEO,
        pageSeo: DEFAULT_PAGE_SEO_FULL,
        faqs: DEFAULT_FAQS,
        reviews: DEFAULT_REVIEWS,
        inquiries: [],
      },
      { status: 200 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const key = String(body?.key || "");
    if (!ALLOWED_KEYS.has(key)) {
      return NextResponse.json({ ok: false, error: "Invalid key" }, { status: 400 });
    }

    const pool = await ensureTables();
    if (!pool) {
      return NextResponse.json({ ok: true, persisted: false });
    }

    const serialized = JSON.stringify(body?.value ?? null);
    await pool.query(
      "INSERT INTO gw_kv (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)",
      [key, serialized],
    );

    return NextResponse.json({ ok: true, persisted: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Save failed" },
      { status: 500 },
    );
  }
}
