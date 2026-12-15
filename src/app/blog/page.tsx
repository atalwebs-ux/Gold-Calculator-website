import type { Metadata } from "next";
import Link from "next/link";
import BlogDirectory from "@/components/BlogDirectory";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Gold Guides & Selling Resources | GoldWorth Blog",
  description:
    "Explore practical guides on gold hallmarks, unit conversions, melt value vs buyer payouts, and selling scrap gold smartly.",
};

export default function BlogPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="subpage-main">
        <section className="subpage-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
            <span className="section-kicker light">GOLD GUIDES &amp; RESOURCES</span>
            <h1>Smarter Gold Selling Guides</h1>
            <p className="subpage-lead">
              Practical articles on purity marks, troy weight conversions, and how to negotiate fair
              payouts.
            </p>
          </div>
        </section>

        <section className="subpage-section">
          <div className="container">
            <BlogDirectory />

            <div className="subpage-cta-box">
              <h3>Ready to calculate your scrap gold melt value?</h3>
              <Link href="/#calculator" className="button button-dark">
                Open Gold Calculator
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
