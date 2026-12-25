import { NextResponse } from "next/server";
import { authorizeDevice } from "@/lib/auth";

function baseUrl(req: Request) {
  const env = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  if (env) return env;
  const h = req.headers;
  const proto = (h.get("x-forwarded-proto") || "https").split(",")[0].trim();
  const host = (h.get("x-forwarded-host") || h.get("host") || "").split(",")[0].trim();
  if (host && !host.startsWith("0.0.0.0") && !host.startsWith("127.0.0.1")) return `${proto}://${host}`;
  return new URL(req.url).origin;
}

async function getKey(req: Request) {
  const url = new URL(req.url);
  const q = String(url.searchParams.get("key") || "").trim();
  if (q) return q;
  try {
    const body = await req.json();
    return String(body?.key || body?.deviceKey || body?.device_key || "").trim();
  } catch {
    return "";
  }
}

export async function GET(req: Request) {
  const key = await getKey(req);
  const ok = await authorizeDevice(key);
  if (!ok) return NextResponse.json({ error: "Geçersiz cihaz anahtarı." }, { status: 403 });
  return NextResponse.redirect(new URL("/webnezihadmin/giris?device=ok", baseUrl(req)));
}

export async function POST(req: Request) {
  const key = await getKey(req);
  if (!key) return NextResponse.json({ error: "Cihaz anahtarı gerekli." }, { status: 400 });
  const ok = await authorizeDevice(key);
  if (!ok) return NextResponse.json({ error: "Geçersiz cihaz anahtarı." }, { status: 403 });
  return NextResponse.json({ ok: true, message: "Cihaz yetkilendirildi." });
}
