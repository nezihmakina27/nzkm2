import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

const SOURCES = [
  "https://www.trthaber.com/sondakika.rss",
  "https://www.haberturk.com/rss/manset.xml",
  "https://www.haberturk.com/rss",
];

let cache: { at: number; items: string[]; source: string } | null = null;
let inflight: Promise<{ items: string[]; source: string }> | null = null;

function decodeEntities(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/\s+/g, " ")
    .trim();
}

function parseTitles(xml: string): string[] {
  const out: string[] = [];
  const parts = xml.split(/<item[\s>]/i);
  for (let i = 1; i < parts.length; i++) {
    const block = parts[i];
    const m = block.match(/<title>([\s\S]*?)<\/title>/i);
    if (!m) continue;
    const t = decodeEntities(m[1] || "");
    if (t && t.length > 10 && !/^(son dakika|haberler|rss)$/i.test(t)) out.push(t);
  }
  if (out.length === 0) {
    const re2 = /<title>([\s\S]*?)<\/title>/gi;
    let m: RegExpExecArray | null;
    while ((m = re2.exec(xml))) {
      const t = decodeEntities(m[1] || "");
      if (t && t.length > 15) out.push(t);
    }
  }
  return Array.from(new Set(out)).slice(0, 40);
}

async function fetchSource(url: string): Promise<string[]> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "application/rss+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const xml = await res.text();
  const items = parseTitles(xml);
  if (items.length === 0) throw new Error("EMPTY");
  return items;
}

async function loadLive(): Promise<{ items: string[]; source: string }> {
  let lastErr: any = null;
  for (const url of SOURCES) {
    try {
      const items = await fetchSource(url);
      return { items, source: url };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("NEWS_FETCH_FAILED");
}

async function getNews(force = false) {
  if (!force && cache && Date.now() - cache.at < 60_000) return cache;
  if (!force && inflight) return inflight;
  inflight = loadLive()
    .then((r) => {
      cache = { at: Date.now(), items: r.items, source: r.source };
      return cache;
    })
    .finally(() => { inflight = null; });
  return inflight;
}

export async function GET() {
  try {
    const data = await getNews(false);
    return NextResponse.json({ ok: true, source: data.source, updatedAt: new Date().toISOString(), items: data.items }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (e) {
    if (cache?.items?.length) {
      return NextResponse.json({ ok: true, source: cache.source, updatedAt: new Date().toISOString(), items: cache.items, stale: true }, { headers: { "Cache-Control": "no-store, max-age=0" } });
    }
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Hata", items: [] }, { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } });
  }
}
