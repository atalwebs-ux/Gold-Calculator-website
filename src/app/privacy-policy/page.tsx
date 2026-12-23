import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/privacy-policy", {
    title: "Privacy Policy | Scrap Gold Calculator",
    description: "Read how Scrap Gold Calculator protects your privacy and handles calculator data.",
  });
}

export default function PrivacyPolicyPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main className="sc-policy">
        <header>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
          <div className="sc-policy-eyebrow">LEGAL</div>
          <h1>Privacy Policy</h1>
          <p className="sc-policy-lead">Effective Date: January 1, 2026</p>
        </header>
        <div className="sc-policy-body">
          <section>
            <span>01</span>
            <h2>Information We Process</h2>
            <p>
              Scrap Gold Calculator does not require account registration. Gold weights, karats, and buyer
              quotes entered into the calculator are processed locally in your browser and are never
              transmitted to our servers.
            </p>
          </section>
          <section>
            <span>02</span>
            <h2>Live Spot Price Requests</h2>
            <p>
              To display current XAU/USD market rates, the application requests anonymized spot
              price data through our <code>/api/gold-price</code> endpoint without attaching
              personal identifiers.
            </p>
          </section>
          <section>
            <span>03</span>
            <h2>Contact Form Submissions</h2>
            <p>
              If you contact us via the Contact Us form, your name, email address, and message are
              used solely to respond to your inquiry.
            </p>
          </section>
          <section>
            <span>04</span>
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
      </main>
      <SiteFooter />
    </div>
  );
}
