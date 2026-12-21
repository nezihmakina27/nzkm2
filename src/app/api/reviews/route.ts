import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const b = await req.json().catch(() => ({} as any));
    const productId = String(b.productId || "").trim();
    const name = String(b.name || "").trim();
    const comment = String(b.comment || "").trim();
    const rating = Math.max(1, Math.min(5, Number(b.rating || 5)));
    if (!productId || !name || !comment) return NextResponse.json({ error: "Eksik alan" }, { status: 400 });
    await prisma.review.create({ data: { productId, name, comment, rating, approved: false } as any });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Hata" }, { status: 500 });
  }
}
