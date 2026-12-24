import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const HAREM_HISTORY_URL = "https://www.haremaltin.com/ajax/gecmis_kurlar";
const WANTED = [
  { code: "USDTRY", label: "USD/TRY" },
  { code: "EURTRY", label: "EUR/TRY" },
  { code: "AYAR22", label: "22 Ayar Altın (1 Gr)" },
  { code: "ALTIN", label: "24 Ayar Altın (1 Gr)" },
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

function todayDDMMYYYY() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function toNum(v: unknown): number | null {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

async function fetchRates(): Promise<Normalized[]> {
  const url = `${HAREM_HISTORY_URL}?tarih=${encodeURIComponent(todayDDMMYYYY())}&dil_kodu=tr&fiyat_tipi=0`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "accept": "application/json, text/plain, */*",
      "user-agent": "Mozilla/5.0",
      "x-requested-with": "XMLHttpRequest",
      "referer": "https://www.haremaltin.com/",
    },
  });
  if (!res.ok) throw new Error(`Harem HTTP ${res.status}`);
  const j = await res.json();
  const rows = Array.isArray(j?.data) ? j.data : [];
  const byCode = new Map<string, any>();
  for (const row of rows) {
    const code = String(row?.SIRA ?? row?.kod ?? "");
    if (code) byCode.set(code, row);
  }
  const updatedAt = new Date().toISOString();
  return WANTED.map((w) => {
    const row = byCode.get(w.code);
    const buy = toNum(row?.alis);
    const sell = toNum(row?.satis);
    return {
      code: w.code,
      label: w.label,
      buy,
      sell,
      changePct: null,
      direction: "flat" as const,
      updatedAt: String(row?.tarih || row?.kayit_tarihi || updatedAt),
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
