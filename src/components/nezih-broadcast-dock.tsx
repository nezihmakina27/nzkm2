"use client";

import { useEffect, useMemo, useState } from "react";
import "./nezih-broadcast-dock.css";
import { fetchMarketTicker, type NmTickerItem } from "@/lib/market-ticker-adapter";

const COMPANY = "NEZİH MAKİNA TRİKO TEKSTİL SAN. VE TİC. LTD. ŞTİ.";

const FALLBACK_HEADLINES = [
  "Shıma Seıkı ve Stoll yedek parçalarında güncel stok ve hızlı tedarik.",
  "İkinci el triko makinalarında alım-satımda güvenilir çözüm ortağınız.",
  "Yedek parça, servis ve teknik destek için hemen iletişime geçin."
];

function formatClock(d: Date) {
  const time = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const date = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
  return { time, date };
}

export function NezihBroadcastDock() {
  const [items, setItems] = useState<NmTickerItem[]>([]);
  const [headlines, setHeadlines] = useState<string[]>(FALLBACK_HEADLINES);
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    let inFlight: AbortController | null = null;
    let nextTimer: ReturnType<typeof setTimeout> | null = null;
    let hasData = false;

    const schedule = (ms: number) => {
      if (!alive) return;
      if (nextTimer) clearTimeout(nextTimer);
      nextTimer = setTimeout(() => { if (alive) void load(true); }, ms);
    };

    const load = async (isBackground = false) => {
      inFlight?.abort();
      const ac = new AbortController();
      inFlight = ac;
      try {
        if (!isBackground && !hasData) setLoading(true);
        const res = await fetchMarketTicker(ac.signal);
        if (!alive || ac.signal.aborted) return;
        if (res.items?.length) {
          hasData = true;
          setItems(res.items);
          setError(false);
          schedule(15000);
        } else {
          if (!hasData) setError(true);
          schedule(4000);
        }
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        if (!alive) return;
        if (!hasData) setError(true);
        schedule(hasData ? 15000 : 4000);
      } finally {
        if (alive) setLoading(false);
      }
    };

    void load(false);

    return () => {
      alive = false;
      inFlight?.abort();
      if (nextTimer) clearTimeout(nextTimer);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const loadNews = async () => {
      try {
        const r = await fetch("/api/live-news", { cache: "no-store" });
        const j = await r.json();
        const list = Array.isArray(j?.items) ? j.items.filter((x: any) => typeof x === "string" && x.trim().length > 10) : [];
        if (alive && list.length) setHeadlines(list);
      } catch {
        // fallback korunur
      }
    };
    loadNews();
    const t = setInterval(loadNews, 60000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setHeadlineIndex((i) => (i + 1) % Math.max(1, headlines.length)), 5000);
    return () => clearInterval(t);
  }, [headlines.length]);

  const loopItems = useMemo(() => [...items, ...items], [items]);
  const clock = now ? formatClock(now) : { time: "--:--:--", date: "--.--.----" };

  return (
    <div className="nm-broadcast-dock" aria-label="Nezih Makina canlı piyasa ve son dakika bandı">
      <div className="nm-ticker-bar">
        <div className="nm-ticker-badge">
          <span className="nm-live-dot" aria-hidden="true"></span>
          <span>CANLI PİYASA</span>
        </div>
        <div className="nm-ticker-viewport">
          {items.length > 0 ? (
            <div className="nm-ticker-track">
              {loopItems.map((it, idx) => (
                <div className="nm-ticker-item" key={it.symbol + "-" + idx}>
                  <span className="nm-ticker-symbol">{it.symbol}</span>
                  <span className="nm-ticker-value" style={{ marginLeft: 6 }}><span style={{ color: "var(--nm-muted)", fontWeight: 500 }}>Alış</span> {it.buy}</span>
                  <span className="nm-ticker-value" style={{ marginLeft: 6 }}><span style={{ color: "var(--nm-muted)", fontWeight: 500 }}>Satış</span> {it.sell}</span>
                  <span className={"nm-ticker-change " + (it.direction === "up" ? "is-up" : it.direction === "down" ? "is-down" : "is-flat")}>
                    {it.direction === "up" ? "▲" : it.direction === "down" ? "▼" : "•"} {it.change}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="nm-ticker-loading" role="status" aria-live="polite">
              <span className="nm-ticker-loading-dot" aria-hidden="true"></span>
              <span>{error && !loading ? "Piyasa verisi alınamadı. Sayfayı yenileyin." : "Piyasa verileri yükleniyor..."}</span>
            </div>
          )}
        </div>
      </div>

      <div className="nm-lower-third">
        <div className="nm-breaking-badge">SON DAKİKA</div>
        <div className="nm-lower-body">
          <div className="nm-headline" title={headlines[headlineIndex % Math.max(1, headlines.length)]}>{headlines[headlineIndex % Math.max(1, headlines.length)]}</div>
          <div className="nm-company" title={COMPANY}>{COMPANY}</div>
        </div>
        <div className="nm-clock" aria-label="Saat ve tarih">
          <div className="nm-clock-time">{clock.time}</div>
          <div className="nm-clock-date">{clock.date}</div>
        </div>
      </div>
    </div>
  );
}

export default NezihBroadcastDock;
