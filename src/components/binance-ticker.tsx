"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Item = {
  symbol: string;
  name: string;
  buy: string;
  sell: string;
  price: string;
  changePct: number;
  direction: "up" | "down" | "flat";
};

type ApiResp = { ok?: boolean; items?: Item[]; updatedAt?: string };

function fmt(v: string) {
  const n = Number(v);
  if (!Number.isFinite(n)) return v || "--";
  // keep readable: large numbers fewer decimals, small more
  if (Math.abs(n) >= 1000) return n.toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  if (Math.abs(n) >= 1) return n.toLocaleString("tr-TR", { maximumFractionDigits: 4, minimumFractionDigits: 2 });
  return n.toLocaleString("tr-TR", { maximumFractionDigits: 8 });
}

export function BinanceTicker() {
  const [items, setItems] = useState<Item[]>([]);
  const [paused, setPaused] = useState(false);
  const prev = useRef<Record<string, number>>({});
  const [dirs, setDirs] = useState<Record<string, "up" | "down" | "flat">>({});

  const load = async () => {
    try {
      const r = await fetch("/api/binance-markets", { cache: "no-store" });
      const j = (await r.json()) as ApiResp;
      const list = Array.isArray(j.items) ? j.items : [];
      if (list.length) {
        const nextDirs: Record<string, "up" | "down" | "flat"> = {};
        for (const it of list) {
          const n = Number(it.buy || it.price || 0);
          const p = prev.current[it.symbol];
          if (p === undefined) nextDirs[it.symbol] = it.direction || "flat";
          else if (n > p) nextDirs[it.symbol] = "up";
          else if (n < p) nextDirs[it.symbol] = "down";
          else nextDirs[it.symbol] = it.direction || "flat";
          if (Number.isFinite(n) && n > 0) prev.current[it.symbol] = n;
        }
        setDirs(nextDirs);
        setItems(list);
      }
    } catch {
      // keep last good
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, []);

  const tape = useMemo(() => (items.length ? [...items, ...items] : []), [items]);

  return (
    <div className="bnt" aria-label="Binance TR canlı piyasa şeridi">
      <div className="bnt-inner">
        <div className="bnt-tape" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className={"bnt-track" + (paused ? " paused" : "")} aria-live="polite">
            {tape.map((it, i) => {
              const d = dirs[it.symbol] || it.direction || "flat";
              return (
                <div key={it.symbol + "-" + i} className="bnt-item">
                  <span className="bnt-name">{it.name}</span>
                  <span className="bnt-k">Alış</span>
                  <span className={"bnt-v " + d}>{fmt(it.buy)}</span>
                  <span className="bnt-k">Satış</span>
                  <span className={"bnt-v " + d}>{fmt(it.sell)}</span>
                </div>
              );
            })}
            {tape.length === 0 && <span className="bnt-loading">Piyasa verisi bekleniyor…</span>}
          </div>
        </div>
      </div>

      <style>{`
        .bnt{background:#f5f0e6;color:#1a1a1a;border-bottom:1px solid #e6dfd3;font-family:inherit;}
        .bnt-inner{max-width:1600px;margin:0 auto;padding:8px 14px;display:flex;align-items:center;justify-content:center;min-height:46px;}
        .bnt-tape{flex:1 1 auto;overflow:hidden;position:relative;mask-image:linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent);display:flex;justify-content:center;}
        .bnt-track{display:flex;align-items:center;gap:18px;width:max-content;animation:bntScroll 60s linear infinite;}
        .bnt-track.paused{animation-play-state:paused;}
        @keyframes bntScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .bnt-item{display:inline-flex;align-items:baseline;gap:6px;white-space:nowrap;padding:4px 0;}
        .bnt-name{font-size:12px;font-weight:800;color:#1f2a37;letter-spacing:.01em;min-width:42px;}
        .bnt-k{font-size:10px;font-weight:700;color:#4b5563;}
        .bnt-v{font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;min-width:52px;}
        .bnt-v.up{color:#16a34a;}
        .bnt-v.down{color:#dc2626;}
        .bnt-v.flat{color:#1f2a37;}
        .bnt-loading{font-size:12px;color:#6b7280;padding:6px 0;}
        @media (max-width: 800px){
          .bnt-inner{padding:8px 10px;}
          .bnt-item{gap:5px;}
          .bnt-name{font-size:11px;}
          .bnt-v{font-size:11px;}
        }
      `}</style>
    </div>
  );
}
