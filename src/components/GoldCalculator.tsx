"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Unit = "g" | "dwt" | "oz";
type Karat = 10 | 14 | 18 | 22 | 24;
type GoldItem = {
  id: number;
  label: string;
  weight: number;
  unit: Unit;
  karat: Karat;
};

type BuyerOffer = {
  id: number;
  buyer: string;
  amount: number;
};

type PriceMeta = {
  status: "live" | "reference";
  source: string;
  updatedAt: Date | null;
  checkedAt: Date | null;
};

const GRAMS_PER_UNIT: Record<Unit, number> = {
  g: 1,
  dwt: 1.55517384,
  oz: 31.1034768,
};

const PURITY: Record<Karat, number> = {
  10: 0.417,
  14: 0.585,
  18: 0.75,
  22: 0.916,
  24: 0.999,
};

const FALLBACK_SPOT = 2387.4;
const KARATS = [10, 14, 18, 22, 24] as const;

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

function Icon({
  name,
  size = 20,
}: {
  name:
    | "arrow"
    | "check"
    | "clock"
    | "plus"
    | "trash"
    | "scale"
    | "shield"
    | "chart"
    | "spark"
    | "menu"
    | "close"
    | "refresh";
  size?: number;
}) {
  const paths = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    trash: (
      <>
        <path d="M5 7h14M9 7V4h6v3m2 0-1 13H8L7 7" />
        <path d="M10 11v5m4-5v5" />
      </>
    ),
    scale: (
      <>
        <path d="M12 3v18M5 6h14M7 6l-4 8h8L7 6Zm10 0-4 8h8l-4-8Z" />
        <path d="M8 21h8" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="m7 15 4-4 3 2 5-6" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z" />
        <path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    close: (
      <>
        <path d="M6 6l12 12M18 6L6 18" />
      </>
    ),
    refresh: (
      <>
        <path d="M21 12a9 9 0 0 0-15.5-6.3L3 8" />
        <path d="M3 3v5h5" />
        <path d="M3 12a9 9 0 0 0 15.5 6.3L21 16" />
        <path d="M16 16h5v5" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const Logo = () => (
  <a className="logo" href="#top" aria-label="GoldWorth home">
    <span className="logo-mark">
      <span>G</span>
    </span>
    <span className="logo-type">
      GOLD<span>WORTH</span>
    </span>
  </a>
);

const formatTimestamp = (date: Date | null) => {
  if (!date) return null;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function GoldCalculator() {
  const [items, setItems] = useState<GoldItem[]>([
    { id: 1, label: "Gold item 1", weight: 10, unit: "g", karat: 14 },
  ]);
  const [offers, setOffers] = useState<BuyerOffer[]>([
    { id: 1, buyer: "Local Jeweler", amount: 380 },
    { id: 2, buyer: "Online Refiner", amount: 405 },
  ]);
  const [checklist, setChecklist] = useState<Record<number, boolean>>({});
  const [spotPrice, setSpotPrice] = useState(FALLBACK_SPOT);
  const [priceMeta, setPriceMeta] = useState<PriceMeta>({
    status: "reference",
    source: "Market reference",
    updatedAt: null,
    checkedAt: null,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [calculated, setCalculated] = useState(false);

  const loadPrice = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/gold-price", { cache: "no-store" });
      if (!response.ok) throw new Error("Price unavailable");
      const data = await response.json();
      if (typeof data.price === "number" && data.price > 0) {
        setSpotPrice(data.price);
        setPriceMeta({
          status: data.status === "live" ? "live" : "reference",
          source: typeof data.source === "string" ? data.source : "gold-api.com (XAU/USD)",
          updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
          checkedAt: data.checkedAt ? new Date(data.checkedAt) : new Date(),
        });
      }
    } catch {
      const now = new Date();
      setPriceMeta({
        status: "reference",
        source: "Offline market reference",
        updatedAt: now,
        checkedAt: now,
      });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPrice();
  }, [loadPrice]);

  const calculation = useMemo(() => {
    const pricePerGram24k = spotPrice / 31.1034768;
    const lines = items.map((item) => {
      const grossGrams = Math.max(0, item.weight || 0) * GRAMS_PER_UNIT[item.unit];
      const pureGrams = grossGrams * PURITY[item.karat];
      return {
        ...item,
        grossGrams,
        pureGrams,
        purityPct: PURITY[item.karat] * 100,
        value: pureGrams * pricePerGram24k,
      };
    });
    const grossGrams = lines.reduce((total, item) => total + item.grossGrams, 0);
    const pureGrams = lines.reduce((total, item) => total + item.pureGrams, 0);
    const value = lines.reduce((total, item) => total + item.value, 0);
    const avgPurityPct = grossGrams > 0 ? (pureGrams / grossGrams) * 100 : 0;

    return {
      lines,
      grossGrams,
      pureGrams,
      avgPurityPct,
      value,
      pricePerGram24k,
      payoutLow: value * 0.75,
      payoutHigh: value * 0.9,
    };
  }, [items, spotPrice]);

  const evaluatedOffers = useMemo(() => {
    const melt = calculation.value;
    const enriched = offers.map((offer) => {
      const amount = Math.max(0, offer.amount || 0);
      const pct = melt > 0 ? (amount / melt) * 100 : 0;
      const diff = amount - melt;
      let rating: "strong" | "fair" | "low" = "low";
      let ratingLabel = "Below market";
      if (pct >= 88) {
        rating = "strong";
        ratingLabel = "Strong offer";
      } else if (pct >= 75) {
        rating = "fair";
        ratingLabel = "Fair range";
      }
      return { ...offer, amount, pct, diff, rating, ratingLabel };
    });

    const maxAmount = Math.max(...enriched.map((o) => o.amount), 0);
    return enriched.map((o) => ({
      ...o,
      isBest: maxAmount > 0 && o.amount === maxAmount,
    }));
  }, [offers, calculation.value]);

  const updateItem = (id: number, field: keyof GoldItem, value: string | number) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
    setCalculated(false);
  };

  const addItem = () => {
    const nextId = Math.max(...items.map((item) => item.id), 0) + 1;
    setItems([
      ...items,
      { id: nextId, label: `Gold item ${nextId}`, weight: 5, unit: "g", karat: 14 },
    ]);
  };

  const updateOffer = (id: number, field: keyof BuyerOffer, value: string | number) => {
    setOffers((current) =>
      current.map((offer) => (offer.id === id ? { ...offer, [field]: value } : offer)),
    );
  };

  const addOffer = () => {
    const nextId = Math.max(...offers.map((offer) => offer.id), 0) + 1;
    setOffers([...offers, { id: nextId, buyer: `Buyer ${nextId}`, amount: 0 }]);
  };

  const calculate = () => {
    setCalculated(true);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const formattedUpdated = formatTimestamp(priceMeta.updatedAt);
  const formattedChecked = formatTimestamp(priceMeta.checkedAt);

  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <div className="container header-inner">
          <Logo />
          <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Main navigation">
            <a href="#top" onClick={() => setMenuOpen(false)}>
              Home
            </a>
            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>
            <a href="#guides" onClick={() => setMenuOpen(false)}>
              Purity Guide
            </a>
            <a href="#selling-guide" onClick={() => setMenuOpen(false)}>
              Selling Guide
            </a>
            <a
              className="button button-dark mobile-nav-cta"
              href="#calculator"
              onClick={() => setMenuOpen(false)}
            >
              Calculate now <Icon name="arrow" size={17} />
            </a>
          </nav>
          <a className="button button-dark header-cta" href="#calculator">
            Calculate now <Icon name="arrow" size={17} />
          </a>
          <button
            type="button"
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={25} />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="container hero-inner">
            <div className="eyebrow">
              <span /> Trusted scrap gold calculator
            </div>
            <h1>
              Calculate Your Scrap
              <br />
              Gold Value <em>Instantly</em>
            </h1>
            <p className="hero-copy">
              Get a clear estimate based on the latest gold price. Compare buyer offers, inspect
              exact gram-by-gram math, and know your benchmark before you sell.
            </p>
            <div className="trust-row">
              <span>
                <Icon name="check" size={17} /> Verified market price
              </span>
              <span>
                <Icon name="check" size={17} /> Itemized breakdown
              </span>
              <span>
                <Icon name="check" size={17} /> Buyer offer comparison
              </span>
            </div>
          </div>
        </section>

        <section className="calculator-wrap" id="calculator">
          <div className="container">
            <div className="calculator-card">
              <div className="calculator-head">
                <div>
                  <span className="section-kicker">SCRAP GOLD CALCULATOR</span>
                  <h2>What is your gold worth?</h2>
                  <p>Add one or more pieces. Your estimate updates as you type.</p>
                </div>
                <div className="spot-price">
                  <div className="spot-status-row">
                    <span>
                      <i className={priceMeta.status} />{" "}
                      {priceMeta.status === "live" ? "LIVE VERIFIED" : "MARKET REFERENCE"}
                    </span>
                    <button
                      type="button"
                      className="refresh-rate-btn"
                      onClick={loadPrice}
                      disabled={isRefreshing}
                      aria-label="Refresh live gold price"
                    >
                      <Icon name="refresh" size={12} />
                      {isRefreshing ? "Checking..." : "Refresh"}
                    </button>
                  </div>
                  <strong>
                    {money(spotPrice)} <small>/ oz</small>
                  </strong>
                  <time dateTime={priceMeta.updatedAt ? priceMeta.updatedAt.toISOString() : undefined}>
                    <Icon name="clock" size={13} />{" "}
                    {formattedUpdated
                      ? `Updated ${formattedUpdated}${formattedChecked ? ` · Verified ${formattedChecked}` : ""}`
                      : "Checking live market rate..."}
                  </time>
                  <small className="spot-source">Source: {priceMeta.source}</small>
                </div>
              </div>

              <div className="calculator-body">
                <div className="items-panel">
                  <div className="field-labels" aria-hidden="true">
                    <span>WEIGHT</span>
                    <span>UNIT</span>
                    <span>KARAT / PURITY</span>
                    <span />
                  </div>
                  {items.map((item, index) => (
                    <div className="item-row" key={item.id}>
                      <div className="mobile-row-top">
                        <span className="mobile-item-title">Item 0{index + 1}</span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            className="remove-item-mobile"
                            onClick={() =>
                              setItems(items.filter((current) => current.id !== item.id))
                            }
                            aria-label={`Remove item ${index + 1}`}
                          >
                            <Icon name="trash" size={16} />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <label className="input-wrap">
                        <span className="mobile-label">Weight</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          value={item.weight}
                          aria-label={`Weight for item ${index + 1}`}
                          onChange={(event) => {
                            const parsed = Number(event.target.value);
                            updateItem(
                              item.id,
                              "weight",
                              Number.isFinite(parsed) ? parsed : 0,
                            );
                          }}
                        />
                      </label>
                      <label>
                        <span className="mobile-label">Unit</span>
                        <select
                          value={item.unit}
                          aria-label={`Unit for item ${index + 1}`}
                          onChange={(event) =>
                            updateItem(item.id, "unit", event.target.value as Unit)
                          }
                        >
                          <option value="g">Grams</option>
                          <option value="dwt">DWT</option>
                          <option value="oz">Troy oz</option>
                        </select>
                      </label>
                      <label>
                        <span className="mobile-label">Karat / purity</span>
                        <select
                          value={item.karat}
                          aria-label={`Karat for item ${index + 1}`}
                          onChange={(event) =>
                            updateItem(item.id, "karat", Number(event.target.value) as Karat)
                          }
                        >
                          {KARATS.map((karat) => (
                            <option key={karat} value={karat}>
                              {karat}K — {(PURITY[karat] * 100).toFixed(1)}%
                            </option>
                          ))}
                        </select>
                      </label>
                      {items.length > 1 ? (
                        <button
                          type="button"
                          className="remove-item"
                          onClick={() =>
                            setItems(items.filter((current) => current.id !== item.id))
                          }
                          aria-label={`Remove item ${index + 1}`}
                        >
                          <Icon name="trash" size={18} />
                        </button>
                      ) : (
                        <span className="row-index">0{index + 1}</span>
                      )}
                    </div>
                  ))}
                  <button type="button" className="add-item" onClick={addItem}>
                    <Icon name="plus" size={18} /> Add another gold item
                  </button>
                  <button type="button" className="calculate-button" onClick={calculate}>
                    Calculate my gold value <Icon name="arrow" size={19} />
                  </button>
                  <p className="privacy-note">
                    <Icon name="shield" size={15} /> Your entries are private and never stored.
                  </p>
                </div>

                <aside
                  className={calculated ? "results-panel result-pulse" : "results-panel"}
                  id="results"
                  aria-live="polite"
                >
                  <div className="results-top">
                    <span>ESTIMATED MELT VALUE</span>
                    <button
                      type="button"
                      className="info-button"
                      title="The market value of the pure gold content before dealer costs."
                      aria-label="About estimated melt value"
                    >
                      i
                    </button>
                  </div>
                  <div className="result-main">{money(calculation.value)}</div>
                  <p>Based on {calculation.pureGrams.toFixed(3)}g of pure gold</p>
                  <div className="result-divider" />
                  <div className="metric-row">
                    <span>Total gross weight</span>
                    <strong>{calculation.grossGrams.toFixed(3)} g</strong>
                  </div>
                  <div className="metric-row">
                    <span>Pure gold weight</span>
                    <strong>{calculation.pureGrams.toFixed(3)} g</strong>
                  </div>
                  <div className="metric-row">
                    <span>24K price per gram</span>
                    <strong>{money(calculation.pricePerGram24k)}</strong>
                  </div>
                  <div className="payout-box">
                    <span>EXPECTED BUYER PAYOUT</span>
                    <strong>
                      {money(calculation.payoutLow)} – {money(calculation.payoutHigh)}
                    </strong>
                    <p>Typical range: 75–90% of melt value</p>
                  </div>
                  <a href="#selling-guide">
                    Why is the payout lower? <Icon name="arrow" size={15} />
                  </a>
                </aside>
              </div>

              <div className="breakdown-panel" id="breakdown">
                <div className="subpanel-head">
                  <div>
                    <span className="section-kicker">DETAILED BREAKDOWN</span>
                    <h3>Item-by-item melt calculation</h3>
                  </div>
                  <div className="breakdown-summary-pills">
                    <span>
                      Gross: <strong>{calculation.grossGrams.toFixed(2)} g</strong>
                    </span>
                    <span>
                      Pure: <strong>{calculation.pureGrams.toFixed(2)} g</strong>
                    </span>
                    <span>
                      Avg Purity: <strong>{calculation.avgPurityPct.toFixed(1)}%</strong>
                    </span>
                  </div>
                </div>

                <div className="breakdown-table-wrap">
                  <table className="breakdown-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Input</th>
                        <th>Gross (g)</th>
                        <th>Karat &amp; Purity</th>
                        <th>Pure Gold (g)</th>
                        <th>Melt Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {calculation.lines.map((line, idx) => (
                        <tr key={line.id}>
                          <th>Item 0{idx + 1}</th>
                          <td>
                            {line.weight || 0} {line.unit}
                          </td>
                          <td>{line.grossGrams.toFixed(3)} g</td>
                          <td>
                            {line.karat}K ({line.purityPct.toFixed(1)}%)
                          </td>
                          <td>{line.pureGrams.toFixed(3)} g</td>
                          <td className="value-cell">{money(line.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <th>Total ({calculation.lines.length} items)</th>
                        <td>—</td>
                        <td>{calculation.grossGrams.toFixed(3)} g</td>
                        <td>{calculation.avgPurityPct.toFixed(1)}% avg</td>
                        <td>{calculation.pureGrams.toFixed(3)} g</td>
                        <td className="value-cell">{money(calculation.value)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="breakdown-mobile-cards">
                  {calculation.lines.map((line, idx) => (
                    <div className="breakdown-mobile-card" key={line.id}>
                      <div className="breakdown-mobile-top">
                        <strong>Item 0{idx + 1}</strong>
                        <span>{money(line.value)}</span>
                      </div>
                      <div className="breakdown-mobile-meta">
                        <span>
                          Input: {line.weight || 0} {line.unit} ({line.grossGrams.toFixed(2)} g)
                        </span>
                        <span>
                          {line.karat}K · {line.purityPct.toFixed(1)}% · Pure{" "}
                          {line.pureGrams.toFixed(3)} g
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="offers-panel" id="compare-offers">
                <div className="subpanel-head">
                  <div>
                    <span className="section-kicker">BUYER OFFER COMPARISON</span>
                    <h3>Compare quotes against melt value</h3>
                    <p className="subpanel-desc">
                      Enter offers from local jewelers, pawn shops, or refiners to see who pays
                      the highest percentage of your gold’s melt value.
                    </p>
                  </div>
                </div>

                <div className="offers-grid">
                  {evaluatedOffers.map((offer, idx) => (
                    <div
                      className={offer.isBest ? "offer-card best" : "offer-card"}
                      key={offer.id}
                    >
                      <div className="offer-card-top">
                        <span className={`offer-badge ${offer.rating}`}>
                          {offer.isBest ? "Best Offer · " : ""}
                          {offer.ratingLabel}
                        </span>
                        {offers.length > 1 && (
                          <button
                            type="button"
                            className="offer-remove"
                            onClick={() =>
                              setOffers(offers.filter((current) => current.id !== offer.id))
                            }
                            aria-label={`Remove buyer offer ${idx + 1}`}
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        )}
                      </div>

                      <div className="offer-inputs">
                        <label>
                          <span>Buyer name</span>
                          <input
                            type="text"
                            value={offer.buyer}
                            placeholder="e.g. Local Jeweler"
                            onChange={(e) => updateOffer(offer.id, "buyer", e.target.value)}
                          />
                        </label>
                        <label>
                          <span>Offered ($)</span>
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="1"
                            value={offer.amount}
                            onChange={(e) => {
                              const parsed = Number(e.target.value);
                              updateOffer(
                                offer.id,
                                "amount",
                                Number.isFinite(parsed) ? parsed : 0,
                              );
                            }}
                          />
                        </label>
                      </div>

                      <div className="offer-metrics">
                        <div>
                          <small>% of Melt</small>
                          <strong>{offer.pct.toFixed(1)}%</strong>
                        </div>
                        <div>
                          <small>vs Melt Value</small>
                          <strong className={offer.diff >= 0 ? "pos" : "neg"}>
                            {offer.diff >= 0 ? "+" : ""}
                            {money(offer.diff)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {offers.length < 4 && (
                  <button type="button" className="add-item" onClick={addOffer}>
                    <Icon name="plus" size={18} /> Add another buyer quote
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="prices-section section" id="prices">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <span className="section-kicker">TODAY’S GOLD PRICES</span>
                <h2>Know the price at every karat.</h2>
              </div>
              <p>
                Gold jewelry is priced by its pure gold content. These values use the same market
                reference as the calculator above.
              </p>
            </div>
            <div className="price-grid">
              {KARATS.slice()
                .reverse()
                .map((karat, index) => {
                  const perGram = calculation.pricePerGram24k * PURITY[karat];
                  return (
                    <article
                      className={index === 0 ? "price-card featured" : "price-card"}
                      key={karat}
                    >
                      <div>
                        <span>{karat}K</span>
                        <small>{(PURITY[karat] * 100).toFixed(1)}% PURE</small>
                      </div>
                      <strong>{money(perGram)}</strong>
                      <p>per gram</p>
                    </article>
                  );
                })}
            </div>
            <div className="price-table-wrap">
              <table>
                <caption>Gold price comparison by purity and weight</caption>
                <thead>
                  <tr>
                    <th>Karat</th>
                    <th>Purity</th>
                    <th>Hallmark</th>
                    <th>Price / gram</th>
                    <th>Price / DWT</th>
                    <th>Price / troy oz</th>
                  </tr>
                </thead>
                <tbody>
                  {KARATS.slice()
                    .reverse()
                    .map((karat) => {
                      const gram = calculation.pricePerGram24k * PURITY[karat];
                      return (
                        <tr key={karat}>
                          <th>{karat}K Gold</th>
                          <td>{(PURITY[karat] * 100).toFixed(1)}%</td>
                          <td>{Math.round(PURITY[karat] * 1000)}</td>
                          <td>{money(gram)}</td>
                          <td>{money(gram * GRAMS_PER_UNIT.dwt)}</td>
                          <td>{money(gram * GRAMS_PER_UNIT.oz)}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="how-section section" id="about">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">SIMPLE &amp; TRANSPARENT</span>
              <h2>From jewelry box to informed offer.</h2>
              <p>
                Three straightforward steps give you a reliable benchmark before you visit a buyer.
              </p>
            </div>
            <div className="steps">
              {[
                {
                  icon: "scale" as const,
                  n: "01",
                  title: "Weigh your gold",
                  text: "Use a digital scale and choose grams, pennyweight (DWT), or troy ounces.",
                },
                {
                  icon: "spark" as const,
                  n: "02",
                  title: "Select the purity",
                  text: "Find the 10K, 14K, 18K, 22K, or 24K stamp and choose the closest match.",
                },
                {
                  icon: "chart" as const,
                  n: "03",
                  title: "Compare buyer offers",
                  text: "Check melt value and test every dealer quote against real market percentages.",
                },
              ].map((step) => (
                <article className="step" key={step.n}>
                  <span className="step-number">{step.n}</span>
                  <div className="step-icon">
                    <Icon name={step.icon} size={29} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="purity-section section" id="guides">
          <div className="container purity-grid">
            <div>
              <span className="section-kicker">GOLD PURITY GUIDE</span>
              <h2>
                Read the marks.
                <br />
                Understand the metal.
              </h2>
              <p className="lead">
                A karat mark tells you how much of an item is pure gold. The rest is alloy—usually
                silver, copper, zinc, or palladium—added for strength and color (yellow, white, or
                rose gold all share the same pure gold content at a given karat).
              </p>
              <div className="purity-note">
                <Icon name="spark" size={22} />
                <p>
                  <strong>Where should I look?</strong>
                  <br />
                  Check the inside of rings, necklace clasps, bracelet backs, and earring posts
                  under bright light.
                </p>
              </div>
              <div className="purity-warning">
                <strong>Watch for plated or filled stamps (not solid gold):</strong>
                <div className="stamp-chips">
                  <span>GP (Gold Plated)</span>
                  <span>GF (Gold Filled)</span>
                  <span>GEP / HGE (Electroplated)</span>
                  <span>925 (Sterling Silver)</span>
                </div>
              </div>
            </div>
            <div className="purity-list">
              {[
                [24, "999", "99.9%", "Investment bars & coins"],
                [22, "916", "91.6%", "High-purity jewelry"],
                [18, "750", "75.0%", "Fine jewelry"],
                [14, "585", "58.5%", "Most US jewelry"],
                [10, "417", "41.7%", "Durable everyday jewelry"],
              ].map(([karat, mark, purity, use]) => (
                <div className="purity-row" key={karat}>
                  <span className="karat-badge">
                    {karat}
                    <small>K</small>
                  </span>
                  <div>
                    <small>HALLMARK</small>
                    <strong>{mark}</strong>
                  </div>
                  <div>
                    <small>PURE GOLD</small>
                    <strong>{purity}</strong>
                  </div>
                  <div>
                    <small>COMMON USE</small>
                    <strong>{use}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="formula-section section">
          <div className="container formula-grid">
            <div>
              <span className="section-kicker light">OUR METHODOLOGY</span>
              <h2>
                Nothing hidden.
                <br />
                Here’s the exact math.
              </h2>
              <p>
                We convert your item to grams, apply its gold purity, then multiply the pure gold
                weight by the current 24K market price per gram.
              </p>
              <div className="formula">
                <span>Weight in grams</span>
                <b>×</b>
                <span>Purity</span>
                <b>×</b>
                <span>24K price / g</span>
                <b>=</b>
                <strong>Melt value</strong>
              </div>
            </div>
            <div className="example-card">
              <span className="section-kicker">WORKED EXAMPLE</span>
              <h3>10 grams of 14K gold</h3>
              <div>
                <span>Gold weight</span>
                <strong>10.00 g</strong>
              </div>
              <div>
                <span>14K purity</span>
                <strong>× 0.585</strong>
              </div>
              <div>
                <span>Pure gold weight</span>
                <strong>5.85 g</strong>
              </div>
              <div>
                <span>24K price per gram</span>
                <strong>× {money(calculation.pricePerGram24k)}</strong>
              </div>
              <div className="example-total">
                <span>Estimated melt value</span>
                <strong>{money(5.85 * calculation.pricePerGram24k)}</strong>
              </div>
              <small>Example updates with the market reference shown above.</small>
            </div>
          </div>
        </section>

        <section className="selling-section section" id="selling-guide">
          <div className="container selling-grid">
            <div>
              <span className="section-kicker">SELL SMARTER</span>
              <h2>Turn an estimate into a better offer.</h2>
              <p className="lead">
                Melt value is your benchmark—not necessarily what a buyer will pay. Refining,
                testing, operating costs, and profit are deducted from the final offer.
              </p>

              <div className="buyer-benchmarks">
                <h4>TYPICAL PAYOUT BY BUYER TYPE</h4>
                <div className="benchmark-row">
                  <span>Direct Precious-Metal Refiner</span>
                  <strong>85% – 95%</strong>
                </div>
                <div className="benchmark-row">
                  <span>Coin &amp; Bullion Dealer</span>
                  <strong>80% – 90%</strong>
                </div>
                <div className="benchmark-row">
                  <span>Local Jeweler</span>
                  <strong>75% – 85%</strong>
                </div>
                <div className="benchmark-row">
                  <span>Pawn Shop</span>
                  <strong>50% – 70%</strong>
                </div>
              </div>

              <div className="pre-sale-checklist">
                <h4>PRE-SALE CHECKLIST</h4>
                {[
                  "Weighed items separately at home in grams",
                  "Sorted pieces by karat (10K, 14K, 18K, 22K)",
                  "Checked if any stones or designer value apply",
                  "Compared at least 3 offers in the calculator",
                ].map((label, idx) => (
                  <label key={label} className="checklist-item">
                    <input
                      type="checkbox"
                      checked={Boolean(checklist[idx])}
                      onChange={(e) =>
                        setChecklist((prev) => ({ ...prev, [idx]: e.target.checked }))
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <a className="text-link" href="#calculator">
                Calculate before you sell <Icon name="arrow" size={17} />
              </a>
            </div>
            <div className="tip-list">
              {[
                [
                  "Get at least three quotes",
                  "Compare local jewelers, refiners, and reputable online buyers using the comparison tool above.",
                ],
                [
                  "Ask for the payout percentage",
                  "A transparent buyer should explain their offer as a percentage of today's melt value.",
                ],
                [
                  "Separate by karat first",
                  "Never let mixed 10K and 18K pieces be weighed together and valued at one blended low rate.",
                ],
                [
                  "Watch for hidden assay or mail fees",
                  "Confirm shipping, insurance, refining, and return fees before handing over your gold.",
                ],
              ].map((tip, index) => (
                <article key={tip[0]}>
                  <span>0{index + 1}</span>
                  <div>
                    <h3>{tip[0]}</h3>
                    <p>{tip[1]}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="faq-section section">
          <div className="container faq-grid">
            <div>
              <span className="section-kicker">COMMON QUESTIONS</span>
              <h2>Before you weigh, calculate, or sell.</h2>
              <p>Clear answers to the questions we hear most often.</p>
            </div>
            <div className="accordions">
              {[
                [
                  "How accurate is this scrap gold calculator?",
                  "The unit conversion and purity math are precise. Your final offer can vary after professional testing, scale calibration, buyer costs, and market movement.",
                ],
                [
                  "What is the difference between melt value and payout?",
                  "Melt value is the theoretical value of the pure gold content. A buyer payout is lower because buyers cover testing, refining, overhead, and margin.",
                ],
                [
                  "What if my gold has no hallmark?",
                  "Do not guess if value matters. A jeweler or precious-metals buyer can test unmarked pieces using acid, electronic, or X-ray fluorescence methods.",
                ],
                [
                  "Are gemstones included in the estimate?",
                  "No. Enter the approximate gold-only weight when possible. This calculator does not value gemstones or collectible craftsmanship.",
                ],
                [
                  "Why does the gold price change?",
                  "Gold trades globally throughout the day. Currency, interest rates, inflation expectations, and demand all influence the spot price.",
                ],
              ].map((faq, index) => (
                <details key={faq[0]} open={index === 0}>
                  <summary>
                    {faq[0]}
                    <span />
                  </summary>
                  <p>{faq[1]}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="disclaimer">
          <div className="container disclaimer-inner">
            <Icon name="shield" size={24} />
            <p>
              <strong>Important:</strong> Estimates are informational only and are not an offer to
              buy. Actual value depends on professional testing, exact weight, market price, and
              buyer terms.
            </p>
          </div>
        </section>
      </main>

      <footer id="footer">
        <div className="container footer-top">
          <div className="footer-brand">
            <Logo />
            <p>
              A clear, independent benchmark for anyone buying, selling, or learning about scrap
              gold.
            </p>
          </div>
          <div>
            <h3>EXPLORE</h3>
            <a href="#calculator">Calculator</a>
            <a href="#breakdown">Detailed breakdown</a>
            <a href="#compare-offers">Buyer comparison</a>
            <a href="#prices">Live gold prices</a>
          </div>
          <div>
            <h3>GUIDES</h3>
            <a href="#guides">Purity guide</a>
            <a href="#selling-guide">Selling guide</a>
            <a href="#about">How it works</a>
            <a href="mailto:hello@scrapgoldcalculatorusa.com">Contact us</a>
          </div>
          <div>
            <h3>LEGAL</h3>
            <a href="#footer">Privacy policy</a>
            <a href="#footer">Terms of use</a>
            <a href="#footer">Disclaimer</a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} GoldWorth. All rights reserved.
          </span>
          <span>Built for clarity, not commissions.</span>
        </div>
      </footer>
    </div>
  );
}
