import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import LiveCustomSchemas from "@/components/LiveCustomSchemas";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#17212B",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://scrapgoldcalculatorusa.com"),
  title: "Scrap Gold Calculator USA | Live Gold Value Estimate",
  description:
    "Calculate your scrap gold value instantly with live gold prices, exact unit conversion, karat comparisons, and transparent buyer payout estimates.",
  keywords: [
    "scrap gold calculator",
    "gold value calculator",
    "gold price per gram",
    "gold melt value",
    "14k gold value",
  ],
  icons: {
    icon: "/favicon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Scrap Gold Calculator USA | Live Gold Value Estimate",
    description:
      "Get a transparent scrap gold melt value and realistic buyer payout range in seconds.",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Scrap Gold Calculator USA",
      url: "https://scrapgoldcalculatorusa.com/",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      description:
        "A free calculator for estimating scrap gold melt value and buyer payout ranges by weight and karat.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "Organization",
      name: "Scrap Gold Calculator",
      url: "https://scrapgoldcalculatorusa.com/",
      logo: "https://scrapgoldcalculatorusa.com/images/logo.png",
      email: "hello@scrapgoldcalculatorusa.com",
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
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LiveCustomSchemas />
        {children}
      </body>
    </html>
  );
}
