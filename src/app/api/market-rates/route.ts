import { NextResponse } from "next/server";
import { io } from "socket.io-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const SOCKET_URL = "https://socket.haremaltin.com";
const HAREM_HISTORY_URL = "https://www.haremaltin.com/ajax/gecmis_kurlar";
const WANTED = ["ALTIN", "AYAR22", "USDTRY", "EURTRY"] as const;

type Rate = { code: string; alis: string; satis: string; time: string; alisDir: string; satisDir: string };
type RateMap = Record<string, Rate>;

let cache: { at: number; rates: RateMap; source: string } | null = null;
let inflight: Promise<{ rates: RateMap; source: string }> | null = null;

function todayDDMMYYYY() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function normalizeRow(code: string, row: any): Rate | null {
  if (!row) return null;
  const alis = String(row.alis ?? "").trim();
  const satis = String(row.satis ?? "").trim();
  if (!alis || !satis) return null;
  return {
    code,
    alis,
    satis,
    time: String(row.tarih ?? row.kayit_tarihi ?? ""),
    alisDir: "",
    satisDir: "",
  };
}

function hasAllRates(rates: RateMap) {
  return WANTED.every((c) => !!rates[c]);
}

async function fetchFromSocket(): Promise<RateMap> {
  return await new Promise<RateMap>((resolve, reject) => {
    let settled = false;
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      timeout: 8000,
      reconnection: false,
      forceNew: true,
    });

    const finish = (err?: Error, rates?: RateMap) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { socket.removeAllListeners(); socket.close(); } catch {}
      if (err || !rates) reject(err || new Error("Harem socket verisi alınamadı"));
      else resolve(rates);
    };

    const timer = setTimeout(() => finish(new Error("Harem socket zaman aşımı")), 6000);

    socket.on("connect_error", (e: any) => {
      finish(new Error("Harem socket bağlantı hatası: " + (e?.message || "bilinmiyor")));
    });

    socket.on("price_changed", (payload: any) => {
      const data = payload?.data ?? {};
      const rates: RateMap = {};
      for (const code of WANTED) {
        const r = normalizeRow(code, data?.[code]);
        if (r) rates[code] = r;
      }
      if (hasAllRates(rates)) finish(undefined, rates);
    });
  });
}

async function fetchTip(tip: string, tarih: string): Promise<any[]> {
  const url = new URL(HAREM_HISTORY_URL);
  url.searchParams.set("tip", tip);
  url.searchParams.set("tarih", tarih);
  url.searchParams.set("interval", "gun");
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "application/json, text/plain, */*",
      "X-Requested-With": "XMLHttpRequest",
      "Referer": "https://www.haremaltin.com/gecmis-kurlar",
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Harem HTTP ${res.status}`);
  const json = await res.json();
  if (json?.error) throw new Error("Harem API hata");
  return Array.isArray(json?.data) ? json.data : [];
}

function pick(rows: any[], code: string): Rate | null {
  const row = rows.find((r) => String(r?.kod ?? "") === code);
  return normalizeRow(code, row);
}

async function fetchFromHistory(): Promise<RateMap> {
  const tarih = todayDDMMYYYY();
  const [fxRows, goldRows] = await Promise.all([fetchTip("altin", tarih), fetchTip("1", tarih)]);
  const rows = [...fxRows, ...goldRows];
  const rates: RateMap = {};
  for (const code of WANTED) {
    const r = pick(rows, code);
    if (r) rates[code] = r;
  }
  if (!hasAllRates(rates)) {
    throw new Error("Harem kur verisi eksik");
  }
  return rates;
}

async function fetchLiveRates(): Promise<{ rates: RateMap; source: string }> {
  try {
    const rates = await fetchFromSocket();
    return { rates, source: "harem-socket" };
  } catch {
    const rates = await fetchFromHistory();
    return { rates, source: "harem-history" };
  }
}

async function getRates(force = false): Promise<{ rates: RateMap; source: string }> {
  if (!force && cache && Date.now() - cache.at < 900) return { rates: cache.rates, source: cache.source };
  if (!force && inflight) return inflight;
  inflight = fetchLiveRates()
    .then((result) => {
      cache = { at: Date.now(), rates: result.rates, source: result.source };
      return result;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export async function GET(req: Request) {
  const force = new URL(req.url).searchParams.get("fresh") === "1";
  try {
    const { rates, source } = await getRates(force);
    return NextResponse.json(
      {
        ok: true,
        source,
        updatedAt: new Date().toISOString(),
        rates: {
          usd: rates["USDTRY"] ?? null,
          eur: rates["EURTRY"] ?? null,
          ayar22: rates["AYAR22"] ?? null,
          gram24: rates["ALTIN"] ?? null,
        },
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    if (cache && hasAllRates(cache.rates)) {
      return NextResponse.json(
        {
          ok: true,
          source: cache.source,
          updatedAt: new Date().toISOString(),
          rates: {
            usd: cache.rates["USDTRY"] ?? null,
            eur: cache.rates["EURTRY"] ?? null,
            ayar22: cache.rates["AYAR22"] ?? null,
            gram24: cache.rates["ALTIN"] ?? null,
          },
          stale: true,
        },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Bilinmeyen hata" },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
