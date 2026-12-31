import { NextResponse } from "next/server";
import { io } from "socket.io-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const SOCKET_URL = "https://socket.haremaltin.com";
const TRUNCGIL_URL = "https://finans.truncgil.com/v4/today.json";
const GENELPARA_ALTIN_URL = "https://api.genelpara.com/json/?list=altin&sembol=all";

// Hafif sıralama önceliği (varsa öne alınır), kalanlar canlı feed sırasıyla gelir.
const PREFERRED = ["USDTRY", "EURTRY", "GBPTRY", "CHFTRY", "EURUSD", "ALTIN", "AYAR22", "CEYREK_YENI", "ONS", "AYAR14", "KULCEALTIN", "GUMUSTRY", "USDPURE"] as const;
const CORE_WANTED = ["ALTIN", "AYAR22", "USDTRY", "EURTRY"] as const;

type Rate = { code: string; alis: string; satis: string; time: string; dir: { alis_dir?: string; satis_dir?: string } | string; alisDir?: string; satisDir?: string; changePct?: number | null };
type RateMap = Record<string, Rate & { alisDir: string; satisDir: string }>;

let cache: { at: number; rates: RateMap; order: string[]; source: string } | null = null;
let inflight: Promise<{ rates: RateMap; order: string[]; source: string }> | null = null;
let lastGood: { at: number; rates: RateMap; order: string[]; source: string } | null = null;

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
    const merged: RateMap = {};
    const seenOrder: string[] = [];
    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      timeout: 6500,
      reconnection: false,
      forceNew: true,
    });

    const finish = (err?: Error, rates?: RateMap, order?: string[]) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { socket.removeAllListeners(); socket.close(); } catch {}
      if (err || !rates) reject(err || new Error("Harem socket verisi alinamadi"));
      else resolve({ rates, order: order || Object.keys(rates) });
    };

    const timer = setTimeout(() => {
      if (Object.keys(merged).length >= 2) {
        finish(undefined, merged, orderCodes(seenOrder));
      } else {
        finish(new Error("Harem socket zaman asimi"));
      }
    }, 7000);

    socket.on("connect_error", (e: any) => {
      finish(new Error("Harem socket baglanti hatasi: " + (e?.message || "bilinmiyor")));
    });

    socket.on("price_changed", (payload: any) => {
      const data = payload?.data ?? {};
      const keys = Object.keys(data);
      for (const code of keys) {
        const r = normalizeRow(code, data?.[code]);
        if (r) {
          merged[code] = r;
          if (!seenOrder.includes(code)) seenOrder.push(code);
        }
      }
      // Kısmi tick'leri birleştirip en az 4 çekirdek tamamlandığında hemen dön
      if (hasCoreRates(merged) && Object.keys(merged).length >= 4) {
        finish(undefined, merged, orderCodes(seenOrder));
      }
    });
  });
}

function dirFromChange(change: number | null): string {
  if (change === null || !Number.isFinite(change)) return "";
  if (change > 0) return "up";
  if (change < 0) return "down";
  return "";
}

function makeRate(code: string, buy: unknown, sell: unknown, time: string, changeRaw?: unknown): (Rate & { alisDir: string; satisDir: string }) | null {
  const bNum = Number(String(buy ?? "").replace(/,/g, "."));
  const sNum = Number(String(sell ?? "").replace(/,/g, "."));
  if (!Number.isFinite(bNum) || !Number.isFinite(sNum) || bNum <= 0 || sNum <= 0) return null;
  const chNum = changeRaw !== undefined && changeRaw !== null && changeRaw !== "" ? Number(String(changeRaw).replace(/%/g, "").replace(/,/g, ".")) : null;
  const changePct = chNum !== null && Number.isFinite(chNum) ? chNum : null;
  const d = dirFromChange(changePct);
  const decimals = sNum >= 100 ? 2 : 4;
  return {
    code,
    alis: bNum.toFixed(decimals),
    satis: sNum.toFixed(decimals),
    time,
    dir: { alis_dir: d, satis_dir: d },
    alisDir: d,
    satisDir: d,
    changePct,
  };
}

async function fetchJsonSafe(url: string): Promise<any> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "application/json, text/plain, */*",
    },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchFromPublicApis(): Promise<{ rates: RateMap; order: string[] }> {
  const [trRes, gpRes] = await Promise.allSettled([
    fetchJsonSafe(TRUNCGIL_URL),
    fetchJsonSafe(GENELPARA_ALTIN_URL),
  ]);

  const tr = trRes.status === "fulfilled" ? trRes.value : null;
  const gp = gpRes.status === "fulfilled" ? gpRes.value?.data : null;
  const stamp = String(tr?.Update_Date || new Date().toISOString());

  const rates: RateMap = {};
  const put = (code: string, buy: unknown, sell: unknown, changeRaw?: unknown) => {
    if (rates[code]) return;
    const r = makeRate(code, buy, sell, stamp, changeRaw);
    if (r) rates[code] = r;
  };

  if (tr && typeof tr === "object") {
    const trMap: Array<[string, string]> = [
      ["USD", "USDTRY"],
      ["EUR", "EURTRY"],
      ["GBP", "GBPTRY"],
      ["CHF", "CHFTRY"],
      ["GRA", "ALTIN"],
      ["HAS", "KULCEALTIN"],
      ["YIA", "AYAR22"],
      ["14AYARALTIN", "AYAR14"],
      ["CEYREKALTIN", "CEYREK_YENI"],
      ["YARIMALTIN", "YARIM_YENI"],
      ["TAMALTIN", "TEK_YENI"],
      ["ATAALTIN", "ATA_YENI"],
      ["GUMUS", "GUMUSTRY"],
      ["ONS", "ONS"],
    ];
    for (const [srcKey, code] of trMap) {
      const row = tr[srcKey];
      if (row) put(code, row.Buying ?? row["Alış"], row.Selling ?? row["Satış"], row.Change ?? row["Değişim"]);
    }
    const usdB = Number(tr?.USD?.Buying);
    const usdS = Number(tr?.USD?.Selling);
    const eurB = Number(tr?.EUR?.Buying);
    const eurS = Number(tr?.EUR?.Selling);
    if (usdB > 0 && usdS > 0 && eurB > 0 && eurS > 0) {
      put("EURUSD", eurB / usdB, eurS / usdS);
    }
  }

  if (gp && typeof gp === "object") {
    const gpMap: Array<[string, string]> = [
      ["GA", "ALTIN"],
      ["22", "AYAR22"],
      ["14", "AYAR14"],
      ["C", "CEYREK_YENI"],
      ["Y", "YARIM_YENI"],
      ["T", "TEK_YENI"],
      ["ATA", "ATA_YENI"],
      ["XAUUSD", "ONS"],
    ];
    for (const [srcKey, code] of gpMap) {
      const row = gp[srcKey];
      if (row) put(code, row.alis, row.satis, row.degisim);
    }
  }

  if (!hasCoreRates(rates)) {
    throw new Error("Piyasa kur verisi eksik");
  }
  return { rates, order: orderCodes(Object.keys(rates)) };
}

async function fetchLiveRates(): Promise<{ rates: RateMap; order: string[]; source: string }> {
  try {
    const r = await fetchFromSocket();
    return { ...r, source: "harem-socket" };
  } catch {
    const r = await fetchFromPublicApis();
    return { ...r, source: "public-fallback" };
  }
}

async function getRates(force = false): Promise<{ rates: RateMap; order: string[]; source: string }> {
  const ttl = cache?.source === "harem-socket" ? 5000 : 12000;
  if (!force && cache && Date.now() - cache.at < ttl) return { rates: cache.rates, order: cache.order, source: cache.source };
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
    ...(r.changePct !== undefined && r.changePct !== null ? { changePct: r.changePct } : {}),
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
