export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: "Purity Basics" | "Selling Strategy" | "Market Literacy" | "Jewelry Care";
  readTime: string;
  date: string;
  author: string;
  excerpt: string;
  content: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface SeoPageConfig {
  path: string;
  label: string;
  title: string;
  description: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: "1",
    slug: "how-to-read-gold-hallmarks",
    title: "How to Read Gold Hallmarks: 417, 585, 750, and 999 Explained",
    category: "Purity Basics",
    readTime: "4 min read",
    date: "Dec 10, 2026",
    author: "GoldWorth Editorial",
    excerpt:
      "Learn where to find karat stamps on rings, chains, and clasps—and how to spot plated marks like GP or GF before you sell.",
    content: [
      "Every solid gold piece sold in the US or Europe typically carries a fineness stamp or karat mark. Understanding these numbers prevents you from underpricing 18K jewelry or mistaking gold-plated items for solid gold.",
      "Common solid gold marks include 10K (417 = 41.7% pure gold), 14K (585 = 58.5% pure gold), 18K (750 = 75.0% pure gold), 22K (916 = 91.6% pure gold), and 24K (999 = 99.9% pure gold).",
      "Be cautious of stamps such as GP (Gold Plated), GF (Gold Filled), HGE (Heavy Gold Electroplate), and 925 (Sterling Silver). These contain minimal or zero solid gold melt value.",
    ],
    seoTitle: "How to Read Gold Hallmarks (417, 585, 750, 999) | GoldWorth",
    seoDescription:
      "Decode gold jewelry stamps and hallmarks accurately before calculating scrap melt value.",
  },
  {
    id: "2",
    slug: "melt-value-vs-buyer-payout",
    title: "Melt Value vs. Buyer Payout: Why Offers Differ by 10% to 30%",
    category: "Selling Strategy",
    readTime: "5 min read",
    date: "Dec 06, 2026",
    author: "GoldWorth Editorial",
    excerpt:
      "Understand refining fees, assay testing, and dealer margins so you can negotiate closer to 85%–90% of true melt value.",
    content: [
      "Melt value represents 100% of the pure gold content inside your item multiplied by the live spot price per gram. No buyer pays 100% of melt value because they incur refining, assaying, insurance, and operating costs.",
      "Direct precious-metal refiners and reputable bullion dealers typically pay 80% to 95% of melt value. Local jewelers often range from 75% to 85%, while pawn shops may offer 50% to 70%.",
      "Always separate your jewelry by karat before requesting quotes. Mixed lots weighed together are frequently priced at the lowest karat in the pile.",
    ],
    seoTitle: "Melt Value vs Buyer Payout Explained | GoldWorth",
    seoDescription:
      "Learn why scrap gold buyers pay a percentage of melt value and how to compare offers.",
  },
  {
    id: "3",
    slug: "grams-vs-pennyweight-vs-troy-ounces",
    title: "Grams vs. Pennyweight (DWT) vs. Troy Ounces: Unit Conversion Guide",
    category: "Market Literacy",
    readTime: "3 min read",
    date: "Dec 01, 2026",
    author: "GoldWorth Editorial",
    excerpt:
      "Precious metals use troy weights, not kitchen ounces. Here is the exact math dealers use at the counter.",
    content: [
      "Unlike everyday food or postal scales that use avoirdupois ounces (28.35 grams), gold is traded globally in troy ounces (31.1035 grams).",
      "Many US jewelers and pawn shops weigh scrap gold in pennyweights (DWT). One troy ounce equals exactly 20 pennyweights, meaning 1 DWT = 1.55517 grams.",
      "If a buyer quotes a price per DWT, multiply that number by 20 and compare it against the live troy ounce melt value to verify the payout percentage.",
    ],
    seoTitle: "Grams, Pennyweight (DWT), and Troy Ounce Gold Conversions | GoldWorth",
    seoDescription:
      "Convert grams, DWT, and troy ounces accurately when weighing scrap gold.",
  },
  {
    id: "4",
    slug: "preparing-broken-jewelry-for-sale",
    title: "Preparing Broken Gold Jewelry & Gemstones Before Visiting a Buyer",
    category: "Jewelry Care",
    readTime: "4 min read",
    date: "Nov 25, 2026",
    author: "GoldWorth Editorial",
    excerpt:
      "Should you remove diamonds or stones before selling scrap gold? Follow this step-by-step checklist.",
    content: [
      "Scrap gold buyers only pay for the metal weight—not gemstones—unless the piece has independent estate or designer resale value.",
      "If a ring holds a valuable diamond or heirloom stone, ask a local jeweler to remove it before you sell the gold setting for scrap.",
      "Weigh each karat group on a 0.01g digital scale at home and use our Buyer Offer Comparison tool to benchmark at least three quotes.",
    ],
    seoTitle: "How to Prepare Broken Gold Jewelry for Sale | GoldWorth",
    seoDescription:
      "Step-by-step checklist for sorting, weighing, and selling broken gold jewelry.",
  },
  {
    id: "5",
    slug: "white-rose-yellow-gold-value",
    title: "Does White Gold or Rose Gold Pay Less Than Yellow Gold?",
    category: "Purity Basics",
    readTime: "3 min read",
    date: "Nov 18, 2026",
    author: "GoldWorth Editorial",
    excerpt:
      "Color comes from the alloy metals, not the gold content. Compare 14K yellow, white, and rose gold melt values.",
    content: [
      "14K yellow gold, 14K white gold, and 14K rose gold all contain the exact same 58.5% pure gold by weight.",
      "The remaining 41.5% consists of different alloy metals: copper and silver for yellow gold, palladium or nickel for white gold, and higher copper ratios for rose gold.",
      "Because scrap payouts are based strictly on pure gold content, color does not lower your melt value.",
    ],
    seoTitle: "White Gold vs Rose Gold vs Yellow Gold Scrap Value | GoldWorth",
    seoDescription:
      "Find out whether gold color affects scrap melt value across 10K, 14K, and 18K jewelry.",
  },
  {
    id: "6",
    slug: "five-red-flags-when-selling-gold",
    title: "5 Red Flags to Avoid When Selling Scrap Gold Locally or Online",
    category: "Selling Strategy",
    readTime: "5 min read",
    date: "Nov 12, 2026",
    author: "GoldWorth Editorial",
    excerpt:
      "Spot uncalibrated scales, blended-karat pricing, and hidden assay fees before handing over your gold.",
    content: [
      "Never accept an offer from a buyer who weighs your gold out of sight or refuses to state the exact gram weight and karat breakdown.",
      "Watch out for 'blended' offers where 10K, 14K, and 18K pieces are weighed together and priced as 10K.",
      "For mail-in refiners, confirm return shipping and insurance terms in writing before mailing your items.",
    ],
    seoTitle: "5 Red Flags When Selling Scrap Gold | GoldWorth",
    seoDescription:
      "Protect yourself from lowball offers, blended karat pricing, and hidden fees.",
  },
];

export const DEFAULT_SEO_PAGES: SeoPageConfig[] = [
  {
    path: "/",
    label: "Home (Calculator)",
    title: "Scrap Gold Calculator USA | Live Gold Value Estimate",
    description:
      "Calculate your scrap gold value instantly with live gold prices, exact unit conversion, karat comparisons, and buyer offer tracking.",
  },
  {
    path: "/about-us",
    label: "About Us",
    title: "About GoldWorth | Independent Scrap Gold Benchmark",
    description:
      "Learn how GoldWorth delivers transparent scrap gold melt values and buyer payout benchmarks.",
  },
  {
    path: "/how-it-works",
    label: "How It Works",
    title: "How It Works | Scrap Gold Math & Methodology | GoldWorth",
    description:
      "See the exact troy-ounce to gram conversion and karat purity formula behind our calculator.",
  },
  {
    path: "/blog",
    label: "Blog & Guides",
    title: "Gold Guides & Selling Resources | GoldWorth",
    description:
      "Read practical guides on reading gold hallmarks, comparing buyer offers, and maximizing scrap gold payouts.",
  },
  {
    path: "/faq",
    label: "FAQ",
    title: "Frequently Asked Questions | GoldWorth",
    description:
      "Answers to common questions about gold purity, melt value, gemstones, and buyer payouts.",
  },
  {
    path: "/contact-us",
    label: "Contact Us",
    title: "Contact Us | GoldWorth",
    description:
      "Send questions, feedback, or partnership inquiries to the GoldWorth team.",
  },
];
