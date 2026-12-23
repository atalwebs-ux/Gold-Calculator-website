import type { Metadata } from "next";
import GoldCalculator from "@/components/GoldCalculator";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/", {
    title: "Scrap Gold Calculator USA | Live Gold Value Estimate",
    description:
      "Calculate your scrap gold value instantly with live gold prices, exact unit conversion, karat comparisons, and transparent buyer payout estimates.",
  });
}

export default function Home() {
  return <GoldCalculator />;
}
