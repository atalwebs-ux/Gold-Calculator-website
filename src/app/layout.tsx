import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Manrope } from "next/font/google";
import "./globals.css";

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#17212B",
};

export const metadata: Metadata = {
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
  alternates: {
    canonical: "https://scrapgoldcalculatorusa.com/",
  },
  icons: {
    icon: "/favicon.png",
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
  "@type": "WebApplication",
  name: "Scrap Gold Calculator USA",
  url: "https://scrapgoldcalculatorusa.com/",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  description:
    "A free calculator for estimating scrap gold melt value and buyer payout ranges by weight and karat.",
  offers: { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSerif.variable} ${manrope.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
