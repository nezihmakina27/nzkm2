import { NextResponse } from "next/server";
import { authorizeDevice, createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const tokenAttempts = new Map<string, { count: number; first: number; lockUntil: number }>();

function baseUrl(req: Request) {
  const env = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  if (env) return env;
  const h = req.headers;
  const proto = (h.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const host = (h.get("x-forwarded-host") || h.get("host") || "").split(",")[0].trim();
  if (host && !host.startsWith("0.0.0.0") && !host.startsWith("127.0.0.1")) return `${proto}://${host}`;
  return new URL(req.url).origin;
}

function extractRawKey(input: string): string {
  const trimmed = String(input || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes("key=")) {
    try {
      const u = new URL(trimmed.startsWith("http") ? trimmed : `https://x.local/${trimmed.replace(/^\?/, "?")}`);
      const q = (u.searchParams.get("key") || "").trim();
      if (q) return q;
    } catch {
      const m = trimmed.match(/[?&]key=([^&\s]+)/i);
      if (m?.[1]) return decodeURIComponent(m[1]).trim();
    }
  }
  return trimmed;
}

async function parsePayload(req: Request): Promise<{ key: string; directLogin: boolean }> {
  const url = new URL(req.url);
  const q = String(url.searchParams.get("key") || "").trim();
  if (q) return { key: extractRawKey(q), directLogin: url.searchParams.get("direct") === "1" };
  try {
    const body = await req.json();
    const raw = String(body?.key || body?.token || body?.deviceKey || body?.device_key || "").trim();
    return { key: extractRawKey(raw), directLogin: Boolean(body?.directLogin) };
  } catch {
    return { key: "", directLogin: false };
  }
}

export async function GET(req: Request) {
  const { key, directLogin } = await parsePayload(req);
  const ok = await authorizeDevice(key);
  if (!ok) return NextResponse.json({ error: "Geçersiz cihaz anahtarı." }, { status: 403 });
  if (directLogin) {
    const admin = await prisma.admin.findFirst({ orderBy: { createdAt: "asc" } });
    if (admin) {
      await createSession({ id: admin.id, email: admin.email, name: admin.name, tv: admin.tokenVersion ?? 0 });
      const target = new URL("/webnezihadmin", baseUrl(req)).toString();
      const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${target}"><title>Yönlendiriliyor...</title></head><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;background:#f1f5f9;color:#00264d;"><p style="font-weight:700;">Yönetim paneline giriş yapılıyor...</p><script>window.location.replace(${JSON.stringify(target)});</script></body></html>`;
      return new NextResponse(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }
  }
  return NextResponse.redirect(new URL("/webnezihadmin/giris?device=ok", baseUrl(req)));
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  const now = Date.now();
  const rec = tokenAttempts.get(ip);
  if (rec && rec.lockUntil > now) {
    return NextResponse.json({ error: "Çok fazla hatalı deneme. 1 dakika bekleyin." }, { status: 429 });
  }

  const { key, directLogin } = await parsePayload(req);
  if (!key) return NextResponse.json({ error: "Token / cihaz anahtarı gerekli." }, { status: 400 });

  const ok = await authorizeDevice(key);
  if (!ok) {
    const entry = !rec || now - rec.first > 10 * 60 * 1000 ? { count: 1, first: now, lockUntil: 0 } : { count: rec.count + 1, first: rec.first, lockUntil: 0 };
    if (entry.count >= 5) entry.lockUntil = now + 60 * 1000;
    tokenAttempts.set(ip, entry);
    return NextResponse.json({ error: "Geçersiz token veya cihaz anahtarı." }, { status: 403 });
  }
  tokenAttempts.delete(ip);

  if (directLogin) {
    const admin = await prisma.admin.findFirst({ orderBy: { createdAt: "asc" } });
    if (!admin) return NextResponse.json({ error: "Yönetici hesabı bulunamadı." }, { status: 404 });
    await createSession({ id: admin.id, email: admin.email, name: admin.name, tv: admin.tokenVersion ?? 0 });
    return NextResponse.json({ ok: true, direct: true, message: "Yönetici girişi başarılı." });
  }

  return NextResponse.json({ ok: true, message: "Cihaz yetkilendirildi." });
}
