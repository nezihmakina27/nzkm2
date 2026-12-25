"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Rate = { code: string; alis: string; satis: string; time?: string; alisDir?: string; satisDir?: string; dir?: any };
type ApiResp = { ok?: boolean; rates?: Record<string, Rate>; updatedAt?: string; stale?: boolean; error?: string; items?: any[] };

type Item = {
  code: string;
  label: string;
  buy: string;
  sell: string;
  direction: "up" | "down" | "flat";
  changePct: string;
};

const LABELS: Record<string, string> = {
  USDTRY: "USD/TRY", EURTRY: "EUR/TRY", GBPTRY: "GBP/TRY", CHFTRY: "CHF/TRY",
  EURUSD: "EUR/USD", USDJPY: "USD/JPY", AUDUSD: "AUD/USD", USDCAD: "USD/CAD",
  USDCHF: "USD/CHF", GBPUSD: "GBP/USD",
  ALTIN: "HAS ALTIN (1 GR)", AYAR22: "22 AYAR (1 GR)", AYAR14: "14 AYAR (1 GR)", AYAR8: "8 AYAR (1 GR)",
  KULCEALTIN: "KULCE ALTIN (1 GR)", ONS: "ONS (USD)", GUMUSTRY: "GUMUS (TRY)", XAGUSD: "GUMUS (USD)",
  USDPURE: "USD/SAFE", EURPURE: "EUR/SAFE",
  CEYREK_YENI: "CEYREK (YENI)", CEYREK_ESKI: "CEYREK (ESKI)",
  YARIM_YENI: "YARIM (YENI)", YARIM_ESKI: "YARIM (ESKI)",
  TEK_YENI: "TAM (YENI)", TEK_ESKI: "TAM (ESKI)",
  ATA_YENI: "ATA (YENI)", ATA_ESKI: "ATA (ESKI)", ATA5_YENI: "ATA 5 (YENI)", ATA5_ESKI: "ATA 5 (ESKI)",
  GREMESE_YENI: "GREMESE (YENI)", GREMESE_ESKI: "GREMESE (ESKI)",
};

function dirOf(r?: any): "up" | "down" | "flat" {
  const d = String(r?.dir?.satis_dir ?? r?.dir?.alis_dir ?? r?.satisDir ?? r?.alisDir ?? "");
  if (d === "up") return "up";
  if (d === "down") return "down";
  return "flat";
}

function fmt(v: any) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v ?? "--") || "--";
  if (Math.abs(n) >= 1000) return n.toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  if (Math.abs(n) >= 1) return n.toLocaleString("tr-TR", { maximumFractionDigits: 4, minimumFractionDigits: 2 });
  return n.toLocaleString("tr-TR", { maximumFractionDigits: 8 });
}

function normalizeHarem(items: any[] | undefined): Item[] {
  const list = Array.isArray(items) ? items : [];
  return list.map((r: any) => {
    const code = String(r?.code ?? "").trim();
    if (!code) return null;
    const buy = String(r?.alis ?? "").trim();
    const sell = String(r?.satis ?? "").trim();
    const bNum = Number(buy.replace(",", "."));
    const sNum = Number(sell.replace(",", "."));
    if (!buy || !sell) return null;
    if (!Number.isFinite(bNum) || !Number.isFinite(sNum) || bNum <= 0 || sNum <= 0) return null;
    return {
      code,
      label: LABELS[code] || code,
      buy: buy || "--",
      sell: sell || "--",
      direction: dirOf(r),
      changePct: "",
    } as Item;
  }).filter(Boolean) as Item[];
}

function normalizeBinance(items: any[] | undefined): Item[] {
  const list = Array.isArray(items) ? items : [];
  return list.map((it: any) => ({
    code: String(it.symbol || it.name || ""),
    label: String(it.name || it.symbol || ""),
    buy: fmt(it.buy ?? it.price),
    sell: fmt(it.sell ?? it.price),
    direction: (it.direction === "up" || it.direction === "down") ? it.direction : "flat",
    changePct: String(it.changePct ?? ""),
  }));
}

export function HaremAltinTicker({ source = "harem", speed = 28 }: { source?: "harem" | "binance"; speed?: number }) {
  const [items, setItems] = useState<Item[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [clock, setClock] = useState<string>("");
  const [status, setStatus] = useState<"loading" | "ok" | "stale" | "error">("loading");
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const lastGood = useRef<Item[] | null>(null);
  const prevPrices = useRef<Record<string, number>>({});
  const lastDir = useRef<Record<string, "up" | "down" | "flat">>({});

  const load = async () => {
    try {
      let next: Item[] = [];
      let stale = false;
      let nextUpdatedAt = "";
      if (source === "binance") {
        const r = await fetch("/api/binance-markets", { cache: "no-store" });
        const j = (await r.json()) as ApiResp;
        next = normalizeBinance(j.items);
        stale = !!j.stale;
        nextUpdatedAt = String(j.updatedAt || "");
        if (!next.length) {
          try {
            const r2 = await fetch("/api/market-rates", { cache: "no-store" });
            const j2 = (await r2.json()) as ApiResp;
            next = normalizeHarem((j2 as any).items);
            nextUpdatedAt = String((j2 as any).updatedAt || nextUpdatedAt || "");
          } catch {}
        }
      } else {
        const r = await fetch("/api/market-rates", { cache: "no-store" });
        const j = (await r.json()) as ApiResp;
        // Tum Harem Altin feed'i (dinamik, hardcoded yok)
        next = normalizeHarem((j as any).items);
        // Geri uyumluluk fallback (eski API sekli)
        if (!next.length && j.rates) {
          const legacy = Object.entries(j.rates).map(([k, v]: any) => v ? ({ code: v.code || k, alis: v.alis, satis: v.satis, dir: { satis_dir: v.satisDir, alis_dir: v.alisDir } }) : null).filter(Boolean);
          next = normalizeHarem(legacy as any);
        }
        stale = !!j.stale;
        nextUpdatedAt = String((j as any).updatedAt || "");
      }
      const hasAny = next.some((x) => x.buy !== "--");
      if (hasAny) {
        next = next.map((it) => {
          const n = Number(String(it.buy).replace(/\./g, "").replace(",", "."));
          const prev = prevPrices.current[it.code];
          let dir: "up" | "down" | "flat" = it.direction || "flat";
          if (Number.isFinite(n) && prev !== undefined) {
            if (n > prev) dir = "up";
            else if (n < prev) dir = "down";
            else dir = lastDir.current[it.code] || dir;
          } else if (lastDir.current[it.code]) {
            dir = lastDir.current[it.code];
          }
          if (Number.isFinite(n) && n > 0) prevPrices.current[it.code] = n;
          lastDir.current[it.code] = dir;
          return { ...it, direction: dir };
        });
        lastGood.current = next;
        setItems((prev) => {
          const same = prev.length === next.length && prev.every((p, i) => p.code === next[i].code && p.buy === next[i].buy && p.sell === next[i].sell && p.direction === next[i].direction);
          return same ? prev : next;
        });
        if (nextUpdatedAt) setUpdatedAt(nextUpdatedAt);
        setStatus(stale ? "stale" : "ok");
      } else if (lastGood.current) {
        setStatus("stale");
      } else {
        setStatus("error");
      }
    } catch {
      if (lastGood.current) setStatus("stale");
      else setStatus("error");
    }
  };

  useEffect(() => {
    let alive = true;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let interval: ReturnType<typeof setInterval> | null = null;

    const run = async () => {
      if (!alive || document.hidden) return;
      await load();
      // Harem: sadece ilk yuklemede calissin (1 html yenileme). Veri gelmezse tek retry.
      if (alive && source === "harem" && !lastGood.current) {
        retryTimer = setTimeout(() => { if (alive && !document.hidden) void load(); }, 3000);
      }
    };

    void run();

    // Binance icin mevcut periyodik guncelleme korunur; harem icin yok (hostinger yukunu azaltir).
    if (source !== "harem") {
      const ms = 30000;
      interval = setInterval(() => { if (alive && !document.hidden) void load(); }, ms);
    }

    const onVis = () => {
      if (document.hidden || !alive) return;
      // Harem icin sekme donusunde sadece veri yoksa bir kez dene.
      if (source === "harem") {
        if (!lastGood.current) void load();
        return;
      }
      void load();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      alive = false;
      if (retryTimer) clearTimeout(retryTimer);
      if (interval) clearInterval(interval);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [source]);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock(d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const tape = useMemo(() => {
    const base = items.length ? items : (lastGood.current || []);
    let block = [...base];
    // sadece harem (kisa liste) icin bosluk olmasin diye blok uzatilir; binance'e dokunulmaz
    const minBlock = source === "harem" ? 24 : base.length;
    while (block.length > 0 && block.length < minBlock) block = [...block, ...base];
    return [...block, ...block];
  }, [items, source]);

  const isLoading = !tape.length && status === "loading";
  const isError = !tape.length && status === "error";

  return (
    <div className={"hat hat-" + source} aria-label="Harem Altin canli piyasa seridi">
      <div className="hat-inner">
        <div className="hat-tape" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {tape.length > 0 ? (
            <div className={"hat-track" + (paused ? " paused" : "")} aria-live="polite" style={{ animationDuration: `${speed}s` }}>
              {tape.map((it, i) => (
                <button
                  key={it.code + "-" + i}
                  type="button"
                  className="hat-item hat-item-coin"
                  onClick={() => setSelected((s) => (s?.code === it.code ? null : it))}
                  title={it.label + " detay"}
                >
                  <span className="hat-coin-badge">{(it.label || "?").slice(0, 1)}</span>
                  <span className="hat-label">{it.label}</span>
                  <span className="hat-price"><span className="hat-k">Alis</span><span className={"hat-v " + it.direction}>{it.buy}</span></span>
                  <span className="hat-price"><span className="hat-k">Satis</span><span className={"hat-v " + it.direction}>{it.sell}</span></span>
                  {it.changePct ? (
                    <span className={"hat-pct " + it.direction}>{Number(it.changePct) > 0 ? "+" : ""}{Number(it.changePct).toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}%</span>
                  ) : (
                    <span className={"hat-pct " + it.direction} aria-label={it.direction === "up" ? "Yukselis" : it.direction === "down" ? "Dusus" : "Sabit"}>
                      {it.direction === "up" ? "▲" : it.direction === "down" ? "▼" : "•"}
                    </span>
                  )}</button>
              ))}
            </div>
          ) : (
            <div className="hat-loading" aria-live="polite" role="status">
              <span className="hat-loading-dot" aria-hidden="true" />
              <span className="hat-loading-text">{isError ? "Piyasa verisi alinamadi. Sayfayi yenileyin." : "Piyasa verileri yukleniyor..."}</span>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="hat-detail" role="status" aria-live="polite">
          <div className="hat-detail-inner">
            <strong>{selected.label}</strong>
            <span>Alış: {selected.buy}</span>
            <span>Satış: {selected.sell}</span>
            <span className={"hat-detail-dir " + selected.direction}>
              {selected.direction === "up" ? "Yükseliş" : selected.direction === "down" ? "Düşüş" : "Sabit"}
            </span>
            <span className="hat-detail-time">{updatedAt ? `Güncelleme: ${new Date(updatedAt).toLocaleTimeString("tr-TR")}` : ""}</span>
            <button type="button" className="hat-detail-close" onClick={() => setSelected(null)} aria-label="Kapat">×</button>
          </div>
        </div>
      )}

      <style>{`
        .hat{background:#0b2659;color:#fff;border-bottom:1px solid rgba(255,255,255,0.12);font-family:inherit;}
        .hat-inner{max-width:1400px;margin:0 auto;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:12px;min-height:48px;}
        .hat-left{display:flex;align-items:center;gap:10px;flex:0 0 auto;}
        .hat-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.18);color:#fff;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.02em;white-space:nowrap;}
        .hat-dot{width:7px;height:7px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 4px rgba(61,220,132,0.15);display:inline-block;}
        .hat-clock{font-size:12px;font-weight:700;color:#d7e6f7;font-variant-numeric:tabular-nums;min-width:64px;}
        .hat-tape{flex:1 1 auto;overflow:hidden;position:relative;mask-image:linear-gradient(to right, transparent, #000 24px, #000 calc(100% - 24px), transparent);display:flex;justify-content:center;}
        .hat-track{display:flex;align-items:center;gap:10px;width:max-content;animation:hatScroll 28s linear infinite;will-change:transform;transform:translate3d(0,0,0);}
        .hat-track.paused{animation-play-state:paused;}
        @keyframes hatScroll{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
        @media (prefers-reduced-motion: reduce){.hat-track{animation:none;}}
        .hat-item{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#fff;padding:6px 10px;border-radius:8px;cursor:pointer;white-space:nowrap;font:inherit;}
        .hat-item:hover{background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.22);}
        .hat-label{font-size:11px;font-weight:800;color:#f5f0e6;letter-spacing:.01em;}
        .hat-price{display:inline-flex;align-items:baseline;gap:4px;}
        .hat-k{font-size:10px;color:#b9d3ea;font-weight:700;}
        .hat-v{font-size:12px;font-weight:800;color:#ffffff;font-variant-numeric:tabular-nums;min-width:92px;display:inline-block;text-align:right;}
        .hat-binance .hat-v.up{color:#3ddc84;}
        .hat-binance .hat-v.down{color:#ff7b7b;}
        .hat-binance .hat-v.flat{color:#ffffff;}
        .hat-harem .hat-v{color:#ffffff !important;}
        .hat-dir{font-size:11px;font-weight:800;min-width:14px;text-align:center;}
        .hat-dir.up{color:#3ddc84;}
        .hat-dir.down{color:#ff7b7b;}
        .hat-dir.flat{color:#c7d7e8;}
        .hat-item-coin{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);padding:7px 12px;gap:10px;}
        .hat-coin-badge{width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#1a6fb5,#0b2659);border:1px solid rgba(255,255,255,0.25);display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;color:#fff;flex:0 0 24px;}
        .hat-pct{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;min-width:58px;text-align:center;font-variant-numeric:tabular-nums;}
        .hat-pct.up{color:#3ddc84;background:rgba(61,220,132,0.12);border:1px solid rgba(61,220,132,0.25);}
        .hat-pct.down{color:#ff7b7b;background:rgba(255,123,123,0.12);border:1px solid rgba(255,123,123,0.25);}
        .hat-pct.flat{color:#c7d7e8;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);}
        .hat-right{display:flex;align-items:center;gap:8px;flex:0 0 auto;}
        .hat-state{font-size:10px;color:#d7e6f7;white-space:nowrap;}
        .hat-state.warn{color:#ffd27a;}
        .hat-refresh{background:#005099;color:#fff;border:1px solid #2a78bf;width:34px;height:34px;padding:0;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}
        .hat-refresh:hover{background:#007dc0;}
        .hat-refresh-icon{display:inline-block;flex:0 0 auto;}
        .hat-refresh.spinning .hat-refresh-icon{animation:hatSpin .8s linear infinite;}
        @keyframes hatSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .hat-detail{border-top:1px solid rgba(255,255,255,0.1);background:#09214d;}
        .hat-detail-inner{max-width:1400px;margin:0 auto;padding:8px 14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:12px;}
        .hat-detail-inner strong{color:#f5f0e6;}
        .hat-detail-dir.up{color:#3ddc84;font-weight:700;}
        .hat-detail-dir.down{color:#ff7b7b;font-weight:700;}
        .hat-detail-dir.flat{color:#c7d7e8;font-weight:700;}
        .hat-detail-time{color:#b9d3ea;margin-left:auto;}
        .hat-detail-close{margin-left:4px;background:transparent;border:0;color:#fff;font-size:18px;cursor:pointer;line-height:1;padding:0 4px;}
        .hat-loading{display:flex;align-items:center;justify-content:center;gap:10px;min-height:40px;width:100%;padding:8px 12px;color:#d7e6f7;font-size:13px;font-weight:700;letter-spacing:.01em;}
        .hat-loading-dot{width:10px;height:10px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 4px rgba(61,220,132,0.15);flex:0 0 10px;animation:hatPulse 1s ease-in-out infinite;}
        .hat-loading-text{white-space:nowrap;}
        @keyframes hatPulse{0%,100%{transform:scale(.7);opacity:.5}50%{transform:scale(1);opacity:1}}
        @media (max-width: 800px){
          .hat-inner{padding:8px 10px;gap:8px;flex-wrap:wrap;}
          .hat-left{order:1;}
          .hat-right{order:2;margin-left:auto;}
          .hat-tape{order:3;width:100%;flex-basis:100%;}
          .hat-clock{display:none;}
          .hat-item{padding:6px 8px;gap:6px;}
          .hat-label{font-size:10px;}
          .hat-v{font-size:11px;}
          .hat-detail-time{margin-left:0;width:100%;}
        }
      `}</style>
    </div>
  );
}
