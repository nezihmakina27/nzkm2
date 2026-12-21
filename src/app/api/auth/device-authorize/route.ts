import { NextResponse } from "next/server";
import { authorizeDevice } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const key = String(searchParams.get("key") || "");
  const ok = await authorizeDevice(key);
  if (!ok) return NextResponse.json({ error: "Geçersiz cihaz anahtarı." }, { status: 403 });
  const url = new URL("/webnezihadmin/giris?device=ok", req.url);
  return NextResponse.redirect(url);
}
