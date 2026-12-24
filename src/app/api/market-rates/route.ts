import { NextResponse } from "next/server";
import { io } from "socket.io-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const SOCKET_URL = "https://socket.haremaltin.com";
const HAREM_HISTORY_URL = "https://www.haremaltin.com/ajax/gecmis_kurlar";

// Hafif sıralama önceliği (varsa öne alınır), kalanlar canlı feed sırasıyla gelir.
const PREFERRED = ["USDTRY", "EURTRY", "GBPTRY", "EURUSD", "ALTIN", "AYAR22", "AYAR14", "KULCEALTIN", "GUMUSTRY", "ONS", "USDPURE"] as const;
const CORE_WANTED = ["ALTIN", "AYAR22", "USDTRY", "EURTRY"] as const;

type Rate = { code: string; alis: string; satis: string; time: string; dir: { alis_dir?: string; satis_dir?: string } | string; alisDir?: string; satisDir?: string };
type RateMap = Record<string, Rate & { alisDir: string; satisDir: string }>;

let cache: { at: number; rates: RateMap; order: string[]; source: string } | null = null;
let inflight: Promise<{ rates: RateMap; order: string[]; source: string }> | null = null;
let lastGood: { at: number; rates: RateMap; order: string[]; source: string } | null = null;

function todayDDMMYYYY() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function normalizeRow(code: string, row: any): (Rate & { alisDir: string; satisDir: string }) | null {
  if (!row) return null;
  const alis = String(row.alis ?? "").trim();
  const satis = String(row.satis ?? "").trim();
  if (!alis || !satis) return null;
  const aNum = Number(alis.replace(/,/g, "."));
  const sNum = Number(satis.replace(/,/g, "."));
  if (!Number.isFinite(aNum) || !Number.isFinite(sNum) || aNum <= 0 || sNum <= 0) return null;
  const dirObj = row.dir && typeof row.dir === "object" ? row.dir : {};
  return {
    code,
    alis,
    satis,
    time: String(row.tarih ?? row.kayit_tarihi ?? ""),
    dir: row.dir ?? "",
    alisDir: String((dirObj as any).alis_dir ?? row.alis_dir ?? row.alisDir ?? ""),
    satisDir: String((dirObj as any).satis_dir ?? row.satis_dir ?? row.satisDir ?? ""),
  };
}

function hasCoreRates(rates: RateMap) {
  return CORE_WANTED.every((c) => !!rates[c]);
}

function orderCodes(codes: string[]) {
  const set = new Set(codes);
  const out: string[] = [];
  for (const p of PREFERRED) { if (set.has(p)) { out.push(p); set.delete(p); } }
  // kalanlar feed'deki sırasıyla
  for (const c of codes) { if (set.has(c)) { out.push(c); set.delete(c); } }
  return out;
}

async function fetchFromSocket(): Promise<{ rates: RateMap; order: string[] }> {
  return await new Promise((resolve, reject) => {
    let settled = false;
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      timeout: 8000,
      reconnection: false,
      forceNew: true,
    });

    const finish = (err?: Error, rates?: RateMap, order?: string[]) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { socket.removeAllListeners(); socket.close(); } catch {}
      if (err || !rates) reject(err || new Error("Harem socket verisi alınamadı"));
      else resolve({ rates, order: order || Object.keys(rates) });
    };

    const timer = setTimeout(() => finish(new Error("Harem socket zaman aşımı")), 7000);

    socket.on("connect_error", (e: any) => {
      finish(new Error("Harem socket bağlantı hatası: " + (e?.message || "bilinmiyor")));
    });

    socket.on("price_changed", (payload: any) => {
      const data = payload?.data ?? {};
      const rates: RateMap = {};
      const keys = Object.keys(data);
      for (const code of keys) {
        const r = normalizeRow(code, data?.[code]);
        if (r) rates[code] = r;
      }
      // en az çekirdekler varsa kabul et (tüm feed için)
      if (hasCoreRates(rates) && Object.keys(rates).length >= 4) {
        finish(undefined, rates, orderCodes(keys.filter((k) => !!rates[k])));
      }
    });
  });
}

async function fetchTip(tip: string, tarih: string): Promise<any[]> {
  const url = new URL(HAREM_HISTORY_URL);
  url.searchParams.set("tip", tip);
  url.searchParams.set("tarih", tarih);
  url.searchParams.set("interval", "gun");

  let lastErr: any = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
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
      if (res.status === 403 || res.status === 429 || res.status >= 500) {
        lastErr = new Error(`Harem HTTP ${res.status}`);
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
        continue;
      }
      if (!res.ok) throw new Error(`Harem HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error("Harem API hata");
      return Array.isArray(json?.data) ? json.data : [];
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
  }
  throw lastErr || new Error("Harem history alınamadı");
}

async function fetchFromHistory(): Promise<{ rates: RateMap; order: string[] }> {
  const tarih = todayDDMMYYYY();
  const [fxRows, goldRows] = await Promise.all([fetchTip("altin", tarih), fetchTip("1", tarih)]);
  const rows = [...fxRows, ...goldRows];
  const rates: RateMap = {};
  const keys: string[] = [];
  for (const row of rows) {
    const code = String(row?.kod ?? "").trim();
    if (!code) continue;
    const r = normalizeRow(code, row);
    if (r) { rates[code] = r; keys.push(code); }
  }
  if (!hasCoreRates(rates)) {
    throw new Error("Harem kur verisi eksik");
  }
  return { rates, order: orderCodes(keys) };
}

async function fetchLiveRates(): Promise<{ rates: RateMap; order: string[]; source: string }> {
  try {
    const r = await fetchFromSocket();
    return { ...r, source: "harem-socket" };
  } catch {
    const r = await fetchFromHistory();
    return { ...r, source: "harem-history" };
  }
}

async function getRates(force = false): Promise<{ rates: RateMap; order: string[]; source: string }> {
  if (!force && cache && Date.now() - cache.at < 400) return { rates: cache.rates, order: cache.order, source: cache.source };
  if (!force && inflight) return inflight;
  inflight = fetchLiveRates()
    .then((result) => {
      cache = { at: Date.now(), rates: result.rates, order: result.order, source: result.source };
      lastGood = cache;
      return result;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

function serialize(rates: RateMap, order: string[], source: string, stale = false) {
  const items = order.map((code) => rates[code]).filter(Boolean).map((r) => ({
    code: r.code,
    alis: r.alis,
    satis: r.satis,
    time: r.time || "",
    dir: { alis_dir: r.alisDir || "", satis_dir: r.satisDir || "" },
  }));
  return {
    ok: true,
    source,
    updatedAt: new Date().toISOString(),
    // geri uyumluluk
    rates: {
      usd: rates["USDTRY"] ?? null,
      eur: rates["EURTRY"] ?? null,
      gbp: rates["GBPTRY"] ?? null,
      chf: rates["CHFTRY"] ?? null,
      ayar22: rates["AYAR22"] ?? null,
      gram24: rates["ALTIN"] ?? null,
    },
    // tüm feed (dinamik)
    items,
    stale,
  };
}

export async function GET(req: Request) {
  const force = new URL(req.url).searchParams.get("fresh") === "1";
  try {
    const { rates, order, source } = await getRates(force);
    return NextResponse.json(serialize(rates, order, source, false), { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (err) {
    if (lastGood && hasCoreRates(lastGood.rates)) {
      return NextResponse.json(serialize(lastGood.rates, lastGood.order, lastGood.source, true), { headers: { "Cache-Control": "no-store, max-age=0" } });
    }
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Bilinmeyen hata" },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
