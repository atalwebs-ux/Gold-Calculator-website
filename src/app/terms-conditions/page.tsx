import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Terms & Conditions | GoldWorth",
  description: "Terms and conditions governing the use of GoldWorth Scrap Gold Calculator.",
};

export default function TermsConditionsPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs
              items={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
            />
            <span className="section-kicker light">LEGAL</span>
            <h1>Terms &amp; Conditions</h1>
            <p className="subpage-lead">Effective Date: January 1, 2026</p>
          </div>
        </section>
        <section className="subpage-section">
          <div className="container">
            <div className="subpage-card legal-doc">
              <section>
                <span className="legal-num">01</span>
                <h2>Acceptance of Terms</h2>
                <p>
                  By accessing or using GoldWorth, you agree to be bound by these Terms &amp;
                  Conditions and all applicable laws.
                </p>
              </section>
              <section>
                <span className="legal-num">02</span>
                <h2>Informational Use Only</h2>
                <p>
                  All melt value calculations, unit conversions, and payout ranges are provided
                  strictly as informational benchmarks and do not constitute financial advice or a
                  binding purchase offer.
                </p>
              </section>
              <section>
                <span className="legal-num">03</span>
                <h2>Intellectual Property</h2>
                <p>
                  All site design, code, guides, and branding belong to GoldWorth and may not be
                  republished commercially without permission.
                </p>
              </section>
              <section>
                <span className="legal-num">04</span>
                <h2>Limitation of Liability</h2>
                <p>
                  GoldWorth is not responsible for pricing differences, assay results, or
                  transactions conducted with third-party jewelers, refiners, or buyers.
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
