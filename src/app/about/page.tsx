import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/about", {
    title: "About Our Scrap Gold Calculator | Scrap Gold Calculator",
    description:
      "With a focus on clear calculations and straightforward information, our gold scrap calculator helps you explore gold melt values before selling.",
  });
}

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
                Many gold sellers visit buyers without knowing the actual gold content of their
                jewelry or the current market price. Our gold value calculator makes it easier to
                understand your gold&apos;s estimated worth before deciding to sell.
              </p>
              <div className="sc-grid-2">
                <div className="sc-ice-card">
                  <div className="sc-icon-circle">🎯</div>
                  <h3>Our Mission</h3>
                  <p>
                    Empower everyday jewelry owners and gold sellers with quick, easy-to-understand
                    estimates of their gold&apos;s melt value. Our gold calculator uses current spot
                    prices and standard purity calculations to help users make informed decisions
                    without commissions or hidden charges.
                  </p>
                </div>
                <div className="sc-ice-card">
                  <div className="sc-icon-circle">🔍</div>
                  <h3>Our Vision</h3>
                  <p>
                    Make precious metal valuation accessible to everyone, from understanding 10K to
                    24K hallmarks to converting pennyweight into grams and comparing dealer payout
                    percentages. We also aim to provide sellers across the USA with reliable
                    valuation information through our scrap gold calculator USA.
                  </p>
                </div>
                <div className="sc-mint-card">
                  <div className="sc-icon-circle green">✓</div>
                  <h3>Our Purpose</h3>
                  <p>
                    Our scrap gold calculator does not buy gold, operate pawn shops, or collect
                    referral fees. Our GoldCalc methodology focuses on independent calculations that
                    help users understand their estimated melt value before approaching a gold
                    buyer.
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
