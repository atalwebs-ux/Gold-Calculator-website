import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const FALLBACK_SPOT = 2387.4;

export async function GET() {
  const checkedAt = new Date().toISOString();

  try {
    const response = await fetch("https://api.gold-api.com/price/XAU", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      throw new Error(`Upstream status ${response.status}`);
    }

    const data = await response.json();
    const price = Number(data?.price);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Invalid spot price payload");
    }

    const updatedAt =
      typeof data?.updatedAt === "string" && !Number.isNaN(Date.parse(data.updatedAt))
        ? new Date(data.updatedAt).toISOString()
        : checkedAt;

    return NextResponse.json({
      price,
      currency: "USD",
      unit: "troy_oz",
      status: "live",
      source: "gold-api.com (XAU/USD)",
      updatedAt,
      checkedAt,
    });
  } catch {
    return NextResponse.json({
      price: FALLBACK_SPOT,
      currency: "USD",
      unit: "troy_oz",
      status: "reference",
      source: "Offline market reference",
      updatedAt: checkedAt,
      checkedAt,
    });
  }
}
