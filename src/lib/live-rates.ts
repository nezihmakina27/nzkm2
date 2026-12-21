let cache: { at: number; usdTry: number; eurTry: number } | null = null;

export async function getLiveRates(): Promise<{ usdTry: number; eurTry: number } | null> {
  if (cache && Date.now() - cache.at < 60000) return cache;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { rates?: Record<string, number> };
      const rates = data?.rates || {};
      const usdTry = Number(rates.TRY);
      const eurPerUsd = Number(rates.EUR);
      if (usdTry && eurPerUsd) {
        cache = { at: Date.now(), usdTry, eurTry: usdTry / eurPerUsd };
        return cache;
      }
    }
  } catch {}
  return cache;
}
