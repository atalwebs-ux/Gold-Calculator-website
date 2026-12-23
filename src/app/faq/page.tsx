import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { DEFAULT_FAQS } from "@/data/siteData";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/faq", {
    title: "Frequently Asked Questions | Scrap Gold Calculator",
    description:
      "All the facts you must know prior to weighing, counting or selling your gold scraps.",
  });
}

export default function FaqPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
            <span className="sc-pill">COMMON QUESTIONS</span>
            <h1>Frequently Asked Questions</h1>
            <p className="sc-hero-lead">
              All the facts you must know prior to weighing, counting or selling your gold scraps.
            </p>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <div className="accordions">
                {DEFAULT_FAQS.map((faq, idx) => (
                  <details key={faq.id} open={idx === 0}>
                    <summary>
                      {faq.question}
                      <span />
                    </summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-cta">
          <div className="container">
            <div className="sc-dark-cta">
              <div>
                <h2>Still have a question or want to calculate now?</h2>
                <p>Use our live scrap gold calculator or send us a message directly.</p>
              </div>
              <div className="cta-btn-row">
                <Link href="/#calculator" className="sc-btn-white">
                  Go to Calculator →
                </Link>
                <Link href="/contact-us" className="sc-btn-primary">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
