import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Cookie Policy | GoldWorth",
  description: "Details on browser storage and cookies used by GoldWorth.",
};

export default function CookiePolicyPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cookie Policy" }]} />
            <span className="section-kicker light">LEGAL</span>
            <h1>Cookie Policy</h1>
            <p className="subpage-lead">Effective Date: January 1, 2026</p>
          </div>
        </section>
        <section className="subpage-section">
          <div className="container">
            <div className="subpage-card legal-doc">
              <section>
                <span className="legal-num">01</span>
                <h2>How We Use Browser Storage</h2>
                <p>
                  GoldWorth minimizes tracking. We use local browser storage only for essential
                  features such as your admin session state and saved editorial updates.
                </p>
              </section>
              <section>
                <span className="legal-num">02</span>
                <h2>No Third-Party Ad Cookies</h2>
                <p>
                  We do not run invasive advertising trackers or sell browsing behavior to data
                  brokers.
                </p>
              </section>
              <section>
                <span className="legal-num">03</span>
                <h2>Managing Cookies</h2>
                <p>
                  You can clear cookies and local storage anytime through your browser settings.
                </p>
              </section>
              <section>
                <span className="legal-num">04</span>
                <h2>Contact</h2>
                <p>
                  Questions about this policy can be sent to{" "}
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
