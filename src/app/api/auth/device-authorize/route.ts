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

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const key = String(searchParams.get("key") || "");
  const ok = await authorizeDevice(key);
  if (!ok) return NextResponse.json({ error: "Geçersiz cihaz anahtarı." }, { status: 403 });
  return NextResponse.redirect(new URL("/webnezihadmin/giris?device=ok", baseUrl(req)));
}
