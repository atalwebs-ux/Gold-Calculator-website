import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | GoldWorth",
  description:
    "Clear answers to common questions about scrap gold melt value, hallmarks, gemstones, and buyer payouts.",
};

const FAQS = [
  [
    "How accurate is this scrap gold calculator?",
    "The unit conversion and purity math are exact. Your final offer depends on professional karat testing, calibrated scale weight, and the buyer's payout percentage.",
  ],
  [
    "What is the difference between melt value and buyer payout?",
    "Melt value is 100% of the pure gold market value. Buyer payouts are typically 75%–90% of melt value after refining, testing, and dealer overhead.",
  ],
  [
    "What if my gold has no hallmark stamp?",
    "Do not guess. A jeweler or precious-metals buyer can verify purity non-destructively using an XRF analyzer or electronic/acid testing.",
  ],
  [
    "Are diamonds or gemstones included in the estimate?",
    "No. Weigh only the gold content when possible, as scrap buyers generally exclude non-gold stone weight from melt payouts.",
  ],
  [
    "What do stamps like GP, GF, or HGE mean?",
    "GP (Gold Plated), GF (Gold Filled), and HGE (Heavy Gold Electroplate) indicate a thin gold layer over base metal—not solid gold.",
  ],
  [
    "How can I compare offers from multiple buyers?",
    "Use the Buyer Offer Comparison panel directly below the calculator results to enter quotes from 2–4 buyers and instantly see each offer's percentage of melt value.",
  ],
];

export default function FaqPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
            <span className="section-kicker light">COMMON QUESTIONS</span>
            <h1>Frequently Asked Questions</h1>
            <p className="subpage-lead">
              Everything you need to know before weighing, calculating, or selling scrap gold.
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <div className="container">
            <div className="subpage-card">
              <div className="accordions">
                {FAQS.map(([q, a], idx) => (
                  <details key={q} open={idx === 0}>
                    <summary>
                      {q}
                      <span />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </div>

            <div className="subpage-cta-box">
              <h3>Still have a question or want to calculate now?</h3>
              <div className="cta-btn-row">
                <Link href="/#calculator" className="button button-dark">
                  Go to Calculator
                </Link>
                <Link href="/contact-us" className="button button-outline">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
