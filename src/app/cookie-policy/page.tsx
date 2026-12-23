import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/cookie-policy", {
    title: "Cookie Policy | Scrap Gold Calculator",
    description: "Details on browser storage and cookies used by Scrap Gold Calculator.",
  });
}

export default function CookiePolicyPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main className="sc-policy">
        <header>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cookie Policy" }]} />
          <div className="sc-policy-eyebrow">LEGAL</div>
          <h1>Cookie Policy</h1>
          <p className="sc-policy-lead">Effective Date: January 1, 2026</p>
        </header>
        <div className="sc-policy-body">
          <section>
            <span>01</span>
            <h2>How We Use Browser Storage</h2>
            <p>
              Scrap Gold Calculator minimizes tracking. We use local browser storage only for essential features
              such as your admin session state and saved editorial updates.
            </p>
          </section>
          <section>
            <span>02</span>
            <h2>No Third-Party Ad Cookies</h2>
            <p>
              We do not run invasive advertising trackers or sell browsing behavior to data brokers.
            </p>
          </section>
          <section>
            <span>03</span>
            <h2>Managing Cookies</h2>
            <p>
              You can clear cookies and local storage anytime through your browser settings.
            </p>
          </section>
          <section>
            <span>04</span>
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
      </main>
      <SiteFooter />
    </div>
  );
}
