import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "How It Works | Scrap Gold Math & Methodology | GoldWorth",
  description:
    "See how GoldWorth converts weight units, applies karat fineness, and calculates real-time scrap gold melt value.",
};

export default function HowItWorksPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "How It Works" }]} />
            <span className="section-kicker light">METHODOLOGY</span>
            <h1>How Our Scrap Gold Calculator Works</h1>
            <p className="subpage-lead">
              Every estimate follows standard precious-metals industry formulas—no hidden spreads,
              blended rates, or guesswork.
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <div className="container">
            <div className="subpage-card">
              <span className="section-kicker">STEP-BY-STEP MATH</span>
              <h2>1. Live Market Spot Price Per Gram</h2>
              <p>
                Global gold prices are quoted per <strong>troy ounce</strong> (31.1034768 grams),
                not a standard kitchen ounce (28.3495 grams). Our API route{" "}
                <code>/api/gold-price</code> verifies the latest XAU/USD rate and divides it by{" "}
                <code>31.1034768</code> to find the exact 24K price per gram.
              </p>
              <h2 className="mt-6">2. Unit &amp; Purity Conversion</h2>
              <div className="price-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Unit / Karat</th>
                      <th>Conversion / Purity</th>
                      <th>Formula Factor</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>Grams (g)</th>
                      <td>Base metric unit</td>
                      <td>× 1.00000</td>
                    </tr>
                    <tr>
                      <th>Pennyweight (DWT)</th>
                      <td>1/20th of a troy ounce</td>
                      <td>× 1.55517384 g</td>
                    </tr>
                    <tr>
                      <th>Troy Ounce (oz t)</th>
                      <td>Global bullion standard</td>
                      <td>× 31.1034768 g</td>
                    </tr>
                    <tr>
                      <th>10K / 14K / 18K / 22K / 24K</th>
                      <td>Pure gold fineness</td>
                      <td>41.7% / 58.5% / 75.0% / 91.6% / 99.9%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="subpage-card mt-6">
              <span className="section-kicker">COMMON QUESTIONS</span>
              <h2>Methodology FAQ</h2>
              <div className="accordions mt-4">
                <details open>
                  <summary>
                    Why does a buyer offer less than 100% of melt value?
                    <span />
                  </summary>
                  <p>
                    Buyers deduct refining fees, assay testing, insurance, and operating margin. A
                    fair payout is typically 75% to 90% of melt value depending on volume and buyer
                    type.
                  </p>
                </details>
                <details>
                  <summary>
                    Does yellow, white, or rose gold change the formula?
                    <span />
                  </summary>
                  <p>
                    No. 14K yellow, white, and rose gold all contain 58.5% pure gold. Only the
                    remaining 41.5% alloy metals differ.
                  </p>
                </details>
                <details>
                  <summary>
                    How often is the spot price verified?
                    <span />
                  </summary>
                  <p>
                    Each page load fetches the latest XAU/USD price via our server route, and you
                    can click Refresh anytime inside the calculator header.
                  </p>
                </details>
              </div>
            </div>

            <div className="subpage-cta-box">
              <h3>Test your pieces with live market pricing</h3>
              <Link href="/#calculator" className="button button-dark">
                Calculate My Gold Value
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
