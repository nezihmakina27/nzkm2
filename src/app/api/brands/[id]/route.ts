import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const b = await req.json();
  const item = await prisma.brand.update({
    where: { id: params.id },
    data: {
      name: String(b.name || "").trim(),
      logo: b.logo ? String(b.logo).trim() : null,
      icon: b.icon ? String(b.icon).trim() : "",
      order: Number(b.order) || 0,
      phone: b.phone ? String(b.phone).trim() : null,
      email: b.email ? String(b.email).trim() : null,
      address: b.address ? String(b.address).trim() : null,
      website: b.website ? String(b.website).trim() : null,
      notes: b.notes ? String(b.notes).trim() : null,
    },
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  await prisma.brand.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
