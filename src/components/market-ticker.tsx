"use client";

import { useEffect, useState } from "react";
import "./market-ticker.css";
import {
  fetchMarketTicker,
  getCachedMarketTicker,
  type MarketTickerResponse,
  type TickerItem,
} from "@/lib/market-ticker-service";

function Arrow({ direction }: { direction: TickerItem["direction"] }) {
  if (direction === "up") return <span aria-label="Yükseliş">▲</span>;
  if (direction === "down") return <span aria-label="Düşüş">▼</span>;
  return <span aria-label="Sabit">•</span>;
}

function SkeletonRow() {
  return (
    <div className="market-ticker-row" aria-hidden="true">
      {Array.from({ length: 7 }).map((_, i) => (
        <div className="market-ticker-item" key={i}>
          <div className="ticker-skeleton" />
        </div>
      ))}
    </div>
  );
}

export function MarketTicker() {
  const [data, setData] = useState<MarketTickerResponse | null>(null);
  const [status, setStatus] = useState<"" | "Önbellek" | "Güncel değil">("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setInterval> | null = null;
    let inFlight: AbortController | null = null;

    const load = async () => {
      if (!alive) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      inFlight?.abort();
      const ac = new AbortController();
      inFlight = ac;
      try {
        const next = await fetchMarketTicker(ac.signal);
        if (!alive || ac.signal.aborted) return;
        setData(next);
        setStatus(next.stale ? "Önbellek" : "");
        setLoading(false);
      } catch (err: any) {
        if (!alive || ac.signal.aborted) return;
        const cached = getCachedMarketTicker();
        if (cached) {
          setData(cached);
          setStatus("Önbellek");
        } else {
          setStatus("Güncel değil");
        }
        setLoading(false);
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };

    load();
    timer = setInterval(load, 1000); // anlık yenileme
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
      inFlight?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const items = data?.items ?? [];

  return (
    <div className="market-ticker-wrapper" aria-label="Canlı döviz ve altın veri şeridi">
      <div className="market-ticker-badge">
        <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", marginRight: 6 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="7" fill="#22c55e" />
            <circle cx="12" cy="12" r="10" stroke="#22c55e" strokeWidth="1.5" opacity="0.45" />
          </svg>
        </span>
        <span>CANLI VERİ · HAREM ALTIN &amp; DÖVİZ</span>
        {status ? <span className="market-ticker-status">{status}</span> : null}
      </div>

      {loading && items.length === 0 ? (
        <SkeletonRow />
      ) : (
        <div className="market-ticker-row">
          {items.map((it) => (
            <div className="market-ticker-item" key={it.id}>
              <div className="ticker-title">{it.label}</div>

              {it.price ? (
                <div className="ticker-single-price">{it.price}</div>
              ) : (
                <>
                  <div className="ticker-price-line">Alış <strong>{it.buy ?? "--"}</strong></div>
                  <div className="ticker-price-line">Satış <strong>{it.sell ?? "--"}</strong></div>
                </>
              )}

              <div className={"ticker-change " + it.direction}>
                <Arrow direction={it.direction} />
                <span>{it.changeText}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MarketTicker;
