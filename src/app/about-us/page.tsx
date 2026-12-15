import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "About GoldWorth | Independent Scrap Gold Benchmark",
  description:
    "Learn how GoldWorth delivers transparent scrap gold melt values, live market verification, and buyer offer comparisons.",
};

export default function AboutUsPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
            <span className="section-kicker light">ABOUT GOLDWORTH</span>
            <h1>Built for Clarity Before You Sell Your Gold.</h1>
            <p className="subpage-lead">
              GoldWorth is an independent scrap gold valuation tool designed to give sellers the
              exact market math before visiting a jeweler, refiner, or pawn shop.
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <div className="container subpage-grid-2">
            <div className="subpage-card">
              <span className="section-kicker">OUR MISSION</span>
              <h2>What Drives GoldWorth Forward</h2>
              <p>
                Most gold sellers walk into a shop without knowing their pure gold weight or today’s
                live spot price per gram. That information gap often leads to accepting 50%–65% of
                melt value when fair buyers pay 80%–90%.
              </p>
              <p>
                We built GoldWorth with zero commissions, zero sign-up walls, and transparent
                troy-ounce math so every seller can benchmark offers in seconds.
              </p>
            </div>
            <div className="subpage-card">
              <span className="section-kicker">INDEPENDENCE</span>
              <h2>Trust Begins With Transparency</h2>
              <p>
                We do not buy gold, run pawn shops, or take referral fees from dealers. Every
                calculation uses live XAU/USD market feeds with clear timestamps and purity ratios.
              </p>
              <ul className="subpage-list">
                <li>Live XAU/USD market spot verification</li>
                <li>Exact gram, pennyweight (DWT), and troy ounce math</li>
                <li>Side-by-side buyer offer comparison</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="subpage-section alt-bg">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">3 SIMPLE STEPS</span>
              <h2>Your Gold Estimate in Seconds</h2>
            </div>
            <div className="steps">
              <article className="step">
                <span className="step-number">01</span>
                <h3>Weigh Your Items</h3>
                <p>Enter weight in grams, pennyweights (DWT), or troy ounces for each piece.</p>
              </article>
              <article className="step">
                <span className="step-number">02</span>
                <h3>Select Karat Purity</h3>
                <p>Pick 10K, 14K, 18K, 22K, or 24K based on the hallmark stamp on your item.</p>
              </article>
              <article className="step">
                <span className="step-number">03</span>
                <h3>Compare Real Offers</h3>
                <p>Review your itemized melt value and benchmark dealer quotes side-by-side.</p>
              </article>
            </div>
            <div className="subpage-cta-box">
              <h3>Ready to check what your gold is worth today?</h3>
              <Link href="/#calculator" className="button button-dark">
                Open Scrap Gold Calculator
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
