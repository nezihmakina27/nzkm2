export type NmTickerDirection = "up" | "down" | "flat";

export type NmTickerItem = {
  symbol: string;
  value: string;
  buy: string;
  sell: string;
  change: string;
  direction: NmTickerDirection;
};

export type NmTickerResponse = {
  items: NmTickerItem[];
  updatedAt: string;
  stale?: boolean;
};

const FEED_URL = (process.env.NEXT_PUBLIC_MARKET_FEED_URL || process.env.MARKET_FEED_URL || "/api/market-rates").trim();
const FALLBACK_FEED_URL = "/api/harem-altin";
const TIMEOUT_MS = 15000;
const STORAGE_KEY = "nezih_broadcast_ticker_last_good_v1";

const ORDER: Array<{ symbol: string; codes: string[]; mode: "fx" | "single" }> = [
  { symbol: "\u00c7EYREK ALTIN", codes: ["CEYREK_YENI", "CEYREK", "CEYREKALTIN"], mode: "single" },
  { symbol: "ONS ALTIN", codes: ["ONS", "XAUUSD", "ONSALTIN"], mode: "single" },
  { symbol: "USD/TRY", codes: ["USDTRY", "USD"], mode: "single" },
  { symbol: "EUR/TRY", codes: ["EURTRY", "EUR"], mode: "single" },
  { symbol: "22 AYAR ALTIN", codes: ["AYAR22", "22AYAR"], mode: "single" },
  { symbol: "24 AYAR ALTIN", codes: ["ALTIN", "KULCEALTIN", "HASALTIN", "AYAR24"], mode: "single" },
  { symbol: "EUR/USD", codes: ["EURUSD"], mode: "single" },
  { symbol: "GBP/TRY", codes: ["GBPTRY", "GBP"], mode: "single" },
  { symbol: "CHF/TRY", codes: ["CHFTRY", "CHF"], mode: "single" },
];

function toNum(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!s) return null;
  let n = Number(s.replace(/\s/g, ""));
  if (!Number.isFinite(n)) n = Number(s.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function fmt(v: unknown, maxFrac = 2, minFrac = 2): string {
  const n = toNum(v);
  if (n === null) return "--";
  return n.toLocaleString("tr-TR", { maximumFractionDigits: maxFrac, minimumFractionDigits: minFrac });
}

function fmtSmart(v: unknown): string {
  const n = toNum(v);
  if (n === null) return "--";
  if (Math.abs(n) >= 1000) return fmt(n, 2, 2);
  if (Math.abs(n) >= 10) return fmt(n, 4, 2);
  return fmt(n, 4, 4);
}

function dirOf(v: unknown): NmTickerDirection {
  const s = String(v ?? "").toLowerCase();
  if (s === "up" || s === "1" || s.includes("yuk") || s.includes("art")) return "up";
  if (s === "down" || s === "-1" || s.includes("dus") || s.includes("azal")) return "down";
  return "flat";
}

function pickRawMap(payload: any): Map<string, any> {
  const map = new Map<string, any>();
  const push = (k: string, v: any) => { if (k && v && typeof v === "object") map.set(String(k).toUpperCase(), v); };
  if (Array.isArray(payload?.items)) for (const it of payload.items) { const k = it?.code ?? it?.kod ?? it?.symbol ?? it?.id; if (k) push(k, it); }
  if (payload?.rates && typeof payload.rates === "object" && !Array.isArray(payload.rates)) for (const [k, v] of Object.entries(payload.rates)) push(k, v);
  if (Array.isArray(payload?.data)) for (const it of payload.data) { const k = it?.code ?? it?.kod ?? it?.symbol ?? it?.id; if (k) push(k, it); }
  else if (payload?.data && typeof payload.data === "object") for (const [k, v] of Object.entries(payload.data)) push(k, v);
  if (Array.isArray(payload)) for (const it of payload) { const k = it?.code ?? it?.kod ?? it?.symbol ?? it?.id; if (k) push(k, it); }
  return map;
}

function findRaw(map: Map<string, any>, codes: string[]) {
  for (const c of codes) { const v = map.get(c.toUpperCase()); if (v) return v; }
  return null;
}

function getField(raw: any, names: string[]): unknown {
  if (!raw) return undefined;
  for (const n of names) {
    if (raw[n] !== undefined && raw[n] !== null && raw[n] !== "") return raw[n];
    const lower = n.toLowerCase();
    for (const k of Object.keys(raw)) if (k.toLowerCase() === lower && raw[k] !== undefined && raw[k] !== null && raw[k] !== "") return raw[k];
  }
  return undefined;
}

let lastGood: NmTickerResponse | null = null;
const prev = new Map<string, number>();

function readLastGood(): NmTickerResponse | null {
  if (lastGood) return lastGood;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && Array.isArray(p.items)) { lastGood = p; return p; }
  } catch {}
  return null;
}

function writeLastGood(v: NmTickerResponse) {
  lastGood = v;
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); } catch {}
}

export function mapMarketTicker(payload: any): NmTickerResponse {
  const map = pickRawMap(payload);
  const items: NmTickerItem[] = ORDER.map((def) => {
    const raw = findRaw(map, def.codes);
    const sell = getField(raw, ["satis", "sell", "selling", "ask", "satis_fiyati"]);
    const buy = getField(raw, ["alis", "buy", "buying", "bid", "alis_fiyati"]);
    const rawChange = getField(raw, ["changePct", "change", "yuzde", "percent", "degisim"]);
    const rawDir = getField(raw, ["direction", "dir", "yon", "trend"]) ?? (raw?.dir as any)?.satis_dir ?? (raw?.dir as any)?.alis_dir;
    const ref = toNum(sell ?? buy);
    const p = prev.get(def.symbol) ?? null;
    let direction = dirOf(rawDir);
    let changeText = "0,00%";
    const cNum = toNum(rawChange);
    if (cNum !== null) {
      direction = cNum > 0 ? "up" : cNum < 0 ? "down" : "flat";
      changeText = (cNum > 0 ? "+" : "") + fmt(cNum, 2, 2) + "%";
    } else if (p !== null && ref !== null && p !== 0) {
      const pct = ((ref - p) / p) * 100;
      direction = pct > 0.0001 ? "up" : pct < -0.0001 ? "down" : "flat";
      changeText = (pct > 0 ? "+" : "") + fmt(pct, 2, 2) + "%";
    } else if (direction !== "flat") {
      changeText = direction === "up" ? "+0,01%" : "-0,01%";
    }
    if (ref !== null) prev.set(def.symbol, ref);
    const buyText = fmtSmart(buy ?? sell);
    const sellText = fmtSmart(sell ?? buy);
    return { symbol: def.symbol, value: sellText, buy: buyText, sell: sellText, change: changeText, direction };
  });
  return { items, updatedAt: String(payload?.updatedAt || new Date().toISOString()), stale: Boolean(payload?.stale) };
}

export async function fetchMarketTicker(signal?: AbortSignal): Promise<NmTickerResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }
  const tryFetch = async (url: string) => {
    const res = await fetch(url, { cache: "no-store", headers: { Accept: "application/json" }, signal: controller.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    const mapped = mapMarketTicker(json);
    const hasAny = mapped.items.some((x) => x.value !== "--");
    if (!hasAny) throw new Error("EMPTY_DATA");
    return mapped;
  };
  try {
    let mapped: NmTickerResponse;
    try {
      mapped = await tryFetch(FEED_URL);
    } catch (primaryErr: any) {
      if (primaryErr?.name === "AbortError" || FEED_URL === FALLBACK_FEED_URL) throw primaryErr;
      mapped = await tryFetch(FALLBACK_FEED_URL);
    }
    writeLastGood(mapped);
    return mapped;
  } catch (e: any) {
    if (e?.name === "AbortError") throw e;
    const cached = readLastGood();
    if (cached) return { ...cached, stale: true };
    throw e;
  } finally {
    clearTimeout(timeout);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}
