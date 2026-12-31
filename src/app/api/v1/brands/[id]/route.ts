import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  try {
    const b = await req.json();
    const name = String(b?.name || "").trim();
    if (!name) return NextResponse.json({ ok: false, error: "Marka adı boş olamaz." }, { status: 400 });
    const item = await prisma.brand.update({ where: { id }, data: { name } });
    return NextResponse.json({ ok: true, item });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Marka güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  try {
    await prisma.brand.delete({ where: { id } });
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Marka silinemedi." }, { status: 500 });
  }
}
