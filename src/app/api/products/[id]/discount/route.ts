import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const b = await req.json();
  const discountPercent = Math.max(0, Math.min(90, parseInt(b.discountPercent || 0, 10)));
  const product = await prisma.product.update({ where: { id: params.id }, data: { discountPercent } });
  return NextResponse.json({ ok: true, id: product.id, discountPercent: product.discountPercent });
}
