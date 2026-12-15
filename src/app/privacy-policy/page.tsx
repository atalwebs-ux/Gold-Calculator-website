import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy Policy | GoldWorth",
  description: "Read how GoldWorth protects your privacy and handles calculator data.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
            <span className="section-kicker light">LEGAL</span>
            <h1>Privacy Policy</h1>
            <p className="subpage-lead">Effective Date: January 1, 2026</p>
          </div>
        </section>
        <section className="subpage-section">
          <div className="container">
            <div className="subpage-card legal-doc">
              <section>
                <span className="legal-num">01</span>
                <h2>Information We Process</h2>
                <p>
                  GoldWorth does not require account registration. Gold weights, karats, and buyer
                  quotes entered into the calculator are processed locally in your browser and are
                  never transmitted to our servers.
                </p>
              </section>
              <section>
                <span className="legal-num">02</span>
                <h2>Live Spot Price Requests</h2>
                <p>
                  To display current XAU/USD market rates, the application requests anonymized spot
                  price data through our <code>/api/gold-price</code> endpoint without attaching
                  personal identifiers.
                </p>
              </section>
              <section>
                <span className="legal-num">03</span>
                <h2>Contact Form Submissions</h2>
                <p>
                  If you contact us via the Contact Us form, your name, email address, and message
                  are used solely to respond to your inquiry.
                </p>
              </section>
              <section>
                <span className="legal-num">04</span>
                <h2>Your Rights &amp; Updates</h2>
                <p>
                  You may request deletion of any correspondence by emailing{" "}
                  <a href="mailto:hello@scrapgoldcalculatorusa.com">
                    hello@scrapgoldcalculatorusa.com
                  </a>
                  .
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
