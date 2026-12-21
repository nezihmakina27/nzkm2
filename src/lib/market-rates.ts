import "server-only";

export type MarketRates = {
  usd: { alis: number; satis: number };
  eur: { alis: number; satis: number };
  ayar22: { alis: number; satis: number };
  gram24: { alis: number; satis: number };
  source: string;
};

function toNum(v: unknown): number {
  if (typeof v === "number") return v;
  let s = String(v ?? "").trim();
  if (!s) return 0;
  // Turkish format: 1.234,56  | English/API format: 1234.56
  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  if (hasComma && hasDot) {
    // decide by last separator
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", "."); // 1.234,56 -> 1234.56
    } else {
      s = s.replace(/,/g, ""); // 1,234.56 -> 1234.56
    }
  } else if (hasComma) {
    s = s.replace(/\./g, "").replace(",", "."); // 1234,56 -> 1234.56
  } else if (hasDot) {
    // could be thousands (1.234) or decimal (1234.56). If exactly 3 digits after last dot and only one dot and digits before > 0, treat as thousands; else decimal.
    const parts = s.split(".");
    if (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3) {
      // ambiguous like 1.234 (could mean thousand) - but prices won't be formatted this way from these APIs; treat as decimal? safer: if looks like currency thousand, remove dot
      // For our APIs: truncgil uses comma decimals, genelpara uses dot decimals. So dot-only means decimal.
      s = s;
    } else {
      s = s; // decimal
    }
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

async function fetchJson(url: string) {
  const res = await fetch(url, { cache: "no-store", headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error("rate fetch failed " + res.status);
  return res.json();
}

export async function getMarketRates(): Promise<MarketRates | null> {
  try {
    const [doviz, altin] = await Promise.allSettled([
      fetchJson("https://finans.truncgil.com/today.json"),
      fetchJson("https://api.genelpara.com/json/?list=altin&sembol=all"),
    ]);

    const dovizData = doviz.status === "fulfilled" ? doviz.value : null;
    const altinData = altin.status === "fulfilled" ? altin.value : null;

    const usd = { alis: toNum(dovizData?.USD?.["Alış"] ?? dovizData?.USD?.alis), satis: toNum(dovizData?.USD?.["Satış"] ?? dovizData?.USD?.satis) };
    const eur = { alis: toNum(dovizData?.EUR?.["Alış"] ?? dovizData?.EUR?.alis), satis: toNum(dovizData?.EUR?.["Satış"] ?? dovizData?.EUR?.satis) };

    // Primary gold source: genelpara (GA/22). Fallback: truncgil (gram-altin / 22-ayar-bilezik).
    const a22 = altinData?.data?.["22"] || {};
    const ga = altinData?.data?.["GA"] || {};
    const ayar22 = {
      alis: toNum(a22.alis) || toNum(dovizData?.["22-ayar-bilezik"]?.["Alış"]),
      satis: toNum(a22.satis) || toNum(dovizData?.["22-ayar-bilezik"]?.["Satış"]),
    };
    const gram24 = {
      alis: toNum(ga.alis) || toNum(dovizData?.["gram-altin"]?.["Alış"]) || toNum(dovizData?.["gram-has-altin"]?.["Alış"]),
      satis: toNum(ga.satis) || toNum(dovizData?.["gram-altin"]?.["Satış"]) || toNum(dovizData?.["gram-has-altin"]?.["Satış"]),
    };

    if (!usd.satis || !eur.satis || !ayar22.satis || !gram24.satis) return null;
    return { usd, eur, ayar22, gram24, source: "Harem / Piyasa verisi" };
  } catch {
    return null;
  }
}
