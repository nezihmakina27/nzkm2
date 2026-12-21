"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type TickerProduct = { id: string; name: string; imageUrl?: string | null; price?: number; discountPercent?: number };

export function FlashTicker() {
  const [ticker, setTicker] = useState<TickerProduct[]>([]);

  useEffect(() => {
    const fixed: TickerProduct[] = [
      { id: "fixed-optibelt", name: "V Kayış Optibelt", imageUrl: "/uploads/optibelt-v-kayis.png" },
    ];
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d) ? d.filter((p: any) => p.active !== false).slice(0, 12) : [];
        const merged = [...fixed, ...list.filter((p: any) => p.imageUrl !== fixed[0].imageUrl && p.name !== fixed[0].name)];
        setTicker(merged);
      })
      .catch(() => { setTicker(fixed); });
  }, []);

  return (
    <div className="flash-ticker" aria-label="Ürün akışı">
      <div className="flash-ticker-inner">
        {ticker.length > 0 ? (
          <div className="ticker-track">
            <div className="ticker-row">
              {ticker.map((p) => (
                <Link key={p.id} href="/urunler" className="ticker-item">
                  <span className="ticker-dot" aria-hidden="true" />
                  {p.imageUrl ? <img src={p.imageUrl} alt="" className="ticker-img" /> : <span className="ticker-logo">{(p.name || "Ü").slice(0, 1)}</span>}
                  <span className="ticker-name">{p.name}</span>
                </Link>
              ))}
            </div>
            <div className="ticker-row" aria-hidden="true">
              {ticker.map((p) => (
                <span key={`${p.id}-dup`} className="ticker-item">
                  <span className="ticker-dot" aria-hidden="true" />
                  {p.imageUrl ? <img src={p.imageUrl} alt="" className="ticker-img" /> : <span className="ticker-logo">{(p.name || "Ü").slice(0, 1)}</span>}
                  <span className="ticker-name">{p.name}</span>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="ticker-empty">
            <span className="ticker-dot" aria-hidden="true" />
            <span className="ticker-name">Flaş ürünler yakında</span>
          </div>
        )}
      </div>

      <style jsx>{`
        .flash-ticker { width: 100%; overflow: hidden; position: relative; background: #005099; margin: 0 0 24px 0; min-height: 72px; display: flex; align-items: center; }
        .flash-ticker-inner { display: flex; align-items: center; min-width: 0; }
        .flash-ticker :global(.ticker-track) { display: flex; align-items: center; width: max-content; gap: 0; animation: ticker-scroll 28s linear infinite; }
        .flash-ticker:hover :global(.ticker-track) { animation-play-state: paused; }
        .flash-ticker :global(.ticker-row) { display: flex; align-items: center; gap: 36px; padding-right: 36px; }
        .flash-ticker :global(.ticker-item) { display: inline-flex !important; align-items: center; gap: 14px; color: #FFFFFF; text-decoration: none; white-space: nowrap; padding: 6px 0; }
        .flash-ticker :global(.ticker-item:hover) { opacity: 0.9; }
        .flash-ticker :global(.ticker-dot) { width: 5px; height: 5px; border-radius: 50%; background: rgba(255,255,255,0.7); flex-shrink: 0; }
        .flash-ticker :global(.ticker-img), .flash-ticker :global(.ticker-logo) { width: 140px; height: 60px; border-radius: 10px; object-fit: cover; object-position: center; background: #005099; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; }
        .flash-ticker :global(.ticker-logo) { font-size: 14px; font-weight: 700; color: #FFFFFF; }
        .flash-ticker :global(.ticker-name) { font-size: 16px; font-weight: 700; letter-spacing: 0.01em; color: #FFFFFF; }
        .flash-ticker :global(.ticker-empty) { display: inline-flex; align-items: center; gap: 10px; color: #FFFFFF; font-size: 13px; padding: 4px 16px; }
        @keyframes ticker-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      `}</style>
    </div>
  );
}
