import { NextResponse } from "next/server";
import { ensureTables } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const subject = String(body?.subject || "General inquiry").trim();
    const message = String(body?.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json({ ok: false, error: "Missing fields" }, { status: 400 });
    }

    const id = String(body?.id || Date.now());
    const createdAt = String(body?.createdAt || new Date().toISOString());

    const pool = await ensureTables();
    if (pool) {
      await pool.query(
        "INSERT INTO gw_inquiries (id, name, email, subject, message, created_at, is_read) VALUES (?, ?, ?, ?, ?, ?, 0)",
        [id, name, email, subject, message, createdAt],
      );
    }

    return NextResponse.json({ ok: true, persisted: Boolean(pool), id });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save message" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "");
    const read = Boolean(body?.read);
    if (!id) return NextResponse.json({ ok: false }, { status: 400 });

    const pool = await ensureTables();
    if (pool) {
      await pool.query("UPDATE gw_inquiries SET is_read = ? WHERE id = ?", [read ? 1 : 0, id]);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = String(searchParams.get("id") || "");
    if (!id) return NextResponse.json({ ok: false }, { status: 400 });

    const pool = await ensureTables();
    if (pool) {
      await pool.query("DELETE FROM gw_inquiries WHERE id = ?", [id]);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
