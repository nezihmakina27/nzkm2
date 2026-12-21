import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
  const b = await req.json().catch(() => ({} as any));
  const name = String(b.name || "").trim();
  const phone = String(b.phone || "").trim();
  if (!name || !phone) return NextResponse.json({ error: "Ad ve telefon zorunlu" }, { status: 400 });
  try {
    const customer = await prisma.customer.upsert({
      where: { phone },
      update: {
        name,
        email: String(b.email || "").trim() || null,
        company: String(b.company || "").trim() || null,
        address: String(b.address || "").trim() || null,
        city: String(b.city || "").trim() || null,
        district: String(b.district || "").trim() || null,
        iban: String(b.iban || "").trim() || null,
        cariBalance: Number(b.cariBalance || 0) || 0,
        notes: String(b.notes || "").trim() || null,
      },
      create: {
        name,
        phone,
        email: String(b.email || "").trim() || null,
        company: String(b.company || "").trim() || null,
        address: String(b.address || "").trim() || null,
        city: String(b.city || "").trim() || null,
        district: String(b.district || "").trim() || null,
        iban: String(b.iban || "").trim() || null,
        cariBalance: Number(b.cariBalance || 0) || 0,
        notes: String(b.notes || "").trim() || null,
      },
    });
    return NextResponse.json({ ok: true, customer });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Kaydedilemedi" }, { status: 500 });
  }
}
