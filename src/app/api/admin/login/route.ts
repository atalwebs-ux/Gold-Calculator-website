import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const expectedUsername = process.env.ADMIN_USERNAME?.trim();
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (!expectedUsername || !expectedPassword) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Admin credentials are not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in environment variables.",
        },
        { status: 500 },
      );
    }

    const body = await request.json();
    const username = String(body?.username ?? "").trim();
    const password = String(body?.password ?? "");

    if (username === expectedUsername && password === expectedPassword) {
      return NextResponse.json({ ok: true, user: expectedUsername });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid username or password." },
      { status: 401 },
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
