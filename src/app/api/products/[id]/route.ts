import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

type Ctx = { params: Promise<{ id: string }> };

/** Admin: tam ürün kaydı (maliyet dahil; herkese açık GET DTO'sundan ayrı, yalnızca yönetici). */
export async function GET(_req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const product = await prisma.product.findUnique({ where: { id: params.id }, include: { category: true } });
  if (!product) return NextResponse.json({ error: "Ürün bulunamadı." }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    const images = Array.isArray(b.images) ? b.images.filter(Boolean) : [];

    const existing = await prisma.product.findUnique({ where: { id: params.id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Ürün bulunamadı. Sayfayı yenileyin." }, { status: 404 });

    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        name,
        slug: slugify(b.slug || name) || slugify(name),
        sku: String(b.sku || "").trim(),
        description: String(b.description || "").trim(),
        price: Number(b.price) || 0,
        discountPercent: Math.max(0, Math.min(90, parseInt(b.discountPercent || 0, 10))),
        costPrice: Number(b.costPrice) || 0,
        stock: Math.max(0, parseInt(b.stock || 0, 10)),
        lowStockLimit: Math.max(0, parseInt(b.lowStockLimit || 5, 10)),
        brand: b.brand ? String(b.brand).trim() : null,
        featured: !!b.featured,
        active: b.active !== false,
        imageUrl: images[0] || b.imageUrl || null,
        originalUrl: b.originalUrl || null,
        images: images.length > 1 ? JSON.stringify(images.slice(1)) : null,
        badgesJson: b.badgesJson ? String(b.badgesJson) : "[]",
        categoryId: String(b.categoryId),
        currency: ["USD","EUR","TL"].includes(String(b.currency||"").toUpperCase()) ? String(b.currency).toUpperCase() : "USD",
        priceOriginal: Number(b.priceOriginal) || 0,
        costOriginal: Number(b.costOriginal) || 0,
        taxRate: Number(b.taxRate) || 0,
        stockType: b.stockType ? String(b.stockType) : "Adet",
        catalogOrder: parseInt(b.catalogOrder || 0, 10) || 0,
        barcodes: Array.isArray(b.barcodes) ? JSON.stringify(b.barcodes.filter(Boolean).map(String)) : b.barcodes ? String(b.barcodes) : "[]",
      },
    });
    return NextResponse.json(product);
  } catch (e: any) {
    if (e?.code === "P2025") return NextResponse.json({ error: "Ürün bulunamadı. Sayfayı yenileyin." }, { status: 404 });
    return NextResponse.json({ error: e.message || "Güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const linkedOrders = await prisma.orderItem.count({ where: { productId: params.id } });
    if (linkedOrders > 0) {
      return NextResponse.json({ error: "Bu ürün geçmiş siparişlerde yer aldığı için silinemez; bunun yerine ürünü pasife alabilirsiniz." }, { status: 409 });
    }
    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const msg = String(e?.message || "");
    if (msg.includes("Foreign key constraint")) {
      return NextResponse.json({ error: "Bu ürün başka kayıtlara bağlı olduğu için silinemedi." }, { status: 409 });
    }
    return NextResponse.json({ error: e.message || "Silinemedi." }, { status: 500 });
  }
}
