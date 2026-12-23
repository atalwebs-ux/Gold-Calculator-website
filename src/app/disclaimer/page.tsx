import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/disclaimer", {
    title: "Disclaimer | Scrap Gold Calculator",
    description: "Important valuation and market rate disclaimers for Scrap Gold Calculator.",
  });
}

export default function DisclaimerPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main className="sc-policy">
        <header>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
          <div className="sc-policy-eyebrow">LEGAL</div>
          <h1>Disclaimer</h1>
          <p className="sc-policy-lead">Effective Date: January 1, 2026</p>
        </header>
        <div className="sc-policy-body">
          <section>
            <span>01</span>
            <h2>No Offer to Buy or Sell</h2>
            <p>
              Scrap Gold Calculator is an independent calculation tool. We do not purchase scrap gold, issue
              appraisals, or broker transactions between sellers and dealers.
            </p>
          </section>
          <section>
            <span>02</span>
            <h2>Market Price Fluctuations</h2>
            <p>
              Spot gold prices move continuously during global trading hours. Displayed rates are
              fetched from third-party feeds and may fall back to a reference rate if an upstream
              feed is temporarily unreachable.
            </p>
          </section>
          <section>
            <span>03</span>
            <h2>Purity &amp; Scale Accuracy</h2>
            <p>
              Hallmark stamps can wear or be inaccurate. Always verify purity through an XRF
              analyzer or qualified assay before completing a high-value sale.
            </p>
          </section>
          <section>
            <span>04</span>
            <h2>Gemstones &amp; Antique Value</h2>
            <p>
              Melt calculations exclude diamonds, colored gemstones, and collector or designer
              premiums.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
