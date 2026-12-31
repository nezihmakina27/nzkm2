import { NextResponse } from "next/server";
import tls from "node:tls";
import crypto from "node:crypto";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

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

function sendWsText(sock: tls.TLSSocket, text: string) {
  const payload = Buffer.from(text, "utf8");
  const mask = crypto.randomBytes(4);
  const len = payload.length;
  let header: Buffer;
  if (len <= 125) {
    header = Buffer.from([0x81, 0x80 | len]);
  } else if (len <= 65535) {
    header = Buffer.alloc(4);
    header[0] = 0x81; header[1] = 0x80 | 126; header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81; header[1] = 0x80 | 127; header.writeBigUInt64BE(BigInt(len), 2);
  }
  const masked = Buffer.alloc(len);
  for (let i = 0; i < len; i++) masked[i] = payload[i] ^ mask[i % 4];
  sock.write(Buffer.concat([header, mask, masked]));
}

async function fetchFromSocket(): Promise<{ rates: RateMap; order: string[] }> {
  return await new Promise((resolve, reject) => {
    let settled = false;
    const merged: RateMap = {};
    const seenOrder: string[] = [];
    let upgraded = false;
    let rawBuf = Buffer.alloc(0);
    let fragBuf = Buffer.alloc(0);

    const sock = tls.connect({ host: "socket.haremaltin.com", port: 443, servername: "socket.haremaltin.com" });

    const finish = (err?: Error, rates?: RateMap, order?: string[]) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { sock.destroy(); } catch {}
      if (err || !rates) reject(err || new Error("Harem socket verisi alinamadi"));
      else resolve({ rates, order: order || Object.keys(rates) });
    };

    const timer = setTimeout(() => {
      if (Object.keys(merged).length >= 2) finish(undefined, merged, orderCodes(seenOrder));
      else finish(new Error("Harem raw WS zaman asimi"));
    }, 6500);

    sock.on("secureConnect", () => {
      const key = crypto.randomBytes(16).toString("base64");
      sock.write(
        "GET /socket.io/?EIO=4&transport=websocket HTTP/1.1\r\n" +
        "Host: socket.haremaltin.com\r\n" +
        "Upgrade: websocket\r\n" +
        "Connection: Upgrade\r\n" +
        `Sec-WebSocket-Key: ${key}\r\n` +
        "Sec-WebSocket-Version: 13\r\n\r\n"
      );
    });

    sock.on("error", (e) => finish(new Error("Harem WS hata: " + (e?.message || "bilinmiyor"))));

    sock.on("data", (chunk: Buffer) => {
      if (settled) return;
      rawBuf = Buffer.concat([rawBuf, chunk]);

      if (!upgraded) {
        const idx = rawBuf.indexOf("\r\n\r\n");
        if (idx === -1) return;
        const head = rawBuf.subarray(0, idx).toString("utf8");
        if (!head.includes("101")) {
          const firstLine = head.split("\r\n")[0] || "Handshake reddedildi";
          finish(new Error("Harem WS reddedildi: " + firstLine));
          return;
        }
        upgraded = true;
        rawBuf = rawBuf.subarray(idx + 4);
      }

      while (rawBuf.length >= 2) {
        const b0 = rawBuf[0], b1 = rawBuf[1];
        const fin = (b0 & 0x80) !== 0;
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let len = b1 & 0x7f;
        let off = 2;
        if (len === 126) {
          if (rawBuf.length < 4) return;
          len = rawBuf.readUInt16BE(2);
          off = 4;
        } else if (len === 127) {
          if (rawBuf.length < 10) return;
          len = Number(rawBuf.readBigUInt64BE(2));
          off = 10;
        }
        if (masked) off += 4;
        if (rawBuf.length < off + len) return;

        const payload = Buffer.from(rawBuf.subarray(off, off + len));
        if (masked) {
          const mk = rawBuf.subarray(off - 4, off);
          for (let i = 0; i < payload.length; i++) payload[i] ^= mk[i % 4];
        }
        rawBuf = rawBuf.subarray(off + len);

        if (opcode === 8) { finish(new Error("Harem WS kapandi")); return; }
        if (opcode === 9) { sock.write(Buffer.from([0x8a, 0x80, 0, 0, 0, 0])); continue; }
        if (opcode === 1 || opcode === 0) {
          fragBuf = Buffer.concat([fragBuf, payload]);
          if (fin) {
            const msg = fragBuf.toString("utf8");
            fragBuf = Buffer.alloc(0);
            if (msg.startsWith("0")) {
              sendWsText(sock, "40");
            } else if (msg === "2") {
              sendWsText(sock, "3");
            } else if (msg.startsWith("42")) {
              try {
                const arr = JSON.parse(msg.slice(2));
                if (Array.isArray(arr) && arr[0] === "price_changed") {
                  const data = arr[1]?.data ?? arr[1] ?? {};
                  for (const code of Object.keys(data)) {
                    const r = normalizeRow(code, data[code]);
                    if (r) {
                      merged[code] = r;
                      if (!seenOrder.includes(code)) seenOrder.push(code);
                    }
                  }
                  if (hasCoreRates(merged) && Object.keys(merged).length >= 4) {
                    finish(undefined, merged, orderCodes(seenOrder));
                    return;
                  }
                }
              } catch {}
            }
          }
        }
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
