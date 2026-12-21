import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const b = await req.json();
  const item = await prisma.ad.update({
    where: { id: params.id },
    data: { title: String(b.title || "").trim(), text: b.text ? String(b.text).trim() : null, link: b.link ? String(b.link).trim() : null, placement: b.placement === "orta" ? "orta" : "ust", active: !!b.active },
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  await prisma.ad.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
