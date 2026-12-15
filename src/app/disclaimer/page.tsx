import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Disclaimer | GoldWorth",
  description: "Important valuation and market rate disclaimers for GoldWorth.",
};

export default function DisclaimerPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
            <span className="section-kicker light">LEGAL</span>
            <h1>Disclaimer</h1>
            <p className="subpage-lead">Effective Date: January 1, 2026</p>
          </div>
        </section>
        <section className="subpage-section">
          <div className="container">
            <div className="subpage-card legal-doc">
              <section>
                <span className="legal-num">01</span>
                <h2>No Offer to Buy or Sell</h2>
                <p>
                  GoldWorth is an independent calculation tool. We do not purchase scrap gold,
                  issue appraisals, or broker transactions between sellers and dealers.
                </p>
              </section>
              <section>
                <span className="legal-num">02</span>
                <h2>Market Price Fluctuations</h2>
                <p>
                  Spot gold prices move continuously during global trading hours. Displayed rates
                  are fetched from third-party feeds and may fall back to a reference rate if an
                  upstream feed is temporarily unreachable.
                </p>
              </section>
              <section>
                <span className="legal-num">03</span>
                <h2>Purity &amp; Scale Accuracy</h2>
                <p>
                  Hallmark stamps can wear or be inaccurate. Always verify purity through an XRF
                  analyzer or qualified assay before completing a high-value sale.
                </p>
              </section>
              <section>
                <span className="legal-num">04</span>
                <h2>Gemstones &amp; Antique Value</h2>
                <p>
                  Melt calculations exclude diamonds, colored gemstones, and collector or designer
                  premiums.
                </p>
              </section>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
