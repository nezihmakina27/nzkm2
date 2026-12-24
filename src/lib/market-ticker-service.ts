export type TickerDirection = "up" | "down" | "flat";

export type TickerItem = {
  id: string;
  label: string;
  buy?: string;
  sell?: string;
  price?: string;
  changeText: string;
  direction: TickerDirection;
};

export type MarketTickerResponse = {
  items: TickerItem[];
  updatedAt: string;
  source?: string;
  stale?: boolean;
};

type RawAny = Record<string, any>;

const FEED_URL = (process.env.NEXT_PUBLIC_MARKET_FEED_URL || process.env.MARKET_FEED_URL || "/api/market-rates").trim();
const API_KEY = (process.env.NEXT_PUBLIC_MARKET_API_KEY || process.env.MARKET_API_KEY || "").trim();
const TIMEOUT_MS = 8000;
const STORAGE_KEY = "nezih_market_ticker_last_good_v1";

const ORDER: Array<{ id: string; label: string; codes: string[]; mode: "fx" | "single" }> = [
  { id: "usdtry", label: "USD/TRY", codes: ["USDTRY", "USD", "usd"], mode: "fx" },
  { id: "eurtry", label: "EUR/TRY", codes: ["EURTRY", "EUR", "eur"], mode: "fx" },
  { id: "gram22", label: "22 AYAR ALTIN", codes: ["AYAR22", "YIA22", "22AYAR", "gram22", "ayar22"], mode: "fx" },
  { id: "gram24", label: "24 AYAR ALTIN", codes: ["ALTIN", "KULCEALTIN", "XAU", "gram24", "gram-altin", "has-altin"], mode: "fx" },
  { id: "eurusd", label: "EUR/USD", codes: ["EURUSD", "eurusd"], mode: "single" },
  { id: "gbptry", label: "GBP/TRY", codes: ["GBPTRY", "GBP", "gbp"], mode: "fx" },
  { id: "chftry", label: "CHF/TRY", codes: ["CHFTRY", "CHF", "chf"], mode: "fx" },
];

function toNum(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!s) return null;
  // hem "1.234,56" hem "1234.56" destekle
  let n = Number(s.replace(/\s/g, ""));
  if (!Number.isFinite(n)) {
    const tr = Number(s.replace(/\./g, "").replace(",", "."));
    n = tr;
  }
  return Number.isFinite(n) ? n : null;
}

function fmt(v: unknown, maxFrac = 2, minFrac = 2): string {
  const n = toNum(v);
  if (n === null) return "--";
  return n.toLocaleString("tr-TR", { maximumFractionDigits: maxFrac, minimumFractionDigits: minFrac });
}

function fmtEurUsd(v: unknown): string {
  const n = toNum(v);
  if (n === null) return "--";
  // 3-4 ondal?k (tutarl? 4)
  return n.toLocaleString("tr-TR", { maximumFractionDigits: 4, minimumFractionDigits: 4 });
}

function dirFromRaw(v: unknown): TickerDirection {
  const s = String(v ?? "").toLowerCase();
  if (s === "up" || s === "yukari" || s === "y?kseli?" || s === "rise" || s === "1" || s === "+") return "up";
  if (s === "down" || s === "asagi" || s === "a?a??" || s === "d????" || s === "fall" || s === "-1" || s === "-") return "down";
  return "flat";
}

function changeFrom(prev: number | null, next: number | null, rawChange?: unknown): { text: string; direction: TickerDirection } {
  const rawN = toNum(rawChange);
  if (rawN !== null && rawChange !== "" && rawChange !== undefined) {
    const direction: TickerDirection = rawN > 0 ? "up" : rawN < 0 ? "down" : "flat";
    const sign = rawN > 0 ? "+" : "";
    return { text: sign + rawN.toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + "%", direction };
  }
  if (prev !== null && next !== null && prev !== 0) {
    const pct = ((next - prev) / prev) * 100;
    const direction: TickerDirection = pct > 0.0001 ? "up" : pct < -0.0001 ? "down" : "flat";
    const sign = pct > 0 ? "+" : "";
    return { text: sign + pct.toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + "%", direction };
  }
  return { text: "0,00%", direction: "flat" };
}

function pickRawMap(payload: any): Map<string, RawAny> {
  const map = new Map<string, RawAny>();
  const push = (key: string, val: any) => {
    if (!key || !val || typeof val !== "object") return;
    map.set(String(key).toUpperCase(), val);
  };

  // 1) { items: [{code, alis, satis, ...}] } (mevcut /api/market-rates)
  if (Array.isArray(payload?.items)) {
    for (const it of payload.items) {
      const k = it?.code ?? it?.kod ?? it?.symbol ?? it?.name ?? it?.id;
      if (k) push(String(k), it);
    }
  }
  // 2) { rates: { usd: {...}, eur: {...} } }
  if (payload?.rates && typeof payload.rates === "object" && !Array.isArray(payload.rates)) {
    for (const [k, v] of Object.entries(payload.rates)) push(k, v as any);
  }
  // 3) { data: [...] } veya { data: {...} }
  if (Array.isArray(payload?.data)) {
    for (const it of payload.data) {
      const k = it?.code ?? it?.kod ?? it?.symbol ?? it?.name ?? it?.id;
      if (k) push(String(k), it);
    }
  } else if (payload?.data && typeof payload.data === "object") {
    for (const [k, v] of Object.entries(payload.data)) push(k, v as any);
  }
  // 4) duz dizi
  if (Array.isArray(payload)) {
    for (const it of payload) {
      const k = it?.code ?? it?.kod ?? it?.symbol ?? it?.name ?? it?.id;
      if (k) push(String(k), it);
    }
  }
  return map;
}

function findRaw(map: Map<string, RawAny>, codes: string[]): RawAny | null {
  for (const c of codes) {
    const hit = map.get(c.toUpperCase());
    if (hit) return hit;
  }
  return null;
}

function getField(raw: RawAny | null, names: string[]): unknown {
  if (!raw) return undefined;
  for (const n of names) {
    if (raw[n] !== undefined && raw[n] !== null && raw[n] !== "") return raw[n];
    const lower = n.toLowerCase();
    for (const k of Object.keys(raw)) {
      if (k.toLowerCase() === lower && raw[k] !== undefined && raw[k] !== null && raw[k] !== "") return raw[k];
    }
  }
  return undefined;
}

let lastGoodMemory: MarketTickerResponse | null = null;
const prevValueById = new Map<string, number>();

function readLastGood(): MarketTickerResponse | null {
  if (lastGoodMemory) return lastGoodMemory;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) {
      lastGoodMemory = parsed;
      return parsed;
    }
  } catch {}
  return null;
}

function writeLastGood(data: MarketTickerResponse) {
  lastGoodMemory = data;
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

export function mapTickerResponse(payload: any): MarketTickerResponse {
  const map = pickRawMap(payload);
  const items: TickerItem[] = ORDER.map((def) => {
    const raw = findRaw(map, def.codes);
    const buyRaw = getField(raw, ["alis", "buy", "buying", "bid", "alis_fiyati", "buyPrice"]);
    const sellRaw = getField(raw, ["satis", "sell", "selling", "ask", "satis_fiyati", "sellPrice"]);
    const priceRaw = getField(raw, ["satis", "sell", "price", "alis", "buy", "rate", "value"]);
    const changeRaw = getField(raw, ["change", "changePct", "change_percent", "yuzde", "percent", "degisim"]);
    const dirRaw = getField(raw, ["direction", "dir", "yon", "trend", "satis_dir", "alis_dir"]) ?? (raw?.dir as any)?.satis_dir ?? (raw?.dir as any)?.alis_dir;

    const refNum = toNum(def.mode === "single" ? (priceRaw ?? sellRaw ?? buyRaw) : (sellRaw ?? buyRaw ?? priceRaw));
    const prev = prevValueById.get(def.id) ?? null;
    let { text: changeText, direction } = changeFrom(prev, refNum, changeRaw);
    const rawDir = dirFromRaw(dirRaw);
    if (rawDir !== "flat" && direction === "flat" && toNum(changeRaw) === null) {
      // API yon veriyor ama yuzde yoksa yonu koru
      direction = rawDir;
      changeText = rawDir === "up" ? "+0,01%" : rawDir === "down" ? "-0,01%" : "0,00%";
    }
    if (refNum !== null) prevValueById.set(def.id, refNum);

    if (def.mode === "single") {
      return {
        id: def.id,
        label: def.label,
        price: fmtEurUsd(priceRaw ?? sellRaw ?? buyRaw),
        changeText,
        direction,
      };
    }
    return {
      id: def.id,
      label: def.label,
      buy: fmt(buyRaw ?? priceRaw),
      sell: fmt(sellRaw ?? priceRaw),
      changeText,
      direction,
    };
  });

  return {
    items,
    updatedAt: String(payload?.updatedAt || payload?.updateTime || payload?.time || new Date().toISOString()),
    source: payload?.source ? String(payload.source) : undefined,
    stale: Boolean(payload?.stale),
  };
}

export async function fetchMarketTicker(signal?: AbortSignal): Promise<MarketTickerResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }
  try {
    const headers: Record<string, string> = { "Accept": "application/json" };
    if (API_KEY) {
      headers["Authorization"] = "Bearer " + API_KEY;
      headers["x-api-key"] = API_KEY;
    }
    const res = await fetch(FEED_URL, { cache: "no-store", headers, signal: controller.signal });
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }
    const json = await res.json();
    const mapped = mapTickerResponse(json);
    const hasAny = mapped.items.some((it) => (it.price && it.price !== "--") || (it.buy && it.buy !== "--"));
    if (!hasAny) throw new Error("EMPTY_DATA");
    writeLastGood(mapped);
    return mapped;
  } finally {
    clearTimeout(timeout);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}

export function getCachedMarketTicker(): MarketTickerResponse | null {
  return readLastGood();
}

export const MARKET_TICKER_DEFAULT_INTERVAL_MS = 30000;
