import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/terms-conditions", {
    title: "Terms & Conditions | Scrap Gold Calculator",
    description: "Terms and conditions governing the use of Scrap Gold Calculator.",
  });
}

export default function TermsConditionsPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main className="sc-policy">
        <header>
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
          />
          <div className="sc-policy-eyebrow">LEGAL</div>
          <h1>Terms &amp; Conditions</h1>
          <p className="sc-policy-lead">Effective Date: January 1, 2026</p>
        </header>
        <div className="sc-policy-body">
          <section>
            <span>01</span>
            <h2>Acceptance of Terms</h2>
            <p>
              By accessing or using Scrap Gold Calculator, you agree to be bound by these Terms &amp; Conditions
              and all applicable laws.
            </p>
          </section>
          <section>
            <span>02</span>
            <h2>Informational Use Only</h2>
            <p>
              All melt value calculations, unit conversions, and payout ranges are provided strictly
              as informational benchmarks and do not constitute financial advice or a binding
              purchase offer.
            </p>
          </section>
          <section>
            <span>03</span>
            <h2>Intellectual Property</h2>
            <p>
              All site design, code, guides, and branding belong to Scrap Gold Calculator and may not be
              republished commercially without permission.
            </p>
          </section>
          <section>
            <span>04</span>
            <h2>Limitation of Liability</h2>
            <p>
              Scrap Gold Calculator is not responsible for pricing differences, assay results, or transactions
              conducted with third-party jewelers, refiners, or buyers.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
