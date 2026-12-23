import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getDynamicPageMetadata } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getDynamicPageMetadata("/how-it-works", {
    title: "How It Works | Scrap Gold Math & Methodology | Scrap Gold Calculator",
    description:
      "See how Scrap Gold Calculator converts weight units, applies karat fineness, and calculates real-time scrap gold melt value.",
  });
}

export default function HowItWorksPage() {
  return (
    <div className="site-shell sc-page">
      <SiteHeader />
      <main>
        <section className="sc-hero">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "How It Works" }]} />
            <span className="sc-pill">METHODOLOGY</span>
            <h1>How Our Scrap Gold Calculator Works?</h1>
            <p className="sc-hero-lead">
              Our scrap gold calculator helps you estimate the value of your gold based on its
              weight, karat purity, and the current 24K gold market price. Simply enter your gold
              weight, select the purity level, and get an estimated scrap value.
            </p>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">EXACT CONVERSIONS</span>
              <h2>1. Live Market Spot Price Per Gram</h2>
              <p>
                Global gold prices are quoted per <strong>troy ounce</strong> (31.1034768 grams),
                not a standard kitchen ounce (28.3495 grams). Our <code>/api/gold-price</code>{" "}
                route verifies the latest XAU/USD spot rate and divides it by{" "}
                <code>31.1034768</code> for the 24K price per gram.
              </p>

              <div className="price-table-wrap mt-6">
                <table>
                  <thead>
                    <tr>
                      <th>Unit / Karat</th>
                      <th>Conversion / Purity</th>
                      <th>Formula Factor</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>Grams (g)</th>
                      <td>Base metric unit</td>
                      <td>× 1.00000</td>
                    </tr>
                    <tr>
                      <th>Pennyweight (DWT)</th>
                      <td>1/20th of a troy ounce</td>
                      <td>× 1.55517384 g</td>
                    </tr>
                    <tr>
                      <th>Troy Ounce (oz t)</th>
                      <td>Global gold standard</td>
                      <td>× 31.1034768 g</td>
                    </tr>
                    <tr>
                      <th>10K / 14K / 18K / 22K / 24K</th>
                      <td>Pure gold fineness</td>
                      <td>41.7% / 58.5% / 75.0% / 91.6% / 99.9%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-2">
          <div className="container">
            <div className="sc-outer-card">
              <div className="sc-formula-split">
                <div>
                  <span className="sc-pill">GOLD VALUE FORMULA</span>
                  <h2>How Does Scrap Gold Calculator Calculate Value?</h2>
                  <p>
                    The gold scrap calculator uses a straightforward formula to estimate the melt
                    value of your gold items. Each calculation considers three important factors:
                    weight, purity, and the current gold market price.
                  </p>
                  <div className="sc-formula-box">
                    <small>GOLD VALUE FORMULA</small>
                    <strong>Gold Value = Weight (g) × Purity × 24K Price / g</strong>
                  </div>
                </div>
                <div className="sc-formula-img-wrap">
                  <img
                    src="/images/gold-calculator-formula.jpg"
                    alt="Gold bullion bars, gold coins, and calculator on desk"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-1">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">WHY YOUR FINAL OFFER CAN VARY?</span>
              <h2>Why Your Final Gold Offer Can Be Different?</h2>
              <p>
                The calculated melt value is the estimated market value of the gold in the items you
                are selling. However, the price that is offered by a buyer may be lower. When
                purchasing, buyers should consider:
              </p>

              <div className="sc-offer-grid-4">
                {[
                  {
                    icon: "🔥",
                    title: "Costs of refining and processing",
                    text: "Refiners charge processing fees to melt and separate pure gold from alloyed jewelry.",
                  },
                  {
                    icon: "⚖️",
                    title: "Assay and purity testing",
                    text: "Buyers verify karat fineness using XRF, electronic, or acid testing before paying.",
                  },
                  {
                    icon: "🛡️",
                    title: "Insurance and handling costs",
                    text: "Secure transport, vaulting, and transaction insurance are factored into dealer quotes.",
                  },
                  {
                    icon: "🤝",
                    title: "Business operating margins",
                    text: "Dealers deduct store overhead and resale margin from the 100% melt benchmark.",
                  },
                ].map((item) => (
                  <article className="sc-offer-factor-card" key={item.title}>
                    <span className="sc-offer-factor-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="sc-band-2">
          <div className="container">
            <div className="sc-outer-card">
              <span className="sc-pill">COMMON QUESTIONS</span>
              <h2>Methodology FAQ</h2>
              <div className="accordions mt-4">
                {[
                  [
                    "1. Why is the selling price of the scrap gold less than the value calculated?",
                    "A scrap gold calculator works out the value of your gold based on weight, purity and gold market rates. But gold buyers can deduct the refining costs, testing fees and handling charges. It is also dependent upon the amount of gold scrap available and the policy of the buyer.",
                  ],
                  [
                    "2. Does gold color impact the calculation of the Scrap gold?",
                    "No. Yellow, White and Rose Gold are all considered to have a gold content with a karat purity. Their alloy contents vary, but a gold scrap calculator has the same formula based on the purity of the gold.",
                  ],
                  [
                    "3. How often is the gold price changed?",
                    "The gold calculator uses the latest available 24K gold spot price per gram to estimate your gold's value. You can refresh the price to obtain a different estimate. In any gold standard calculator, it is essential to check the current market price to ensure accurate valuation.",
                  ],
                  [
                    "4. How does a scrap gold calculator determine the value of gold?",
                    "There are three factors to be taken into account while making use of a gold scrap price calculator, which happen to be gold weight, karat purity and the spot price of gold. A gold scale calculator can also be used to check the weight prior to putting it into the calculator.",
                  ],
                  [
                    "5. What is the price of a gold with 2 different karat?",
                    "Yes. A scrap gold calculator USA can be used to determine the value of various gold purities such as 10K, 14K, 18K, 22K and 24K. Just type in the weight, choose the karat number and an approximation of its value will be provided given the prevailing market value.",
                  ],
                ].map(([q, a], idx) => (
                  <details key={q} open={idx === 0}>
                    <summary>
                      {q}
                      <span />
                    </summary>
                    <p>{a}</p>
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
                <h2>Get the Best Value for Your Scrap Gold</h2>
                <p>
                  Check your gold&apos;s estimated melt value using its weight, karat purity, and
                  the latest market price.
                </p>
              </div>
              <Link href="/#calculator" className="sc-btn-white">
                Calculate My Gold Value →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
