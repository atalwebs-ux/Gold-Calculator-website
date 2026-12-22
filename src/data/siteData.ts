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
  htmlContent?: string;
  image?: string;
  imageAlt?: string;
  seoTitle: string;
  seoDescription: string;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaButtonText?: string;
  ctaButtonLink?: string;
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
    author: "Scrap Gold Calculator Editorial",
    excerpt:
      "Learn where to find karat stamps on rings, chains, and clasps—and how to spot plated marks like GP or GF before you sell.",
    image: "/images/gold-hallmarks-purity.jpg",
    imageAlt: "10K to 24K gold jewelry and bullion purity comparison",
    content: [
      "Every solid gold piece sold in the US or Europe typically carries a fineness stamp or karat mark. Understanding these numbers prevents you from underpricing 18K jewelry or mistaking gold-plated items for solid gold.",
      "Common solid gold marks include 10K (417 = 41.7% pure gold), 14K (585 = 58.5% pure gold), 18K (750 = 75.0% pure gold), 22K (916 = 91.6% pure gold), and 24K (999 = 99.9% pure gold).",
      "Be cautious of stamps such as GP (Gold Plated), GF (Gold Filled), HGE (Heavy Gold Electroplate), and RGP (Rolled Gold Plate). These contain minimal or zero solid gold melt value.",
    ],
    seoTitle: "How to Read Gold Hallmarks (417, 585, 750, 999) | Scrap Gold Calculator",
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
    author: "Scrap Gold Calculator Editorial",
    excerpt:
      "Understand refining fees, assay testing, and dealer margins so you can negotiate closer to 85%–90% of true melt value.",
    image: "/images/gold-cash-payout.jpg",
    imageAlt: "US dollar cash payout representing scrap gold buyer offer",
    content: [
      "Melt value represents 100% of the pure gold content inside your item multiplied by the live spot price per gram. No buyer pays 100% of melt value because they incur refining, assaying, insurance, and operating costs.",
      "Direct gold refiners and reputable bullion dealers typically pay 80% to 95% of melt value. Local jewelers often range from 75% to 85%, while pawn shops may offer 50% to 70%.",
      "Always separate your jewelry by karat before requesting quotes. Mixed lots weighed together are frequently priced at the lowest karat in the pile.",
    ],
    seoTitle: "Melt Value vs Buyer Payout Explained | Scrap Gold Calculator",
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
    author: "Scrap Gold Calculator Editorial",
    excerpt:
      "Gold is weighed in troy units, not kitchen ounces. Here is the exact math dealers use at the counter.",
    image: "/images/gold-bars-hero.jpg",
    imageAlt: "24K 999.9 fine gold bullion bars stacked neatly",
    content: [
      "Unlike everyday food or postal scales that use avoirdupois ounces (28.35 grams), gold is traded globally in troy ounces (31.1035 grams).",
      "Many US jewelers and pawn shops weigh scrap gold in pennyweights (DWT). One troy ounce equals exactly 20 pennyweights, meaning 1 DWT = 1.55517 grams.",
      "If a buyer quotes a price per DWT, multiply that number by 20 and compare it against the live troy ounce melt value to verify the payout percentage.",
    ],
    seoTitle: "Grams, Pennyweight (DWT), and Troy Ounce Gold Conversions | Scrap Gold Calculator",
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
    author: "Scrap Gold Calculator Editorial",
    excerpt:
      "Should you remove diamonds or stones before selling scrap gold? Follow this step-by-step checklist.",
    image: "/images/gold-scale-weighing.jpg",
    imageAlt: "Gold rings and curb chain weighed on a digital jeweler scale",
    content: [
      "Scrap gold buyers only pay for the metal weight—not gemstones—unless the piece has independent estate or designer resale value.",
      "If a ring holds a valuable diamond or heirloom stone, ask a local jeweler to remove it before you sell the gold setting for scrap.",
      "Weigh each karat group on a 0.01g digital scale at home and use our Buyer Offer Comparison tool to benchmark at least three quotes.",
    ],
    seoTitle: "How to Prepare Broken Gold Jewelry for Sale | Scrap Gold Calculator",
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
    author: "Scrap Gold Calculator Editorial",
    excerpt:
      "Color comes from the alloy metals, not the gold content. Compare 14K yellow, white, and rose gold melt values.",
    image: "/images/gold-hallmarks-purity.jpg",
    imageAlt: "Comparison of gold tones from 10K to 24K purity",
    content: [
      "14K yellow gold, 14K white gold, and 14K rose gold all contain the exact same 58.5% pure gold by weight.",
      "The remaining 41.5% consists of goldsmith alloys tailored for yellow, white, or rose gold finishes.",
      "Because scrap payouts are based strictly on pure gold content, color does not lower your melt value.",
    ],
    seoTitle: "White Gold vs Rose Gold vs Yellow Gold Scrap Value | Scrap Gold Calculator",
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
    author: "Scrap Gold Calculator Editorial",
    excerpt:
      "Spot uncalibrated scales, blended-karat pricing, and hidden assay fees before handing over your gold.",
    image: "/images/gold-scale-weighing.jpg",
    imageAlt: "Weighing scrap gold accurately on a digital pocket scale",
    content: [
      "Never accept an offer from a buyer who weighs your gold out of sight or refuses to state the exact gram weight and karat breakdown.",
      "Watch out for 'blended' offers where 10K, 14K, and 18K pieces are weighed together and priced as 10K.",
      "For mail-in refiners, confirm return shipping and insurance terms in writing before mailing your items.",
    ],
    seoTitle: "5 Red Flags When Selling Scrap Gold | Scrap Gold Calculator",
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
    path: "/about",
    label: "About",
    title: "About Scrap Gold Calculator | Independent Scrap Gold Benchmark",
    description:
      "Learn how Scrap Gold Calculator delivers transparent scrap gold melt values and buyer payout benchmarks.",
  },
  {
    path: "/how-it-works",
    label: "How It Works",
    title: "How It Works | Scrap Gold Math & Methodology | Scrap Gold Calculator",
    description:
      "See the exact troy-ounce to gram conversion and karat purity formula behind our calculator.",
  },
  {
    path: "/blog",
    label: "Blog & Guides",
    title: "Gold Guides & Selling Resources | Scrap Gold Calculator",
    description:
      "Read practical guides on reading gold hallmarks, comparing buyer offers, and maximizing scrap gold payouts.",
  },
  {
    path: "/faq",
    label: "FAQ",
    title: "Frequently Asked Questions | Scrap Gold Calculator",
    description:
      "Answers to common questions about gold purity, melt value, gemstones, and buyer payouts.",
  },
  {
    path: "/contact-us",
    label: "Contact Us",
    title: "Contact Us | Scrap Gold Calculator",
    description:
      "Send questions, feedback, or partnership inquiries to the Scrap Gold Calculator team.",
  },
];


export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  status: "approved" | "pending" | "rejected";
}

export interface GlobalSeoConfig {
  siteName: string;
  titleTemplate: string;
  defaultTitle: string;
  defaultDescription: string;
  canonicalBaseUrl: string;
  defaultOgImage: string;
  twitterHandle: string;
  twitterCardType: "summary_large_image" | "summary";
  robotsDirective: string;
  gscVerification: string;
  ga4Id: string;
  customSchemaJson?: string;
}

export interface PageSeoFull extends SeoPageConfig {
  h1: string;
  keywords: string;
  canonical: string;
  robots: string;
  schemaType: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogAlt: string;
  customSchemas: { id: string; label: string; json: string }[];
}

export const DEFAULT_CATEGORIES = [
  "Purity Basics",
  "Selling Strategy",
  "Market Literacy",
  "Jewelry Care",
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "1. Can I work out the number of gold coins and bars?",
    answer:
      "Yes, our scrap gold calculator can accept the weight and purity of gold coins or gold bars to calculate what they are worth today.",
  },
  {
    id: "faq-2",
    question: "2. Does the calculator have gemstones included in the total gold weight?",
    answer:
      "No, gemstones are not included in the calculation. Measure the gold separately to give a more accurate estimate, using the gold scrap calculator.",
  },
  {
    id: "faq-3",
    question: "3. If I don't know the karat purity of my gold, what should I do?",
    answer:
      "Look at the hallmark or ask a jeweller to test to see if it is pure. If you have not been misled into believing the karat of a gold piece, type the correct karat number into the calculator for gold.",
  },
  {
    id: "faq-4",
    question: "4. How would one go about converting the 24K gold price from troy ounces to grams?",
    answer:
      "To accurately value gold scrap, the price of gold in troy ounces is divided by 31.1035 to convert it to the price per gram.",
  },
  {
    id: "faq-5",
    question: "5. Is it possible for two gold objects of equal weight to be of unequal value?",
    answer:
      "Yes, 2 items can be of different value due to different karat purities. A goldcalc estimate takes into account the weight of the gold and its purity.",
  },
  {
    id: "faq-6",
    question: "6. Is the calculator displaying the guaranteed sum I will receive?",
    answer:
      "No, the scrap gold calculator USA does not guarantee a payout, it is rather an estimate of the value of the gold that can be melted down. Testing and refining fees and buyer deductions are the components of final offers.",
  },
  {
    id: "faq-7",
    question: "7. What other information should I look for when determining which gold buyer to choose?",
    answer:
      "Know your estimated value using a gold scrap price calculator, compare buyer payouts, service fees and final offers before selling gold.",
  },
  {
    id: "faq-8",
    question: "8. Does the estimated value of the scrap gold change in the market?",
    answer:
      "Yes, your estimated value may change if you change market rates. A new scrap gold calculator assists in getting a sense of the current gold spot rates.",
  },
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    name: "Elena R.",
    role: "Jewelry Seller",
    rating: 5,
    title: "Helped me negotiate 86% of melt value",
    body: "Used the buyer offer comparison before visiting three local jewelers. Knowing the exact 14K melt value saved me nearly $140.",
    date: "Dec 08, 2026",
    status: "approved",
  },
  {
    id: "rev-2",
    name: "David M.",
    role: "Coin Collector",
    rating: 5,
    title: "Fast DWT to gram math",
    body: "My local shop quotes in pennyweight, and this tool converts everything cleanly with live spot prices.",
    date: "Dec 04, 2026",
    status: "approved",
  },
  {
    id: "rev-3",
    name: "Sarah K.",
    role: "Estate Seller",
    rating: 5,
    title: "Clear purity guide for old rings",
    body: "The hallmark chart made it easy to separate 10K, 14K, and plated pieces before getting an appraisal.",
    date: "Nov 29, 2026",
    status: "approved",
  },
  {
    id: "rev-4",
    name: "Marcus T.",
    role: "Small Refiner",
    rating: 5,
    title: "Transparent and accurate benchmark",
    body: "I recommend sellers check their melt value here so they understand how refining margins work.",
    date: "Nov 21, 2026",
    status: "approved",
  },
];

export const DEFAULT_GLOBAL_SEO: GlobalSeoConfig = {
  siteName: "Scrap Gold Calculator",
  titleTemplate: "%s | Scrap Gold Calculator",
  defaultTitle: "Scrap Gold Calculator USA | Live Gold Value Estimate",
  defaultDescription:
    "Calculate your scrap gold melt value instantly with live XAU/USD market prices, unit conversions, and buyer offer comparisons.",
  canonicalBaseUrl: "https://scrapgoldcalculatorusa.com",
  defaultOgImage: "/favicon.png",
  twitterHandle: "@scrapgoldcalc",
  twitterCardType: "summary_large_image",
  robotsDirective: "index, follow",
  gscVerification: "",
  ga4Id: "",
};

export const DEFAULT_PAGE_SEO_FULL: PageSeoFull[] = DEFAULT_SEO_PAGES.concat([
  {
    path: "/privacy-policy",
    label: "Privacy Policy",
    title: "Privacy Policy | Scrap Gold Calculator",
    description: "Read how Scrap Gold Calculator protects your privacy and handles calculator data.",
  },
  {
    path: "/terms-conditions",
    label: "Terms & Conditions",
    title: "Terms & Conditions | Scrap Gold Calculator",
    description: "Terms and conditions governing the use of Scrap Gold Calculator.",
  },
  {
    path: "/disclaimer",
    label: "Disclaimer",
    title: "Disclaimer | Scrap Gold Calculator",
    description: "Important valuation and market rate disclaimers for Scrap Gold Calculator.",
  },
  {
    path: "/cookie-policy",
    label: "Cookie Policy",
    title: "Cookie Policy | Scrap Gold Calculator",
    description: "Details on browser storage and cookies used by Scrap Gold Calculator.",
  },
]).map((p) => ({
  ...p,
  h1: p.label === "Home (Calculator)" ? "Calculate Your Scrap Gold Value Instantly" : p.label,
  keywords: "scrap gold calculator, gold melt value, 14k gold price per gram",
  canonical: `https://scrapgoldcalculatorusa.com${p.path === "/" ? "" : p.path}`,
  robots: "index, follow",
  schemaType:
    p.path === "/"
      ? "WebApplication"
      : p.path === "/faq"
        ? "FAQPage"
        : p.path === "/about"
          ? "AboutPage"
          : p.path === "/contact-us"
            ? "ContactPage"
            : p.path === "/blog"
              ? "CollectionPage"
              : "WebPage",
  ogTitle: p.title,
  ogDescription: p.description,
  ogImage: "/favicon.png",
  ogAlt: `${p.label} — Scrap Gold Calculator`,
  customSchemas: [
    {
      id: "schema-org",
      label: "Organization",
      json: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Scrap Gold Calculator",
          url: "https://scrapgoldcalculatorusa.com",
          telephone: "+1-800-555-0199",
          address: {
            "@type": "PostalAddress",
            streetAddress: "550 Madison Ave",
            addressLocality: "New York",
            addressRegion: "NY",
            postalCode: "10022",
            addressCountry: "US",
          },
          sameAs: [
            "https://github.com/atalwebs-ux/Gold-Calculator-website",
            "https://x.com/scrapgoldcalc",
            "https://www.linkedin.com/company/scrap-gold-calculator",
          ],
        },
        null,
        2,
      ),
    },
  ],
}));
