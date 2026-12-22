import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "404 — Page Not Found | Scrap Gold Calculator",
  description:
    "The page you are looking for could not be found. Return to the Scrap Gold Calculator or explore our gold purity guides.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero" style={{ textAlign: "center", paddingBottom: "48px" }}>
          <div className="container">
            <span className="sc-pill">ERROR 404</span>
            <h1 style={{ fontSize: "clamp(2.2rem, 5vw, 3.5rem)", marginBottom: "12px" }}>
              Page Not Found
            </h1>
            <p className="sc-hero-lead" style={{ marginInline: "auto", maxWidth: "620px" }}>
              Sorry, the page you&apos;re looking for doesn&apos;t exist or may have been moved.
              Use our live scrap gold calculator or jump to one of the helpful links below.
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                justifyContent: "center",
                marginTop: "28px",
              }}
            >
              <Link href="/#calculator" className="btn btn-primary">
                Open Scrap Gold Calculator →
              </Link>
              <Link href="/" className="btn btn-outline">
                Back to Homepage
              </Link>
            </div>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <h2 style={{ marginBottom: "10px" }}>Popular Pages on Scrap Gold Calculator</h2>
              <p style={{ color: "var(--text-muted)", marginBottom: "22px" }}>
                Looking for live gold prices, purity charts, or selling tips? Start here:
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  gap: "14px",
                }}
              >
                <Link
                  href="/#calculator"
                  className="sc-article-nav-card"
                  style={{ textDecoration: "none" }}
                >
                  <small>CALCULATOR</small>
                  <strong>Live Scrap Gold Calculator</strong>
                </Link>
                <Link
                  href="/how-it-works"
                  className="sc-article-nav-card"
                  style={{ textDecoration: "none" }}
                >
                  <small>FORMULA</small>
                  <strong>How Our Calculator Works</strong>
                </Link>
                <Link
                  href="/blog"
                  className="sc-article-nav-card"
                  style={{ textDecoration: "none" }}
                >
                  <small>GUIDES</small>
                  <strong>Gold Purity &amp; Selling Blog</strong>
                </Link>
                <Link
                  href="/faq"
                  className="sc-article-nav-card"
                  style={{ textDecoration: "none" }}
                >
                  <small>HELP</small>
                  <strong>Frequently Asked Questions</strong>
                </Link>
                <Link
                  href="/about"
                  className="sc-article-nav-card"
                  style={{ textDecoration: "none" }}
                >
                  <small>ABOUT</small>
                  <strong>About Scrap Gold Calculator</strong>
                </Link>
                <Link
                  href="/contact-us"
                  className="sc-article-nav-card"
                  style={{ textDecoration: "none" }}
                >
                  <small>SUPPORT</small>
                  <strong>Contact Us</strong>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-cta">
          <div className="container">
            <div className="sc-dark-cta">
              <div>
                <h2>Curious what your gold is worth today?</h2>
                <p>
                  Run our live scrap gold calculator in seconds with 10K, 14K, 18K, 22K, and 24K
                  purity math.
                </p>
              </div>
              <Link href="/#calculator" className="sc-btn-white">
                Try the Calculator →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
