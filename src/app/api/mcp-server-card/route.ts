import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      serverInfo: {
        name: "scrap-gold-calculator",
        version: "1.0.0",
        title: "Scrap Gold Calculator MCP Server",
      },
      endpoint: "https://scrapgoldcalculatorusa.com/api/gold-price",
      capabilities: {
        tools: {
          listChanged: false,
        },
        resources: {
          subscribe: false,
          listChanged: false,
        },
      },
      tools: [
        {
          name: "get_live_gold_spot_price",
          description:
            "Fetch live XAU/USD gold spot price per troy ounce and 10K-24K per-gram rates.",
        },
        {
          name: "calculate_scrap_gold_value",
          description:
            "Calculate scrap gold melt value and expected buyer payout range from weight, unit (g, dwt, oz), and karat (10, 14, 18, 22, 24).",
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
