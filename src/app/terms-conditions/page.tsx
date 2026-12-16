import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Terms & Conditions | GoldWorth",
  description: "Terms and conditions governing the use of GoldWorth Scrap Gold Calculator.",
};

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
              By accessing or using GoldWorth, you agree to be bound by these Terms &amp; Conditions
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
              All site design, code, guides, and branding belong to GoldWorth and may not be
              republished commercially without permission.
            </p>
          </section>
          <section>
            <span>04</span>
            <h2>Limitation of Liability</h2>
            <p>
              GoldWorth is not responsible for pricing differences, assay results, or transactions
              conducted with third-party jewelers, refiners, or buyers.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
