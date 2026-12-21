import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  const items = await prisma.product.findMany({
    where: { active: true },
    select: { id: true, name: true, slug: true, sku: true, price: true, discountPercent: true, stock: true, brand: true, featured: true, imageUrl: true, images: true, badgesJson: true, categoryId: true, category: { select: { id: true, name: true, slug: true } } },
    orderBy: [{ catalogOrder: "asc" }, { featured: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    if (!name) return NextResponse.json({ error: "Ürün adı gerekli." }, { status: 400 });
    const sku = String(b.sku || "").trim();
    if (!sku) return NextResponse.json({ error: "SKU gerekli." }, { status: 400 });
    const slug = slugify(b.slug || name) || slugify(name);
    const images = Array.isArray(b.images) ? b.images.filter(Boolean) : [];
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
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
    return NextResponse.json({ error: e.message || "Ürün oluşturulamadı." }, { status: 500 });
  }
}
