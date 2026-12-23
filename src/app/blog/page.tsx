import type { Metadata } from "next";
import Link from "next/link";
import BlogDirectory from "@/components/BlogDirectory";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/blog", {
    title: "Gold Guides & Selling Resources | Scrap Gold Calculator Blog",
    description:
      "Explore practical guides on gold hallmarks, unit conversions, melt value vs buyer payouts, and selling scrap gold smartly.",
  });
}

export default function BlogPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <BlogDirectory />
        <section className="sc-band-cta">
          <div className="container">
            <div className="sc-dark-cta">
              <div>
                <h2>Ready to calculate your scrap gold melt value?</h2>
                <p>Use live XAU/USD pricing and compare dealer offers side-by-side.</p>
              </div>
              <Link href="/#calculator" className="sc-btn-white">
                Open Gold Calculator →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
