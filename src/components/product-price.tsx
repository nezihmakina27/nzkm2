"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

type Currency = "TL" | "USD" | "EUR";

export function ProductPrice({
  priceTl,
  oldPriceTl,
  usdRate,
  eurRate,
  showPrice,
  discountPercent,
}: {
  priceTl: number;
  oldPriceTl: number;
  usdRate: number;
  eurRate: number;
  showPrice: boolean;
  discountPercent: number;
}) {
  const [cur, setCur] = useState<Currency>("TL");

  useEffect(() => {
    const saved = localStorage.getItem("nm_currency");
    if (saved === "TL" || saved === "USD" || saved === "EUR") setCur(saved);
  }, []);

  const pick = (c: Currency) => {
    setCur(c);
    try { localStorage.setItem("nm_currency", c); } catch {}
  };

  const available: Currency[] = ["TL", ...(usdRate > 0 ? ["USD" as Currency] : []), ...(eurRate > 0 ? ["EUR" as Currency] : [])];

  const fmt = (tl: number) => {
    if (cur === "USD" && usdRate > 0) return "$" + (tl / usdRate).toFixed(2);
    if (cur === "EUR" && eurRate > 0) return "€" + (tl / eurRate).toFixed(2);
    return formatPrice(tl);
  };

  return (
    <div className="pp">
      <div className="pp-main">
        {showPrice ? <p className="detail-price pp-price">{fmt(priceTl)}</p> : null}
        {showPrice && discountPercent > 0 && <p className="detail-old-price">{fmt(oldPriceTl)}</p>}
        {showPrice && discountPercent > 0 && <span className="badge badge-green">%{discountPercent} indirim</span>}
      </div>
      {showPrice && available.length > 1 && (
        <div className="pp-switch" aria-label="Para birimi">
          {available.map((c) => (
            <button key={c} type="button" className={`pp-btn ${cur === c ? "active" : ""}`} onClick={() => pick(c)}>{c}</button>
          ))}
        </div>
      )}
      <style>{`
        .pp-main { display:flex; align-items:baseline; gap:12px; flex-wrap:wrap; }
        .pp-price { margin:0; }
        .pp-switch { display:inline-flex; gap:6px; margin-top:10px; flex-wrap:wrap; }
        .pp-btn { min-width:52px; height:34px; padding:0 12px; border:1px solid var(--line); border-radius:999px; background:var(--surface); color:var(--ink-2); font-size:12px; font-weight:600; cursor:pointer; }
        .pp-btn:hover { border-color:var(--line-strong); color:var(--ink); }
        .pp-btn.active { background:var(--ink); color:var(--bg); border-color:var(--ink); }
      `}</style>
    </div>
  );
}
