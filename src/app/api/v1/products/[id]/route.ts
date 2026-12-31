import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";

export const dynamic = "force-dynamic";

async function findProduct(idOrSku: string) {
  const key = decodeURIComponent(idOrSku).trim();
  if (!key) return null;
  return prisma.product.findFirst({
    where: { OR: [{ id: key }, { sku: key }, { slug: key }] },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  const item = await findProduct(id);
  if (!item) return NextResponse.json({ ok: false, error: "Ürün bulunamadı." }, { status: 404 });
  return NextResponse.json({ ok: true, item }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  const existing = await findProduct(id);
  if (!existing) return NextResponse.json({ ok: false, error: "Ürün bulunamadı." }, { status: 404 });

  try {
    const b = await req.json();
    const patch: Record<string, any> = {};
    if (b.name !== undefined) patch.name = String(b.name).trim();
    if (b.description !== undefined) patch.description = String(b.description);
    if (b.price !== undefined && Number.isFinite(Number(b.price))) patch.price = Number(b.price);
    if (b.discountPercent !== undefined && Number.isFinite(Number(b.discountPercent))) patch.discountPercent = Math.max(0, Math.min(90, Math.round(Number(b.discountPercent))));
    if (b.costPrice !== undefined && Number.isFinite(Number(b.costPrice))) patch.costPrice = Number(b.costPrice);
    if (b.currency !== undefined && ["USD", "EUR", "TL"].includes(String(b.currency).toUpperCase())) patch.currency = String(b.currency).toUpperCase();
    if (b.priceOriginal !== undefined && Number.isFinite(Number(b.priceOriginal))) patch.priceOriginal = Number(b.priceOriginal);
    if (b.costOriginal !== undefined && Number.isFinite(Number(b.costOriginal))) patch.costOriginal = Number(b.costOriginal);
    if (b.stock !== undefined && Number.isFinite(Number(b.stock))) patch.stock = Math.max(0, Math.round(Number(b.stock)));
    if (b.lowStockLimit !== undefined && Number.isFinite(Number(b.lowStockLimit))) patch.lowStockLimit = Math.max(0, Math.round(Number(b.lowStockLimit)));
    if (b.brand !== undefined) patch.brand = b.brand ? String(b.brand).trim() : null;
    if (b.featured !== undefined) patch.featured = Boolean(b.featured);
    if (b.active !== undefined) patch.active = Boolean(b.active);
    if (b.imageUrl !== undefined) patch.imageUrl = b.imageUrl ? String(b.imageUrl) : null;
    if (b.originalUrl !== undefined) patch.originalUrl = b.originalUrl ? String(b.originalUrl) : null;
    if (Array.isArray(b.images)) patch.images = JSON.stringify(b.images.map(String));
    else if (typeof b.images === "string") patch.images = b.images;
    if (Array.isArray(b.badges)) patch.badgesJson = JSON.stringify(b.badges);
    else if (typeof b.badgesJson === "string") patch.badgesJson = b.badgesJson;
    if (Array.isArray(b.barcodes)) patch.barcodes = JSON.stringify(b.barcodes.map(String));
    if (b.stockType !== undefined) patch.stockType = String(b.stockType);
    if (b.taxRate !== undefined && Number.isFinite(Number(b.taxRate))) patch.taxRate = Number(b.taxRate);
    if (b.categoryId !== undefined) patch.categoryId = String(b.categoryId);

    const updated = await prisma.product.update({
      where: { id: existing.id },
      data: patch,
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    return NextResponse.json({ ok: true, item: updated });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Ürün güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  const existing = await findProduct(id);
  if (!existing) return NextResponse.json({ ok: false, error: "Ürün bulunamadı." }, { status: 404 });

  try {
    await prisma.product.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, deletedId: existing.id, sku: existing.sku });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Ürün silinemedi." }, { status: 500 });
  }
}
