import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "About GoldWorth | Independent Scrap Gold Benchmark",
  description:
    "Learn how GoldWorth delivers transparent scrap gold melt values, live market verification, and buyer offer comparisons.",
};

export default function AboutPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
            <span className="sc-pill">THE GOLDWORTH DIFFERENCE</span>
            <h1>About GoldWorth</h1>
            <p className="sc-hero-lead">
              GoldWorth is an independent scrap gold valuation tool built to give sellers exact
              live-market melt math and transparent buyer offer comparisons before they sell.
            </p>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">OUR COMMITMENTS</span>
              <h2>What Drives GoldWorth Forward</h2>
              <p>
                Most gold sellers walk into a shop without knowing their pure gold weight or
                today&apos;s live XAU/USD price per gram. We close that gap with clear, real-time
                math.
              </p>
              <div className="sc-grid-2">
                <div className="sc-ice-card">
                  <div className="sc-icon-circle">🎯</div>
                  <h3>Our Mission</h3>
                  <p>
                    Empower everyday jewelry and gold sellers with instant, zero-commission melt
                    value calculations based on live spot prices.
                  </p>
                </div>
                <div className="sc-ice-card">
                  <div className="sc-icon-circle">🔍</div>
                  <h3>Our Vision</h3>
                  <p>
                    Make precious-metal pricing easy to understand—from 10K to 24K hallmarks,
                    pennyweight conversions, and dealer payout spreads.
                  </p>
                </div>
                <div className="sc-mint-card">
                  <div className="sc-icon-circle green">✓</div>
                  <h3>Our Purpose — Fast · Simple · Transparent</h3>
                  <p>
                    We do not buy gold, run pawn shops, or take referral fees. Every calculation is
                    100% independent and private in your browser.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-2">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">SIMPLE PROCESS</span>
              <h2>Your Gold Valuation in 3 Simple Steps</h2>
              <div className="sc-grid-3">
                <div className="sc-ice-card" style={{ textAlign: "center" }}>
                  <div className="sc-step-icon">⚖️</div>
                  <span className="sc-step-pill">STEP 01</span>
                  <h3>Enter Gold Weight</h3>
                  <p>Weigh your gold items in grams, pennyweight (DWT), or troy ounces.</p>
                </div>
                <div className="sc-ice-card" style={{ textAlign: "center" }}>
                  <div className="sc-step-icon">✨</div>
                  <span className="sc-step-pill">STEP 02</span>
                  <h3>Select Gold Purity</h3>
                  <p>Choose 10K, 14K, 18K, 22K, or 24K matching the hallmark stamp.</p>
                </div>
                <div className="sc-ice-card" style={{ textAlign: "center" }}>
                  <div className="sc-step-icon">📊</div>
                  <span className="sc-step-pill">STEP 03</span>
                  <h3>Compare Offers</h3>
                  <p>Review your live melt value and benchmark multiple buyer quotes instantly.</p>
                </div>
              </div>
              <div className="mt-6" style={{ textAlign: "center" }}>
                <Link href="/how-it-works" className="sc-pill-green">
                  Explore Full Methodology →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-cta">
          <div className="container">
            <div className="sc-dark-cta">
              <div>
                <h2>Ready to check what your gold is worth today?</h2>
                <p>
                  Get live XAU/USD melt values, itemized breakdowns, and buyer offer comparisons in
                  seconds.
                </p>
              </div>
              <Link href="/#calculator" className="sc-btn-white">
                Open Scrap Gold Calculator →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
