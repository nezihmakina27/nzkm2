import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

type Item = {
  symbol: string;
  name: string;
  buy: string;
  sell: string;
  price: string;
  changePct: number;
  direction: "up" | "down" | "flat";
};

let cache: { at: number; data: Item[] } | null = null;
let inflight: Promise<Item[]> | null = null;

async function getJson(url: string) {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "accept": "application/json", "user-agent": "Mozilla/5.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchMarkets(): Promise<Item[]> {
  // 1) get all assets (prices + change) - public
  const all = await getJson("https://www.binance.tr/v1/market/asset/all?limit=60&offset=0");
  const list = Array.isArray(all?.data?.list) ? all.data.list : [];
  // take top by volume (already roughly ordered) / filter valid
  const top = list.slice(0, 30);

  // 2) fetch best bid/ask for these symbols in parallel (public depth)
  const items = await Promise.all(top.map(async (a: any) => {
    const symbol = String(a?.assetCode || "") + "_TRY";
    let buy = "";
    let sell = "";
    try {
      const d = await getJson(`https://www.binance.tr/open/v1/market/depth?symbol=${encodeURIComponent(symbol)}&limit=5`);
      buy = String(d?.data?.bids?.[0]?.[0] || "");
      sell = String(d?.data?.asks?.[0]?.[0] || "");
    } catch {
      // fallback to price
    }
    const priceNum = Number(a?.price);
    const price = Number.isFinite(priceNum) ? String(a.price) : "";
    const changePct = Number(a?.percentChange24h || 0);
    const direction: "up" | "down" | "flat" = changePct > 0 ? "up" : changePct < 0 ? "down" : "flat";
    return {
      symbol,
      name: String(a?.assetCode || symbol),
      buy: buy || price,
      sell: sell || price,
      price,
      changePct,
      direction,
    } as Item;
  }));

  return items.filter((x) => x.name);
}

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.at < 5000) {
    return NextResponse.json({ ok: true, source: "cache", updatedAt: new Date(cache.at).toISOString(), items: cache.data });
  }
  try {
    if (!inflight) inflight = fetchMarkets().finally(() => { inflight = null; });
    const data = await inflight;
    cache = { at: Date.now(), data };
    return NextResponse.json({ ok: true, source: "live", updatedAt: new Date(cache.at).toISOString(), items: data });
  } catch (e: any) {
    if (cache) {
      return NextResponse.json({ ok: true, source: "stale-cache", updatedAt: new Date(cache.at).toISOString(), items: cache.data, error: e?.message || "Hata" });
    }
    return NextResponse.json({ ok: false, source: "fallback", updatedAt: new Date().toISOString(), items: [], error: e?.message || "Bağlantı bekleniyor" }, { status: 200 });
  }
}
