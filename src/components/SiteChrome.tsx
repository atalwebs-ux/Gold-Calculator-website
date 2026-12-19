"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Scrap Gold home">
      <img src="/images/logo.png" alt="Scrap Gold logo" className="logo-img" />
      <span className="logo-type">
        SCRAP <span>GOLD</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isSubpage = pathname !== "/";

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/blog", label: "Blog" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact-us", label: "Contact Us" },
  ];

  return (
    <header className={isSubpage ? "site-header sc-header" : "site-header"}>
      <div className="container header-inner">
        <Logo />
        <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={isActive ? "active-nav-link" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            className="button button-dark mobile-nav-cta"
            href="/#calculator"
            onClick={() => setMenuOpen(false)}
          >
            Calculate now
          </Link>
        </nav>
        <Link className="button button-dark header-cta" href="/#calculator">
          Calculate now
        </Link>
        <button
          type="button"
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <svg
            width={25}
            height={25}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const isSubpage = pathname !== "/";

  return (
    <footer id="footer" className={isSubpage ? "sc-footer" : undefined}>
      <div className="container footer-top">
        <div className="footer-brand">
          <Link className="logo" href="/" aria-label="Scrap Gold Calculator home">
            <img src="/images/logo.png" alt="Scrap Gold Calculator logo" className="logo-img" />
            <span className="logo-type">
              SCRAP GOLD <span>CALCULATOR</span>
            </span>
          </Link>
          <p>
            A simple, independent scrap gold calculator to help you estimate gold value,
            understand market prices, and make informed selling decisions with confidence.
          </p>
        </div>
        <div>
          <h3>CALCULATOR</h3>
          <Link href="/#calculator">Scrap Gold Calculator</Link>
          <Link href="/#prices">Live Gold Prices</Link>
          <Link href="/#guides">Gold Purity Guide</Link>
          <Link href="/#selling-guide">Selling Guide</Link>
        </div>
        <div>
          <h3>RESOURCES &amp; COMPANY</h3>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/about">About us</Link>
          <Link href="/blog">Blog &amp; Guides</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact-us">Contact us</Link>
        </div>
        <div>
          <h3>LEGAL</h3>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-conditions">Terms &amp; Conditions</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/cookie-policy">Cookie Policy</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} Scrap Gold Calculator. All rights reserved.
        </span>
        <span>Built for clarity, not commissions.</span>
      </div>
    </footer>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <span key={item.label} className="breadcrumb-item">
          {idx > 0 && <span className="breadcrumb-sep">/</span>}
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span className="breadcrumb-current">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
