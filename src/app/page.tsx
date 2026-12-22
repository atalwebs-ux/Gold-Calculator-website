import type { Metadata } from "next";
import GoldCalculator from "@/components/GoldCalculator";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return <GoldCalculator />;
}
