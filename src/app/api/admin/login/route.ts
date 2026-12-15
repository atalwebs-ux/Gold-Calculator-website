import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body?.username ?? "").trim();
    const password = String(body?.password ?? "");

    if (username === "admin" && password === "admin123") {
      return NextResponse.json({ ok: true, user: "admin" });
    }

    return NextResponse.json(
      { ok: false, error: "Invalid username or password." },
      { status: 401 },
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
