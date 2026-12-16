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
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "How It Works" }]} />
            <span className="sc-pill">METHODOLOGY</span>
            <h1>How Our Scrap Gold Calculator Works</h1>
            <p className="sc-hero-lead">
              Every estimate follows standard gold-market formulas—converting weight to grams,
              applying karat purity, and multiplying by the live 24K spot price per gram.
            </p>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">EXACT CONVERSIONS</span>
              <h2>1. Live Market Spot Price Per Gram</h2>
              <p>
                Global gold prices are quoted per <strong>troy ounce</strong> (31.1034768 grams),
                not a standard kitchen ounce (28.3495 grams). Our <code>/api/gold-price</code>{" "}
                route verifies the latest XAU/USD spot rate and divides it by{" "}
                <code>31.1034768</code> for the 24K price per gram.
              </p>

              <div className="price-table-wrap mt-6">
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
                      <td>Global gold standard</td>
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
          </div>
        </section>

        <section className="sc-band-2">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">COMMON QUESTIONS</span>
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
                    remaining alloys differ.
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
          </div>
        </section>

        <section className="sc-band-cta">
          <div className="container">
            <div className="sc-dark-cta">
              <div>
                <h2>Test your gold pieces with live market pricing</h2>
                <p>Calculate itemized melt values and compare buyer offers instantly.</p>
              </div>
              <Link href="/#calculator" className="sc-btn-white">
                Calculate My Gold Value →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
