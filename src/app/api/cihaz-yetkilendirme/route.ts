import { NextResponse } from "next/server";
import { authorizeDevice } from "@/lib/auth";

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
  return NextResponse.json({ ok: true, message: "Cihaz yetkilendirildi." });
}

export async function POST(req: Request) {
  const key = await getKey(req);
  if (!key) return NextResponse.json({ error: "Cihaz anahtarı gerekli." }, { status: 400 });
  const ok = await authorizeDevice(key);
  if (!ok) return NextResponse.json({ error: "Geçersiz cihaz anahtarı." }, { status: 403 });
  return NextResponse.json({ ok: true, message: "Cihaz yetkilendirildi." });
}
