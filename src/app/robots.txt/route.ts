import { NextResponse } from "next/server";

const USER_AGENTS = [
  "*",
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "Slurp",
  "Baiduspider",
  "YandexBot",
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "Google-Extended",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Applebot-Extended",
  "cohere-ai",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  "Bytespider",
  "CCBot",
  "Diffbot",
  "Amazonbot",
];

export async function GET() {
  const blocks = USER_AGENTS.map((agent) => {
    const lines = [
      `User-Agent: ${agent}`,
      "Allow: /",
      "Allow: /uploads/",
      "Allow: /_next/static/",
      "Disallow: /admin",
      "Disallow: /admin/",
      "Disallow: /api/",
    ];
    if (agent === "*") {
      lines.push("Content-Signal: search=yes, ai-train=no");
    }
    return lines.join("\n");
  });

  const body = `${blocks.join("\n\n")}

Host: https://scrapgoldcalculatorusa.com
Sitemap: https://scrapgoldcalculatorusa.com/sitemap.xml
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
