import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const TRUNCGIL_URL = "https://finans.truncgil.com/v4/today.json";
const WANTED = [
  { code: "USDTRY", srcKey: "USD", label: "USD/TRY" },
  { code: "EURTRY", srcKey: "EUR", label: "EUR/TRY" },
  { code: "AYAR22", srcKey: "YIA", label: "22 Ayar Altın (1 Gr)" },
  { code: "ALTIN", srcKey: "GRA", label: "24 Ayar Altın (1 Gr)" },
] as const;

type Normalized = {
  code: string;
  label: string;
  buy: number | null;
  sell: number | null;
  changePct: number | null;
  direction: "up" | "down" | "flat";
  updatedAt: string;
};

let cache: { at: number; data: Normalized[] } | null = null;
let inflight: Promise<Normalized[]> | null = null;

function toNum(v: unknown): number | null {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

async function fetchRates(): Promise<Normalized[]> {
  const res = await fetch(TRUNCGIL_URL, {
    cache: "no-store",
    headers: {
      "accept": "application/json, text/plain, */*",
      "user-agent": "Mozilla/5.0",
    },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`Piyasa HTTP ${res.status}`);
  const j = await res.json();
  const updatedAt = String(j?.Update_Date || new Date().toISOString());
  return WANTED.map((w) => {
    const row = j?.[w.srcKey];
    const buy = toNum(row?.Buying);
    const sell = toNum(row?.Selling);
    const changePct = toNum(row?.Change);
    const direction: "up" | "down" | "flat" = changePct !== null ? (changePct > 0 ? "up" : changePct < 0 ? "down" : "flat") : "flat";
    return {
      code: w.code,
      label: w.label,
      buy,
      sell,
      changePct,
      direction,
      updatedAt,
    };
  });
}

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.at < 15000) {
    return NextResponse.json({ ok: true, source: "cache", updatedAt: new Date(cache.at).toISOString(), items: cache.data });
  }
  try {
    if (!inflight) inflight = fetchRates().finally(() => { inflight = null; });
    const data = await inflight;
    const hasAny = data.some((x) => x.buy !== null || x.sell !== null);
    if (!hasAny) throw new Error("Boş veri");
    cache = { at: Date.now(), data };
    return NextResponse.json({ ok: true, source: "live", updatedAt: new Date(cache.at).toISOString(), items: data });
  } catch (e: any) {
    if (cache) {
      return NextResponse.json({ ok: true, source: "stale-cache", updatedAt: new Date(cache.at).toISOString(), items: cache.data, error: e?.message || "Hata" });
    }
    return NextResponse.json({
      ok: false,
      source: "fallback",
      updatedAt: new Date().toISOString(),
      items: WANTED.map((w) => ({ code: w.code, label: w.label, buy: null, sell: null, changePct: null, direction: "flat", updatedAt: new Date().toISOString() })),
      error: e?.message || "Bağlantı bekleniyor",
    }, { status: 200 });
  }
}
