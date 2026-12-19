import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_BLOG_POSTS, DEFAULT_FAQS } from "@/data/siteData";

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path") || "/";

  let markdown = "";

  if (path === "/about") {
    markdown = `# About Our Scrap Gold Calculator

With a focus on clear calculations and straightforward information, our gold scrap calculator helps you explore gold melt values and compare potential buyer offers before making a selling decision.

## Our Mission
Empower everyday jewelry owners and gold sellers with quick, easy-to-understand estimates of their gold's melt value using current spot prices and standard purity calculations.

## 3 Easy Steps
1. **Type in the weight of Your Gold** (grams, DWT, or troy ounces)
2. **Select your gold's purity** (10K, 14K, 18K, 22K, or 24K)
3. **Compute and compare the value of gold**
`;
  } else if (path === "/how-it-works") {
    markdown = `# How Our Scrap Gold Calculator Works?

Our scrap gold calculator estimates the melt value of your gold based on its weight, karat purity, and the current 24K gold market price.

## Formula
\`Gold Value = Weight (g) × Purity × 24K Price / g\`

- **Grams (g)**: × 1.00000
- **Pennyweight (DWT)**: × 1.55517384 g
- **Troy Ounce (oz t)**: × 31.1034768 g
- **Purities**: 10K (41.7%), 14K (58.5%), 18K (75.0%), 22K (91.6%), 24K (99.9%)
`;
  } else if (path === "/faq") {
    markdown = `# Frequently Asked Questions

${DEFAULT_FAQS.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}
`;
  } else if (path === "/blog") {
    markdown = `# Smarter Gold Selling Guides

${DEFAULT_BLOG_POSTS.map(
  (p) => `- [${p.title}](https://scrapgoldcalculatorusa.com/blog/${p.slug}) (${p.category} · ${p.readTime})\n  ${p.excerpt}`,
).join("\n\n")}
`;
  } else {
    markdown = `# Scrap Gold Calculator: Know Your Gold's Worth

Get a quick and clear estimate of your scrap gold value using live XAU/USD gold prices.

## Supported Options
- **Gold Purities**: 10K (41.7%), 14K (58.5%), 18K (75.0%), 22K (91.6%), 24K (99.9%)
- **Weight Units**: Grams (g), Pennyweight (DWT), Troy Ounces (oz)
- **Live Gold Spot API**: \`/api/gold-price\`
- **Expected Buyer Payout Range**: Typically 75%–90% of melt value

## Formula
\`MELT VALUE = WEIGHT (G) × PURITY (%) × 24K PRICE PER GRAM\`

## Key Links
- [How It Works](https://scrapgoldcalculatorusa.com/how-it-works)
- [About](https://scrapgoldcalculatorusa.com/about)
- [Blog & Gold Guides](https://scrapgoldcalculatorusa.com/blog)
- [FAQ](https://scrapgoldcalculatorusa.com/faq)
- [Contact Us](https://scrapgoldcalculatorusa.com/contact-us)
`;
  }

  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
    },
  });
}
