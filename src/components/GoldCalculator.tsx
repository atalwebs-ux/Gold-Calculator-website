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
  <a className="logo" href="#top" aria-label="Scrap Gold Calculator home">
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

  useEffect(() => {
    type WebMcpNavigator = Navigator & {
      modelContext?: {
        registerTool?: (tool: {
          name: string;
          description: string;
          inputSchema: Record<string, unknown>;
          execute: (args: Record<string, unknown>) => Promise<unknown>;
        }) => void;
      };
    };

    const nav = navigator as WebMcpNavigator;
    if (!nav?.modelContext?.registerTool) return;

    try {
      nav.modelContext.registerTool({
        name: "calculate_scrap_gold_value",
        description:
          "Calculate scrap gold melt value and expected buyer payout range from weight, unit (g, dwt, oz), and karat purity (10, 14, 18, 22, 24).",
        inputSchema: {
          type: "object",
          properties: {
            weight: { type: "number", description: "Weight of gold item" },
            unit: { type: "string", enum: ["g", "dwt", "oz"] },
            karat: { type: "number", enum: [10, 14, 18, 22, 24] },
          },
          required: ["weight", "unit", "karat"],
        },
        execute: async (args) => {
          const weight = Math.max(0, Number(args?.weight ?? 10));
          const unit = (["g", "dwt", "oz"].includes(String(args?.unit)) ? args.unit : "g") as Unit;
          const karat = ([10, 14, 18, 22, 24].includes(Number(args?.karat))
            ? Number(args.karat)
            : 14) as Karat;
          const pricePerGram24k = spotPrice / 31.1034768;
          const grossGrams = weight * GRAMS_PER_UNIT[unit];
          const pureGrams = grossGrams * PURITY[karat];
          const meltValue = pureGrams * pricePerGram24k;
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  weight,
                  unit,
                  karat,
                  grossGrams: Number(grossGrams.toFixed(3)),
                  pureGrams: Number(pureGrams.toFixed(3)),
                  spotPricePerOz: spotPrice,
                  meltValue: Number(meltValue.toFixed(2)),
                  expectedPayoutLow: Number((meltValue * 0.75).toFixed(2)),
                  expectedPayoutHigh: Number((meltValue * 0.9).toFixed(2)),
                }),
              },
            ],
          };
        },
      });

      nav.modelContext.registerTool({
        name: "get_live_gold_spot_price",
        description:
          "Fetch the live XAU/USD gold spot price per troy ounce and 10K-24K per-gram rates.",
        inputSchema: { type: "object", properties: {} },
        execute: async () => {
          const res = await fetch("/api/gold-price", { cache: "no-store" });
          const data = await res.json();
          return {
            content: [{ type: "text", text: JSON.stringify(data) }],
          };
        },
      });
    } catch {
      // Ignore duplicate registration across hot reloads
    }
  }, [spotPrice]);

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
              Scrap Gold Calculator: <em>Know Your Gold&apos;s Worth</em>
            </h1>
            <p className="hero-copy">
              Get a quick and clear estimate of your scrap gold value with our scrap gold calculator
              using the latest gold prices. Check purity, calculate weight-based value, and compare
              buyer offers before you sell.
            </p>
            <div className="trust-row">
              <span>
                <Icon name="check" size={17} /> LIVE GOLD PRICE
              </span>
              <span>
                <Icon name="check" size={17} /> ACCURATE VALUE ESTIMATE
              </span>
              <span>
                <Icon name="check" size={17} /> SMART OFFER COMPARISON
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
              <h2>How to Calculate Your Gold Value in 3 Easy Steps?</h2>
              <p>
                Find out what your gold is worth in just three simple steps. Our scrap gold
                calculator makes it easy to enter your weight, select its purity, and get an instant
                estimate based on the latest market price.
              </p>
            </div>
            <div className="steps">
              {[
                {
                  icon: "scale" as const,
                  n: "01",
                  title: "Enter Gold Weight",
                  text: "Start by entering the weight of your gold item. Choose your preferred measurement unit to get a clear and accurate calculation with our scrap gold calculator.",
                  badge: "Grams · DWT · Troy Ounces",
                },
                {
                  icon: "spark" as const,
                  n: "02",
                  title: "Select Your Gold Purity",
                  text: "Check the hallmark on your gold item and choose its karat value. Whether your gold is 10K, 14K, 18K, 22K, or 24K, the gold calculator adjusts the estimated value according to its purity.",
                  badge: "10K · 14K · 18K · 22K · 24K",
                },
                {
                  icon: "chart" as const,
                  n: "03",
                  title: "Calculate Your Gold Value",
                  text: "Get an instant estimate of your gold's melt value using the current XAU/USD spot price. Use our scrap gold calculator usa to understand your gold's worth and compare buyer offers before selling.",
                  badge: "Weight × Purity × Live Spot Price = Estimated Gold Value",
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
              <h2>Scrap Gold Calculator: Understand Different Gold Purities</h2>
              <p>
                A karat mark reveals how much pure gold your item contains. Use goldcalc to explore
                10K to 24K purity levels, compare gold percentages, and understand hallmark stamps
                and color differences.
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
              <h2>How Does A Scrap Gold Calculator Determine Your Gold&apos;s Value?</h2>
              <p>
                A gold scrap calculator will convert your gold weight to grams, multiply by the
                percentage of karat purity and then by the current gold price of 24K gold per gram.
                Understand the approximate gold scrap melt value before selling with this simple
                calculation.
              </p>
              <div className="formula">
                <strong>MELT VALUE</strong>
                <b>=</b>
                <span>WEIGHT (G)</span>
                <b>×</b>
                <span>PURITY (%)</span>
                <b>×</b>
                <span>24K PRICE PER GRAM</span>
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
              <h2>Tips to Follow Before Selling Your Scrap Gold</h2>
              <p>
                Become prepared before going to a gold buyer. Weigh yourself, get an idea of the
                value of your gold and compare offers with a gold scale calculator before you make
                your selling decision.
              </p>
            </div>

            <div className="sell-tips-grid">
              {[
                [
                  "Check Gold Purity",
                  "Identify your gold's karat (10K, 14K, 18K, 22K, or 24K) before selling. Separate your gold items according to their purity stamps for easier evaluation.",
                ],
                [
                  "Weigh Your Gold Accurately",
                  "Measure your gold in grams, DWT, or troy ounces using a reliable digital scale. Accurate weight measurements help provide a more dependable estimate of your gold's value.",
                ],
                [
                  "Compare Buyer Offers",
                  "Use the scrap gold calculator USA to understand your gold's estimated value and evaluate offers from different gold buyers. Compare their payout percentages to make a more informed selling decision.",
                ],
                [
                  "Understand All Deductions",
                  "Before selling your gold, ask buyers about assay charges, shipping costs, and refining fees. GoldCalc helps establish a value benchmark so you can understand how deductions may affect your final payout.",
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

                <a className="text-link mt-4" href="#calculator">
                  Calculate your gold value <Icon name="arrow" size={16} />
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
              <h2>What Makes Our Scrap Gold Calculator Better?</h2>
              <p>
                Use straightforward calculations, updated gold prices, and helpful tools to
                understand your gold&apos;s estimated value. Everything you need to evaluate your
                gold and make more informed selling decisions.
              </p>
            </div>
            <div className="benefits-grid">
              {[
                {
                  icon: "check" as const,
                  title: "1. Free and Easy to Use",
                  text: "Calculate your gold's estimated value with our simple calculator. No subscriptions, registration, or hidden fees are required. Just enter your gold weight and purity to receive an estimate in seconds.",
                },
                {
                  icon: "clock" as const,
                  title: "2. Instant Gold Value Estimates",
                  text: "Quickly receive up-to-date value estimates based on current market rates. Our gold scale calculator helps you check the weight and understand the estimated worth of your gold items.",
                },
                {
                  icon: "spark" as const,
                  title: "3. Multiple Gold Purity Options",
                  text: "Calculate the value of gold in different purity levels, including 10K, 14K, 18K, 22K, and 24K. Whether you have gold jewelry or scrap gold, select the correct karat purity for your calculation.",
                },
                {
                  icon: "shield" as const,
                  title: "4. Clear and Transparent Calculations",
                  text: "Understand how weight, purity, and current gold prices affect your estimated value. Use our scrap gold calculator USA to check your gold's worth and evaluate different buyer offers before making your selling decision.",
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
              <h2>Before You Weigh, Calculate, or Sell</h2>
              <p>
                Know how to apply a scrap gold calculator and what you&apos;re likely to get for
                your gold before you take an offer.
              </p>
            </div>
            <div className="accordions">
              {[
                [
                  "1. How is the Scrap Gold Calculator Accurate?",
                  "A scrap gold calculator helps with estimating the value of gold based on its weight, purity, and the prevailing market price. Final offer for purchase may change due to the testing and refining costs, and other deductions.",
                ],
                [
                  "2. What's the difference between a Gold Calculator and a Gold Scrap Calculator?",
                  "There are gold calculator and gold scrap calculator to estimate the value of gold and gold scrap based on its purity and weight respectively.",
                ],
                [
                  "3. What is the price of gold scraps?",
                  "A gold scrap price calculator works out the current gold market rate, the weight of the item and the karat purity to determine the value of your gold.",
                ],
                [
                  "4. Do I have a Scrap Gold Calculator USA to compare the offers of the buyers?",
                  "Yes. A scrap gold calculator assists you in knowing the value of your gold and also contrasting the offers from other gold purchasers prior to offering gold.",
                ],
                [
                  "5. What's the purpose of a gold value calculator on a gold scale?",
                  "A gold scale calculator is a handy tool for measuring gold weight in grams, penny weight (DWT) or troy ounces. Weight is crucial to obtaining a value estimate that is accurate.",
                ],
                [
                  "6. What is Goldcalc and how does it help to calculate the value of gold?",
                  "Goldcalc is a simple way to understand gold value calculations. Enter your item's weight and purity to estimate its worth using the current market price.",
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
              <span className="section-kicker light">READY TO KNOW YOUR GOLD&apos;S WORTH?</span>
              <h2>Calculate Your Scrap Gold Value with Confidence.</h2>
              <p>
                Get an instant estimate using current gold prices, karat purity, and accurate weight
                calculations. Know your gold&apos;s worth before accepting a buyer&apos;s offer.
              </p>
            </div>
            <div className="final-cta-actions">
              <a href="#calculator" className="calculate-button final-cta-btn">
                CALCULATE GOLD VALUE <Icon name="arrow" size={18} />
              </a>
              <Link href="/blog" className="button button-outline">
                EXPLORE GOLD GUIDES
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
