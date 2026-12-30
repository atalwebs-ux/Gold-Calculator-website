import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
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

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = (formData.get("upload") || formData.get("file")) as File | null;

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: { message: "No image file provided." } }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: { message: "Image exceeds 8 MB limit." } },
        { status: 400 },
      );
    }

    const safeExt =
      path.extname(file.name || ".png").toLowerCase().replace(/[^a-z0-9.]/g, "") || ".png";
    const baseName = path
      .basename(file.name || "image", path.extname(file.name || ""))
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .slice(0, 40);
    const filename = `${Date.now()}-${baseName || "upload"}${safeExt}`;
    const mimeType = file.type || EXT_TO_MIME[safeExt] || "image/png";
    const buffer = Buffer.from(bytes);

    const pool = await ensureTables();
    if (pool) {
      await pool.query(
        "INSERT INTO gw_uploads (filename, mime_type, data) VALUES (?, ?, ?)",
        [filename, mimeType, buffer],
      );
      return NextResponse.json({ url: `/api/uploads/${filename}`, persisted: "mysql" });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}`, persisted: "disk" });
  } catch {
    return NextResponse.json(
      { error: { message: "Failed to upload image." } },
      { status: 500 },
    );
  }
}
