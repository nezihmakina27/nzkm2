"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Banknote, RefreshCw } from "lucide-react";
import { io, type Socket } from "socket.io-client";

type Rate = {
  code: string;
  alis: string;
  satis: string;
  time: string;
  alisDir?: string;
  satisDir?: string;
} | null;
type Rates = { usd: Rate; eur: Rate; ayar22: Rate; gram24: Rate };
type Payload = { ok: boolean; updatedAt?: string; rates?: Rates; error?: string };

const WANTED: Record<string, keyof Rates> = {
  USDTRY: "usd",
  EURTRY: "eur",
  AYAR22: "ayar22",
  ALTIN: "gram24",
};

function fmtTl(v?: string | null) {
  if (!v) return "-";
  const n = Number(String(v).replace(",", "."));
  if (!Number.isFinite(n)) return "-";
  return n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
}

function num(v?: string | null) {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

function dir(prev?: string | null, next?: string | null, prevDir?: string) {
  const p = num(prev);
  const n = num(next);
  if (Number.isFinite(p) && Number.isFinite(n) && n !== p) return n > p ? "up" : "down";
  return prevDir || "";
}

function DirIcon({ dir }: { dir?: string }) {
  if (dir === "up") {
    return (
      <span className="market-dir up" aria-label="Yükseliş" title="Yükseliş">
        <ArrowUp size={13} strokeWidth={2.5} aria-hidden="true" />
      </span>
    );
  }
  if (dir === "down") {
    return (
      <span className="market-dir down" aria-label="Düşüş" title="Düşüş">
        <ArrowDown size={13} strokeWidth={2.5} aria-hidden="true" />
      </span>
    );
  }
  return <span className="market-dir flat" aria-hidden="true" />;
}

export default function MarketRatesLive({ compact = false }: { compact?: boolean }) {
  const [rates, setRates] = useState<Rates>({ usd: null, eur: null, ayar22: null, gram24: null });
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [live, setLive] = useState(false);
  const [cfg, setCfg] = useState<any>({});
  const prevRef = useRef<Rates>({ usd: null, eur: null, ayar22: null, gram24: null });

  useEffect(() => { fetch('/api/public-settings').then(r => r.json()).then(d => setCfg(d || {})).catch(() => {}); }, []);

  const mergeRates = useCallback((incoming: Partial<Rates>, stamp?: string) => {
    setRates((prev) => {
      const next: Rates = { ...prev };
      (Object.keys(incoming) as (keyof Rates)[]).forEach((k) => {
        const r = incoming[k];
        if (!r) return;
        const p = prev[k];
        next[k] = {
          ...r,
          alisDir: r.alisDir || dir(p?.alis, r.alis, p?.alisDir),
          satisDir: r.satisDir || dir(p?.satis, r.satis, p?.satisDir),
        };
      });
      prevRef.current = next;
      return next;
    });
    setUpdatedAt(stamp || new Date().toISOString());
  }, []);

  // 1) Gerçek canlı: Harem socket.io (tarayıcıdan doğrudan)
  useEffect(() => {
    let socket: Socket | null = null;
    try {
      socket = io("https://socket.haremaltin.com", {
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 10000,
        timeout: 10000,
      });
      socket.on("connect", () => setLive(true));
      socket.on("disconnect", () => setLive(false));
      socket.on("connect_error", () => setLive(false));
      socket.on("price_changed", (payload: any) => {
        const data = payload?.data ?? {};
        const patch: Partial<Rates> = {};
        for (const [code, key] of Object.entries(WANTED)) {
          const row = data?.[code];
          if (!row) continue;
          const alis = String(row.alis ?? "");
          const satis = String(row.satis ?? "");
          if (!alis || !satis) continue;
          patch[key] = {
            code,
            alis,
            satis,
            time: String(row.tarih ?? row.kayit_tarihi ?? ""),
            alisDir: String(row.dir?.alis_dir ?? ""),
            satisDir: String(row.dir?.satis_dir ?? ""),
          };
        }
        if (Object.keys(patch).length > 0) mergeRates(patch);
      });
    } catch {
      setLive(false);
    }
    return () => { try { socket?.close(); } catch {} };
  }, [mergeRates]);

  // 2) Yedek: sunucu Harem API (canlılık için periyodik)
  const refreshNow = useCallback(async (manual = false) => {
    if (manual) setLoading(true);
    try {
      const res = await fetch("/api/market-rates?fresh=1", { cache: "no-store" });
      const json = (await res.json()) as Payload;
      if (json?.ok && json.rates) mergeRates(json.rates, json.updatedAt);
    } catch {
      // socket akışı devam eder
    } finally {
      if (manual) setLoading(false);
    }
  }, [mergeRates]);

  useEffect(() => {
    void refreshNow(false);
    const id = window.setInterval(() => { void refreshNow(false); }, 1000);
    return () => window.clearInterval(id);
  }, [refreshNow]);

  const items = [
    { key: "usd", label: "USD", rate: rates.usd },
    { key: "eur", label: "EUR", rate: rates.eur },
    { key: "ayar22", label: "22 Ayar Altın (1 Gr)", rate: rates.ayar22, mobileHidden: true },
    { key: "gram24", label: "24 Ayar Altın (1 Gr)", rate: rates.gram24, mobileHidden: true },
  ];

  const stripBg = !compact && cfg.marketStripBg ? String(cfg.marketStripBg) : undefined;
  const stripTextColor = !compact && cfg.marketStripTextColor ? String(cfg.marketStripTextColor) : undefined;
  const haremText = String(cfg.marketStripHaremText || "HAREM");
  const altinText = String(cfg.marketStripAltinText || "ALTIN");
  const stripFs = !compact && cfg.marketStripFontSize ? Math.min(80, Math.max(12, parseInt(String(cfg.marketStripFontSize), 10) || 30)) : undefined;
  const hasAny = !!(rates.usd || rates.eur || rates.ayar22 || rates.gram24);
  return (
    <div className={"market-strip" + (compact ? " market-strip-compact" : "")} aria-label="Güncel piyasa fiyatları" style={{ background: stripBg, border: "none", boxShadow: "none", position: "relative", overflow: "hidden" }}>
      <div className="market-head" style={{ position: "relative" }}>
        <div className="market-actions" style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 0, marginRight: "auto" }}>
          <span className="market-badge" style={{ color: stripTextColor }} title="Harem Altın canlı veri"><Banknote size={14} aria-hidden="true" /> {live ? "Canlı" : "Anlık"}</span>
          {updatedAt ? <span className="market-live-time" style={{ color: stripTextColor, fontSize: 11, opacity: 0.85, fontVariantNumeric: "tabular-nums" }}>{new Date(updatedAt).toLocaleTimeString("tr-TR")}</span> : null}
        </div>
        <div className="market-wordmark" aria-label="Harem Altın" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", marginLeft: 0 }}>
          <span className="market-wordmark-harem" style={{ color: stripTextColor, fontSize: stripFs }}>{haremText}</span>
          <span className="market-wordmark-altin" style={{ color: stripTextColor, fontSize: stripFs }}>{altinText}</span>
        </div>
        <button
          type="button"
          onClick={() => void refreshNow(true)}
          aria-label="Kurları şimdi yenile"
          title="Kurları şimdi yenile"
          className="market-refresh-btn"
          style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, minHeight: 32, padding: "0 10px", borderRadius: 8, border: "1px solid #D7E5F3", background: "#fff", color: "#0f4c81", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
        >
          <RefreshCw size={14} aria-hidden="true" style={{ animation: "hrspin 0.8s linear infinite" }} />
          Yenile
        </button>
      </div>

      <div className="market-grid" style={{ opacity: hasAny ? 1 : 0.35, transition: "opacity 200ms ease" }}>
        {items.map((it) => (
          <div className={`market-card${it.mobileHidden ? " market-card-desktop-only" : ""}`} key={it.key}>
            <p className="market-card-label">{it.label}</p>
            <div className="market-card-prices">
              <div className="market-price-row">
                <span className="market-price-k">Alış</span>
                <span className="market-price-num">{fmtTl(it.rate?.alis)}</span>
                <span className="market-price-dir"><DirIcon dir={it.rate?.alisDir} /></span>
              </div>
              <div className="market-price-row">
                <span className="market-price-k satis">Satış</span>
                <span className="market-price-num">{fmtTl(it.rate?.satis)}</span>
                <span className="market-price-dir"><DirIcon dir={it.rate?.satisDir} /></span>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!hasAny && (
        <div className="nm-loading-overlay" aria-live="polite">
          <div className="nm-loading-mark">
            <span className="nm-loading-logo">NEZİH MAKİNA</span>
            <span className="nm-loading-sub">Piyasa verileri yükleniyor…</span>
            <span className="nm-loading-bar"><span className="nm-loading-bar-fill" /></span>
          </div>
        </div>
      )}

      <style>{`@keyframes hrspin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
      .market-strip{background:#fff;border:1px solid #D7E5F3;border-radius:10px;padding:6px 10px;box-shadow:0 1px 4px rgba(15,23,42,0.04);}
      .market-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;}
      .market-actions{display:flex;align-items:center;gap:6px;}
      .market-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 7px;border-radius:999px;background:#EEF6FF;color:#0f4c81;font-size:11px;font-weight:700;border:1px solid #D7E5F3;}
      .market-wordmark{display:inline-flex;align-items:center;gap:5px;font-weight:800;line-height:1;letter-spacing:0.03em;}
      .market-wordmark-harem{color:#0B2659;font-size:20px;}
      .market-wordmark-altin{color:#C79A2B;font-size:20px;}
      .market-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;}
      .market-card{background:#FBFDFF;border:1px solid #E3EDF7;border-radius:8px;padding:6px 8px;min-width:0;}
      .market-card-label{margin:0 0 2px;font-size:12px;font-weight:700;color:#0f172a;}
      .market-card-prices{display:grid;gap:2px;}
      .market-price-row{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6px;font-size:12px;}
      .market-price-k{font-size:11px;color:#64748b;min-width:28px;}
      .market-price-v{display:inline-flex;align-items:center;gap:5px;color:#0f172a;font-weight:700;}
      .market-price-num{line-height:1.1;font-variant-numeric:tabular-nums;font-size:12px;text-align:right;color:#0f172a;font-weight:700;}
      .market-dir{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:999px;flex-shrink:0;}
      .market-dir.up{color:#16A34A;background:rgba(22,163,74,0.10);}
      .market-dir.down{color:#DC2626;background:rgba(220,38,38,0.10);}
      .market-dir.flat{width:0;height:0;}
      .market-price-dir{display:inline-flex;align-items:center;justify-content:center;width:14px;min-width:14px;height:14px;}
      @media (max-width: 1100px){ .market-grid{grid-template-columns:repeat(2,minmax(0,1fr));} }
      @media (max-width: 640px){ .market-strip{padding:6px 8px;} .market-wordmark-harem,.market-wordmark-altin{font-size:18px;} .market-card{padding:6px 8px;} .market-card-label{font-size:11px;margin-bottom:2px;} .market-price-row{font-size:11px;gap:4px;} .market-price-num{font-size:11px;} .market-price-k{font-size:10px;min-width:24px;} }
      @media (max-width: 640px){ .market-live-time{display:none !important;} .market-card-desktop-only{display:none !important;} .market-strip:not(.market-strip-compact) .market-grid{display:grid !important; grid-template-columns:repeat(2,minmax(0,1fr)) !important; gap:8px !important;} .market-strip:not(.market-strip-compact) .market-card{min-width:0; width:auto !important;} .market-strip:not(.market-strip-compact) .market-head{display:flex !important; flex-wrap:wrap; gap:8px; align-items:center !important; justify-content:space-between !important;} .market-strip:not(.market-strip-compact) .market-wordmark{position:static !important; transform:none !important; margin:0 !important; order:3; width:100%; justify-content:center; display:flex;} .market-strip:not(.market-strip-compact) .market-actions{order:1; margin-right:0 !important; width:auto !important;} .market-strip:not(.market-strip-compact) .market-refresh-btn{order:2; margin-left:auto !important;} }
      .market-strip-compact{padding:10px 12px !important; border:1px solid #0B2659 !important; border-radius:10px !important; background:#0B2659 !important; box-shadow:none !important;}
      .market-strip-compact .market-head{margin-bottom:10px !important; gap:10px !important; align-items:center !important; display:flex !important; flex-wrap:wrap !important;}
      .market-strip-compact .market-logo{display:none !important;}
      .market-strip-compact .market-brand{align-items:center !important; justify-content:flex-start !important;}
      .market-strip-compact .market-brand{align-items:center !important; justify-content:center !important;}
      .market-strip-compact .market-title{font-size:15px !important;margin:0 !important;font-weight:700 !important; line-height:1.2 !important; color:#FFFFFF !important;}
      .market-strip-compact .market-sub{display:none !important;}
      .market-strip-compact .market-wordmark{display:inline-flex !important; align-items:center !important; justify-content:center !important; gap:8px !important; white-space:nowrap !important; font-weight:800 !important; font-size:28px !important; line-height:1 !important; letter-spacing:0.04em !important; flex:1 !important; text-align:center !important;}
      .market-strip-compact .market-wordmark-harem{color:#FFFFFF !important;}
      .market-strip-compact .market-wordmark-altin{color:#D7B06A !important;}
      .market-strip-compact .market-badge{font-size:12px !important;padding:4px 10px !important; background:rgba(255,255,255,0.16) !important; color:#FFFFFF !important; border:1px solid rgba(255,255,255,0.2) !important;}
      .market-strip-compact .market-grid{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr)) !important;gap:8px !important;}
      .market-strip-compact .market-card{padding:8px 10px !important; border:1px solid rgba(255,255,255,0.14) !important; border-radius:8px !important; background:rgba(255,255,255,0.08) !important; box-shadow:none !important;}
      .market-strip-compact .market-card-label{font-size:13px !important;margin:0 0 6px 0 !important; font-weight:700 !important; color:#FFFFFF !important;}
      .market-strip-compact .market-price-row{font-size:14px !important; gap:8px !important;}
      .market-strip-compact .market-price-k{font-size:12px !important; min-width:32px !important; color:rgba(255,255,255,0.78) !important;}
      .market-strip-compact .market-price-num{font-size:15px !important; color:#FFFFFF !important; font-weight:800 !important;}
      .market-strip-compact .market-price-v{color:#FFFFFF !important;}
      .market-strip-compact button{border-color:rgba(255,255,255,0.3) !important; background:rgba(255,255,255,0.1) !important; color:#FFFFFF !important;}
      @media (max-width: 1100px){ .market-strip-compact .market-grid{grid-template-columns:repeat(2,minmax(0,1fr)) !important;} }
      @media (max-width: 900px){ .market-strip-compact .market-wordmark{position:static !important; transform:none !important; margin:0 auto !important; order:2; flex:1 !important; justify-content:center !important;} .market-strip-compact .market-head{justify-content:flex-start !important; align-items:center !important; flex-wrap:nowrap !important; gap:6px !important;} .market-strip-compact .market-actions{margin-left:0 !important; margin-right:4px !important; order:1; width:auto !important;} .market-strip-compact .market-refresh-btn{order:3 !important; margin-left:auto !important;} .market-strip-compact .market-brand{display:none !important;} }
      @media (max-width: 640px){ .market-strip-compact .market-grid{grid-template-columns:1fr !important;} }
      .nm-loading-overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.88));backdrop-filter:blur(2px);z-index:2;pointer-events:none;}
      .nm-loading-mark{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 18px;}
      .nm-loading-logo{font-size:20px;font-weight:800;letter-spacing:0.18em;color:#005099;line-height:1;}
      .nm-loading-sub{font-size:12px;color:#4B5563;font-weight:500;}
      .nm-loading-bar{width:180px;max-width:60vw;height:3px;border-radius:999px;background:rgba(0,80,153,0.12);overflow:hidden;position:relative;}
      .nm-loading-bar-fill{display:block;width:40%;height:100%;border-radius:999px;background:#005099;animation:nmload 1s ease-in-out infinite;}
      @keyframes nmload{0%{transform:translateX(-120%)}100%{transform:translateX(320%)}}
      `}</style>
    </div>
  );
}
