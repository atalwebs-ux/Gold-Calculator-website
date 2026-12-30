import { readFile } from "node:fs/promises";
import path from "node:path";
import type { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { ensureTables } from "@/lib/db";

export const dynamic = "force-dynamic";

const EXT_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const safeName = path.basename(filename || "");
  if (!safeName) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const pool = await ensureTables();
    if (pool) {
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT mime_type, data FROM gw_uploads WHERE filename = ? LIMIT 1",
        [safeName],
      );
      const row = rows[0] as { mime_type?: string; data?: Buffer } | undefined;
      if (row?.data) {
        return new NextResponse(new Uint8Array(row.data), {
          headers: {
            "Content-Type": row.mime_type || "image/png",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    }
  } catch {
    // Fallback to disk below
  }

  try {
    const diskPath = path.join(process.cwd(), "public", "uploads", safeName);
    const bytes = await readFile(diskPath);
    const ext = path.extname(safeName).toLowerCase();
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": EXT_TO_MIME[ext] || "image/png",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
