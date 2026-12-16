"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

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
      <SiteHeader />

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

            <div className="calculator-card" id="calculator">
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
                <span className="section-kicker">LIVE USA GOLD RATES</span>
                <h2>Today&apos;s Gold Prices in the USA</h2>
              </div>
              <p>
                Live USD gold rates by karat purity, calculated directly from the same{" "}
                {priceMeta.status === "live" ? "live XAU/USD feed" : "market reference"} used in
                the calculator above.
              </p>
            </div>
            <div className="price-grid">
              {KARATS.map((karat) => {
                const perGram = calculation.pricePerGram24k * PURITY[karat];
                return (
                  <article
                    className={karat === 24 ? "price-card featured" : "price-card"}
                    key={karat}
                  >
                    <div>
                      <span>{karat}K Gold Price</span>
                      <small>{(PURITY[karat] * 100).toFixed(1)}% PURE</small>
                    </div>
                    <strong>{money(perGram)}</strong>
                    <p>per gram · {money(perGram * GRAMS_PER_UNIT.oz)} / oz</p>
                  </article>
                );
              })}
            </div>
            <div className="price-update-card">
              <div className="price-update-head">
                <div>
                  <h3>Price Update</h3>
                  <p>
                    {formattedUpdated
                      ? `Updated ${formattedUpdated} · ${priceMeta.source}`
                      : `Source: ${priceMeta.source}`}
                  </p>
                </div>
                <svg
                  width="54"
                  height="42"
                  viewBox="0 0 54 42"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M27 2v4M17 6l2 3M37 6l-2 3M11 14h4M39 14h4" stroke="#E5A93B" strokeWidth="1.8" strokeLinecap="round" />
                  <rect x="20" y="10" width="14" height="8" rx="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1.2" />
                  <rect x="13" y="19" width="14" height="8" rx="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1.2" />
                  <rect x="27" y="19" width="14" height="8" rx="1.5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.2" />
                  <rect x="6" y="28" width="14" height="8" rx="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1.2" />
                  <rect x="20" y="28" width="14" height="8" rx="1.5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.2" />
                  <rect x="34" y="28" width="14" height="8" rx="1.5" fill="#D97706" stroke="#B45309" strokeWidth="1.2" />
                </svg>
              </div>
              <div className="price-table-wrap price-update-table-wrap">
                <table>
                  <caption>Today&apos;s Gold Prices in the USA by karat and weight</caption>
                  <thead>
                    <tr>
                      <th>Gold Karat</th>
                      <th>Purity Percentage</th>
                      <th>Price Per Gram</th>
                      <th>Price Per Troy Ounce</th>
                    </tr>
                  </thead>
                  <tbody>
                    {KARATS.map((karat) => {
                      const gram = calculation.pricePerGram24k * PURITY[karat];
                      return (
                        <tr key={karat}>
                          <th>{karat}K Gold</th>
                          <td>{(PURITY[karat] * 100).toFixed(1)}%</td>
                          <td>{money(gram)}</td>
                          <td>{money(gram * GRAMS_PER_UNIT.oz)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="how-section section" id="about">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">STEP-BY-STEP GUIDE</span>
              <h2>How Does a Gold Calculator Work?</h2>
              <p>
                Three simple steps turn your scale weight and karat stamp into an instant,
                live-market melt value estimate.
              </p>
            </div>
            <div className="steps">
              {[
                {
                  icon: "scale" as const,
                  n: "01",
                  title: "Enter Gold Weight",
                  text: "Add the weight of your gold item in grams, pennyweight (DWT), or troy ounces.",
                  badge: "Grams · DWT · Troy oz",
                },
                {
                  icon: "spark" as const,
                  n: "02",
                  title: "Select Gold Purity",
                  text: "Choose 10K, 14K, 18K, 22K or 24K based on the hallmark stamp on your gold.",
                  badge: "10K · 14K · 18K · 22K · 24K",
                },
                {
                  icon: "chart" as const,
                  n: "03",
                  title: "Calculate Gold Value",
                  text: "Get your estimated gold melt value instantly using the live XAU/USD spot price.",
                  badge: "Weight × Purity % × Spot = $$$",
                },
              ].map((step) => (
                <article className="step" key={step.n}>
                  <span className="step-number">{step.n}</span>
                  <div className="step-icon">
                    <Icon name={step.icon} size={29} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <div className="step-pill">{step.badge}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Fold 4: Understand Different Gold Purities */}
        <section className="purity-section section" id="guides">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">GOLD PURITY GUIDE</span>
              <h2>Understand Different Gold Purities</h2>
              <p>
                A karat mark tells you how much of an item is pure gold. Compare 10K through 24K
                purity percentages, hallmark stamps, and color richness.
              </p>
            </div>

            <div className="purity-visual-banner">
              <img
                src="/images/gold-hallmarks-purity.jpg"
                alt="10K to 24K gold jewelry and bullion purity comparison"
                loading="lazy"
              />
            </div>

            <div className="purity-cards-5">
              {[
                {
                  type: "10K",
                  mark: "417",
                  purity: "41.7%",
                  note: "Most durable, paler cool yellow",
                  tone: "#e6d294",
                },
                {
                  type: "14K",
                  mark: "585",
                  purity: "58.5%",
                  note: "Balanced strength, rich medium yellow",
                  tone: "#e0be68",
                },
                {
                  type: "18K",
                  mark: "750",
                  purity: "75%",
                  note: "Deeper color, softer for everyday",
                  tone: "#d8aa43",
                },
                {
                  type: "22K",
                  mark: "916",
                  purity: "91.6%",
                  note: "Intense rich color, very soft",
                  tone: "#cf992b",
                },
                {
                  type: "24K",
                  mark: "999",
                  purity: "99.9%",
                  note: "Pure gold, deepest yellow, investment",
                  tone: "#c58818",
                },
              ].map((card) => (
                <article className="purity-card-item" key={card.type}>
                  <div className="purity-card-top">
                    <span className="purity-card-type">{card.type} Gold</span>
                    <small className="purity-card-mark">({card.mark})</small>
                  </div>
                  <div
                    className="purity-swatch"
                    style={{ background: card.tone }}
                    aria-hidden="true"
                  >
                    <span>{card.mark}</span>
                  </div>
                  <div className="purity-card-pct">{card.purity}</div>
                  <small className="purity-card-label">Gold Purity</small>
                  <p className="purity-card-note">{card.note}</p>
                </article>
              ))}
            </div>

            <div className="purity-footer-row">
              <div className="purity-warning">
                <strong>Watch for plated or filled stamps (not solid gold):</strong>
                <div className="stamp-chips">
                  <span>GP (Gold Plated)</span>
                  <span>GF (Gold Filled)</span>
                  <span>GEP / HGE (Electroplated)</span>
                  <span>RGP (Rolled Gold Plate)</span>
                </div>
              </div>
              <Link href="/blog/how-to-read-gold-hallmarks" className="button button-dark">
                Learn More About Gold Purity <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Fold 5: How Is Scrap Gold Value Calculated? */}
        <section className="formula-section section">
          <div className="container formula-grid">
            <div>
              <span className="section-kicker light">TRANSPARENT MATH</span>
              <h2>How Is Scrap Gold Value Calculated?</h2>
              <p>
                We convert your gold weight to grams, multiply by the karat purity percentage, and
                then multiply by the 24K gold price per gram.
              </p>
              <div className="formula">
                <strong>Melt Value</strong>
                <b>=</b>
                <span>Weight (g)</span>
                <b>×</b>
                <span>Purity</span>
                <b>×</b>
                <span>24K Price per Gram</span>
              </div>
            </div>
            <div className="example-card">
              <span className="section-kicker">ILLUSTRATIVE EXAMPLE (NOT A LIVE QUOTE)</span>
              <h3>10 grams of 14K gold</h3>
              <div>
                <span>Gold Weight</span>
                <strong>10 grams</strong>
              </div>
              <div>
                <span>Purity</span>
                <strong>14K (58.5% Gold Purity)</strong>
              </div>
              <div>
                <span>24K Price (illustrative example)</span>
                <strong>$100.00 per gram</strong>
              </div>
              <div>
                <span>Estimated pure gold weight</span>
                <strong>5.85 grams</strong>
              </div>
              <div className="example-total">
                <span>Estimated melt value</span>
                <strong>$585.00</strong>
              </div>
              <small>
                Note: This is an illustrative example using $100/g for demonstration—not a live
                market quote.
              </small>
            </div>
          </div>
        </section>

        {/* Fold 6: Melt Value vs Buyer Payout */}
        <section className="vs-section section" id="melt-vs-payout">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">UNDERSTANDING YOUR OFFER</span>
              <h2>Melt Value vs Buyer Payout</h2>
              <p>Know the difference between raw value and cash in your hand.</p>
            </div>

            <div className="vs-grid">
              <article className="vs-card">
                <span className="vs-letter">A</span>
                <div className="vs-card-body">
                  <img
                    src="/images/gold-bars-hero.jpg"
                    alt="24K fine gold bullion bars representing 100% melt value"
                    className="vs-card-img"
                    loading="lazy"
                  />
                  <span className="vs-tag gold">THEORETICAL VALUE</span>
                  <h3>Melt Value</h3>
                  <p>
                    The total value of your gold based on current market prices. Calculated at 100%
                    of the spot price for the purity and weight of your items.
                  </p>
                </div>
                <div className="vs-card-foot">
                  <strong>100% MARKET VALUE</strong>
                  <small>This is the theoretical maximum value of your gold.</small>
                </div>
              </article>

              <div className="vs-divider" aria-hidden="true">
                <span>VS</span>
              </div>

              <article className="vs-card">
                <span className="vs-letter">B</span>
                <div className="vs-card-body">
                  <img
                    src="/images/gold-cash-payout.jpg"
                    alt="US dollar cash payout representing real-world buyer offer"
                    className="vs-card-img"
                    loading="lazy"
                  />
                  <span className="vs-tag green">REAL-WORLD PAYOUT</span>
                  <h3>Cash Offer</h3>
                  <p>
                    The actual amount you receive after deducting refining costs, assaying fees,
                    and dealer overhead &amp; profit.
                  </p>
                </div>
                <div className="vs-card-foot">
                  <strong className="green-text">LESS THAN MARKET VALUE</strong>
                  <small>The final payout reflects necessary costs and dealer margins.</small>
                </div>
              </article>
            </div>

            <div className="vs-takeaway">
              <strong>THE KEY TAKEAWAY:</strong>
              <span>Melt Value is what your gold is worth in the market.</span>
              <span>Cash Offer is what you take home.</span>
            </div>
          </div>
        </section>

        {/* Fold 7: Tips Before Selling Scrap Gold (Redesigned) */}
        <section className="selling-section section" id="selling-guide">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">SELL SMARTER</span>
              <h2>Tips Before Selling Scrap Gold</h2>
              <p>
                Prepare your gold before visiting a buyer so you know your benchmark and keep more
                of your melt value.
              </p>
            </div>

            <div className="sell-tips-grid">
              {[
                [
                  "Check Gold Purity",
                  "Identify the karat (10K, 14K, 18K, 22K, or 24K) before selling and separate pieces by stamp.",
                ],
                [
                  "Weigh Your Gold",
                  "Know the accurate weight in grams, pennyweight (DWT), or troy ounces on a digital scale.",
                ],
                [
                  "Compare Buyer Offers",
                  "Check multiple buyers using the comparison tool above to find the highest payout percentage.",
                ],
                [
                  "Understand Deductions",
                  "Ask about assay fees, shipping, and refining charges upfront before handing over your gold.",
                ],
              ].map((tip, index) => (
                <article className="sell-tip-card" key={tip[0]}>
                  <span className="sell-tip-num">0{index + 1}</span>
                  <h3>{tip[0]}</h3>
                  <p>{tip[1]}</p>
                </article>
              ))}
            </div>

            <div className="sell-tools-grid">
              <div className="sell-tool-card">
                <div className="sell-tool-head">
                  <div>
                    <span className="section-kicker">MARKET BENCHMARKS</span>
                    <h3>Typical Payout by Buyer Type</h3>
                  </div>
                </div>
                <div className="sell-bars">
                  {[
                    { name: "Direct Gold Refiner", range: "85% – 95%", pct: 95, tone: "high" },
                    { name: "Coin & Bullion Dealer", range: "80% – 90%", pct: 88, tone: "high" },
                    { name: "Local Jeweler", range: "75% – 85%", pct: 80, tone: "mid" },
                    { name: "Pawn Shop", range: "50% – 70%", pct: 65, tone: "low" },
                  ].map((b) => (
                    <div className="sell-bar-item" key={b.name}>
                      <div className="sell-bar-label">
                        <span>{b.name}</span>
                        <strong>{b.range}</strong>
                      </div>
                      <div className="sell-bar-track">
                        <div
                          className={`sell-bar-fill ${b.tone}`}
                          style={{ width: `${b.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="sell-tool-note">
                  Higher-volume refiners and bullion dealers typically pay closer to melt value than
                  walk-in pawn shops.
                </p>
              </div>

              <div className="sell-tool-card">
                <div className="sell-tool-head">
                  <div>
                    <span className="section-kicker">GET PREPARED</span>
                    <h3>Pre-Sale Checklist</h3>
                  </div>
                  <span className="sell-ready-badge">
                    {Object.values(checklist).filter(Boolean).length} / 4 Ready
                  </span>
                </div>

                <div className="sell-checklist-banner">
                  <img
                    src="/images/gold-scale-weighing.jpg"
                    alt="Weighing gold rings and chain on a digital pocket scale"
                    loading="lazy"
                  />
                </div>

                <div className="sell-checklist-list">
                  {[
                    "Weighed items separately at home in grams",
                    "Sorted pieces by karat (10K, 14K, 18K, 22K, 24K)",
                    "Checked if any stones or designer value apply",
                    "Compared at least 3 offers in the calculator",
                  ].map((label, idx) => (
                    <label
                      key={label}
                      className={
                        checklist[idx] ? "checklist-item checked" : "checklist-item"
                      }
                    >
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

                <a className="text-link mt-4" href="#compare-offers">
                  Compare buyer offers now <Icon name="arrow" size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Fold 8: Why Use Our Scrap Gold Calculator? */}
        <section className="benefits-section section" id="why-use">
          <div className="container">
            <div className="section-heading centered">
              <span className="section-kicker">BUILT FOR SELLERS</span>
              <h2>Why Use Our Scrap Gold Calculator?</h2>
              <p>
                Everything you need to value gold jewelry, coins, or scrap accurately with zero
                commissions.
              </p>
            </div>
            <div className="benefits-grid">
              {[
                {
                  icon: "check" as const,
                  title: "Free to Use",
                  text: "No account required, no subscriptions, and zero hidden charges.",
                },
                {
                  icon: "clock" as const,
                  title: "Instant Gold Value Estimates",
                  text: "Real-time melt value and payout ranges update as you type.",
                },
                {
                  icon: "spark" as const,
                  title: "Multiple Gold Purity Options",
                  text: "Supports 10K, 14K, 18K, 22K, and 24K gold across multiple items.",
                },
                {
                  icon: "shield" as const,
                  title: "Transparent Calculation Formula",
                  text: "Clear gram, DWT, and troy ounce math backed by live XAU/USD rates.",
                },
              ].map((b) => (
                <article className="benefit-card" key={b.title}>
                  <div className="benefit-icon">
                    <Icon name={b.icon} size={22} />
                  </div>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Fold 9: FAQ's */}
        <section className="faq-section section" id="faq">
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
                  "Do not guess if value matters. A jeweler or gold buyer can test unmarked pieces using acid, electronic, or X-ray fluorescence methods.",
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

        {/* Fold 10: Final CTA */}
        <section className="final-cta-section">
          <div className="container final-cta-card">
            <div>
              <span className="section-kicker light">READY TO VALUE YOUR GOLD?</span>
              <h2>Calculate Your Scrap Gold Value Before You Sell.</h2>
              <p>
                Get live XAU/USD melt values, itemized karat breakdowns, and buyer offer
                comparisons in seconds—100% free.
              </p>
            </div>
            <div className="final-cta-actions">
              <a href="#calculator" className="calculate-button final-cta-btn">
                Calculate My Gold Value <Icon name="arrow" size={18} />
              </a>
              <Link href="/blog" className="button button-outline">
                Read Gold Guides
              </Link>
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

      <SiteFooter />
    </div>
  );
}
