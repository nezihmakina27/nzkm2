import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, isDeviceAuthorized, verifyPassword } from "@/lib/auth";

const attempts = new Map<string, { count: number; first: number; lockUntil: number }>();

export async function POST(req: Request) {
  try {
    const deviceOk = await isDeviceAuthorized();
    if (!deviceOk) return NextResponse.json({ error: "Bu cihaz yetkili değil." }, { status: 403 });

    const { email, password } = await req.json().catch(() => ({}));
    if (!email || !password) return NextResponse.json({ error: "E-posta ve şifre gerekli." }, { status: 400 });
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
    const key = `${ip}|${String(email).toLowerCase().trim()}`;
    const now = Date.now();
    const rec = attempts.get(key);
    if (rec && rec.lockUntil > now) return NextResponse.json({ error: "Çok fazla hatalı deneme. Bir dakika bekleyin." }, { status: 429 });

    const fail = () => {
      const cur = attempts.get(key);
      const entry = !cur || now - cur.first > 10 * 60 * 1000 ? { count: 1, first: now, lockUntil: 0 } : { count: cur.count + 1, first: cur.first, lockUntil: 0 };
      if (entry.count >= 5) entry.lockUntil = now + 60 * 1000;
      attempts.set(key, entry);
      return NextResponse.json({ error: "Giriş bilgileri hatalı." }, { status: 401 });
    };

    const admin = await prisma.admin.findUnique({ where: { email: String(email).toLowerCase().trim() } });
    if (!admin) return fail();
    const ok = await verifyPassword(String(password), admin.passwordHash);
    if (!ok) return fail();
    attempts.delete(key);
    const token = await createSession({ id: admin.id, email: admin.email, name: admin.name, tv: admin.tokenVersion ?? 0 });
    return NextResponse.json({ ok: true, token });
  } catch {
    return NextResponse.json({ error: "Giriş yapılamadı." }, { status: 500 });
  }
}
