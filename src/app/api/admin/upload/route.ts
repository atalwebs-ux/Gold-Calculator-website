import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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

    const safeExt = path.extname(file.name || ".png").replace(/[^a-zA-Z0-9.]/g, "") || ".png";
    const baseName = path
      .basename(file.name || "image", path.extname(file.name || ""))
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .slice(0, 40);
    const filename = `${Date.now()}-${baseName || "upload"}${safeExt}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), Buffer.from(bytes));

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch {
    return NextResponse.json(
      { error: { message: "Failed to upload image." } },
      { status: 500 },
    );
  }
}
