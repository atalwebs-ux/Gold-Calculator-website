import { NextResponse } from "next/server";

export async function GET() {
  const body = `# Scrap Gold Calculator

> Instant, transparent scrap gold melt value calculator using live XAU/USD market prices, supporting 10K, 14K, 18K, 22K, and 24K gold in grams, pennyweight (DWT), and troy ounces.

## Key Pages
- [Home & Calculator](https://scrapgoldcalculatorusa.com/): Live scrap gold calculator, Today's Gold Prices in the USA, purity guide, and FAQ.
- [How It Works](https://scrapgoldcalculatorusa.com/how-it-works): Exact troy-ounce to gram conversions, gold value formula, and methodology FAQ.
- [About](https://scrapgoldcalculatorusa.com/about): Mission, independent valuation principles, and 3-step overview.
- [Blog & Gold Guides](https://scrapgoldcalculatorusa.com/blog): Guides on reading gold hallmarks, unit conversions, and selling scrap gold.
- [FAQ](https://scrapgoldcalculatorusa.com/faq): Answers to common questions about weighing, hallmarks, and payouts.
- [Contact Us](https://scrapgoldcalculatorusa.com/contact-us): Feedback and support inquiries.

## Live Data & Agent Endpoints
- [Live Gold Price API](https://scrapgoldcalculatorusa.com/api/gold-price): JSON endpoint returning live XAU/USD spot price and verified timestamps.
- [MCP Server Card](https://scrapgoldcalculatorusa.com/.well-known/mcp/server-card.json): Machine-readable MCP capabilities.
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
