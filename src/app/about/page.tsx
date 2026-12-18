import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "About Our Scrap Gold Calculator | GoldWorth",
  description:
    "With a focus on clear calculations and straightforward information, our gold scrap calculator helps you explore gold melt values before selling.",
};

export default function AboutPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
            <span className="sc-pill">THE DIFFERENCE</span>
            <h1>About Our Scrap Gold Calculator</h1>
            <p className="sc-hero-lead">
              With a focus on clear calculations and straightforward information, our gold scrap
              calculator helps you explore gold melt values and compare potential buyer offers before
              making a selling decision.
            </p>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">OUR COMMITMENTS</span>
              <h2>What Drives Us Forward?</h2>
              <p>
                Most gold retailers make house calls without verification of the gold content of the
                jewellery and the current price of gold. We have a gold value calculator to make it
                easier to determine the value of gold before you decide to sell it.
              </p>
              <div className="sc-grid-2">
                <div className="sc-ice-card">
                  <div className="sc-icon-circle">🎯</div>
                  <h3>Our Mission</h3>
                  <p>
                    Empower your everyday jewellery owner and gold sellers with immediate and simple
                    to understand estimates of the melt value of gold jewellery. The current spot
                    prices and standard purity calculations are used in our gold calculator,
                    ensuring that our users are able to make informed decisions without commission
                    or hidden charges.
                  </p>
                </div>
                <div className="sc-ice-card">
                  <div className="sc-icon-circle">🔍</div>
                  <h3>Our Vision</h3>
                  <p>
                    Valuing precious metals, from the 10K to 24K hallmarks, and even converting
                    pennyweight to grams and comparing dealer payout percentages are here to make it
                    accessible to everyone. No matter what type of gold pricing calculator you are
                    using, we are looking to simplify and clarify the prices of gold. We also hope
                    to provide sellers at all locations in the USA with reliable valuation
                    information via our scrap gold calculator USA.
                  </p>
                </div>
                <div className="sc-mint-card">
                  <div className="sc-icon-circle green">✓</div>
                  <h3>Our Purpose</h3>
                  <p>
                    Scrap gold calculator does not deal in gold, nor run a pawn shop or collect
                    referral fees. Our goldcalc methodology is based on individual calculations that
                    enable the user to get an idea of the estimated melt value before contacting the
                    buyer. We are focused on simplicity of results, ease of pricing method and user
                    privacy while at the same time making the calculations easy and accessible.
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
              <h2>Get Your Gold Value in 3 Easy Steps</h2>
              <div className="sc-grid-3">
                <div className="sc-ice-card" style={{ textAlign: "center" }}>
                  <div className="sc-step-icon">⚖️</div>
                  <span className="sc-step-pill">STEP 01</span>
                  <h3>Type in the weight of Your Gold</h3>
                  <p>
                    Add your gold item&apos;s weight in grams, pennyweight (DWT), or troy ounces to
                    get started.
                  </p>
                </div>
                <div className="sc-ice-card" style={{ textAlign: "center" }}>
                  <div className="sc-step-icon">✨</div>
                  <span className="sc-step-pill">STEP 02</span>
                  <h3>Select your gold&apos;s purity</h3>
                  <p>
                    Choose the appropriate karat value—for example 10K, 14K, 18K, 22K or 24K—by
                    examining the hallmarks on the item.
                  </p>
                </div>
                <div className="sc-ice-card" style={{ textAlign: "center" }}>
                  <div className="sc-step-icon">📊</div>
                  <span className="sc-step-pill">STEP 03</span>
                  <h3>Compute and compare the value of gold</h3>
                  <p>
                    Determine a gold value based on the current gold market price and compare offers
                    from gold buyers to see how much your gold may be worth.
                  </p>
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
                <h2>Know the True Value of Your Scrap Gold</h2>
                <p>
                  Calculate your gold&apos;s estimated melt value using its weight, purity, and the
                  latest market prices.
                </p>
              </div>
              <Link href="/#calculator" className="sc-btn-white">
                Calculate Gold Value →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
