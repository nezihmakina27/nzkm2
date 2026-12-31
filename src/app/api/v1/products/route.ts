import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

function parseJsonAnyArray(raw: string | null | undefined): any[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export async function GET(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const sku = (searchParams.get("sku") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const brand = (searchParams.get("brand") || "").trim();
    const activeParam = (searchParams.get("active") || "all").toLowerCase();
    const featuredParam = (searchParams.get("featured") || "").toLowerCase();
    const lowStock = (searchParams.get("lowStock") || "").toLowerCase() === "true";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(500, Math.max(1, parseInt(searchParams.get("limit") || "100", 10) || 100));

    const where: any = {};
    if (activeParam === "true" || activeParam === "1") where.active = true;
    else if (activeParam === "false" || activeParam === "0") where.active = false;
    if (featuredParam === "true" || featuredParam === "1") where.featured = true;
    if (sku) where.sku = sku;
    if (brand) where.brand = { contains: brand };
    if (category) {
      where.category = { OR: [{ slug: category }, { id: category }] };
    }
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { sku: { contains: q } },
        { description: { contains: q } },
        { brand: { contains: q } },
      ];
    }

    const allMatches = await prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ catalogOrder: "asc" }, { createdAt: "desc" }],
    });

    const filtered = lowStock
      ? allMatches.filter((p) => p.stock <= p.lowStockLimit)
      : allMatches;

    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / limit));
    const slice = filtered.slice((page - 1) * limit, page * limit);

    const items = slice.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      description: p.description,
      price: p.price,
      discountPercent: p.discountPercent,
      costPrice: p.costPrice,
      currency: p.currency,
      priceOriginal: p.priceOriginal,
      costOriginal: p.costOriginal,
      stock: p.stock,
      lowStockLimit: p.lowStockLimit,
      stockType: p.stockType,
      brand: p.brand,
      featured: p.featured,
      active: p.active,
      imageUrl: p.imageUrl,
      originalUrl: p.originalUrl,
      images: parseJsonAnyArray(p.images).map(String),
      badges: parseJsonAnyArray(p.badgesJson),
      barcodes: parseJsonAnyArray(p.barcodes).map(String),
      taxRate: p.taxRate,
      catalogOrder: p.catalogOrder,
      categoryId: p.categoryId,
      category: p.category,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }));

    return NextResponse.json(
      { ok: true, total, page, limit, pages, items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Ürünler alınamadı." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const b = await req.json();
    const name = String(b?.name || "").trim();
    const sku = String(b?.sku || "").trim();
    if (!name) return NextResponse.json({ ok: false, error: "Ürün adı (name) gerekli." }, { status: 400 });
    if (!sku) return NextResponse.json({ ok: false, error: "Ürün kodu (sku) gerekli." }, { status: 400 });

    let categoryId = String(b?.categoryId || "").trim();
    if (!categoryId && b?.categorySlug) {
      const cat = await prisma.category.findUnique({ where: { slug: String(b.categorySlug) }, select: { id: true } });
      if (cat) categoryId = cat.id;
    }
    if (!categoryId) {
      const firstCat = await prisma.category.findFirst({ select: { id: true } });
      if (!firstCat) return NextResponse.json({ ok: false, error: "Kategori (categoryId) gerekli." }, { status: 400 });
      categoryId = firstCat.id;
    }

    const baseSlug = slugify(String(b?.slug || name)) || slugify(sku) || `urun-${Date.now()}`;
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug }, select: { id: true } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const imagesArr = Array.isArray(b?.images) ? b.images.filter(Boolean).map(String) : [];
    const created = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        description: String(b?.description || "").trim(),
        price: Number(b?.price) || 0,
        discountPercent: Math.max(0, Math.min(90, parseInt(String(b?.discountPercent ?? 0), 10) || 0)),
        costPrice: Number(b?.costPrice) || 0,
        currency: ["USD", "EUR", "TL"].includes(String(b?.currency || "").toUpperCase()) ? String(b.currency).toUpperCase() : "USD",
        priceOriginal: Number(b?.priceOriginal) || 0,
        costOriginal: Number(b?.costOriginal) || 0,
        stock: Math.max(0, Math.round(Number(b?.stock) || 0)),
        lowStockLimit: Math.max(0, Math.round(Number(b?.lowStockLimit ?? 5) || 5)),
        brand: b?.brand ? String(b.brand).trim() : null,
        featured: Boolean(b?.featured),
        active: b?.active !== false,
        imageUrl: b?.imageUrl ? String(b.imageUrl) : (imagesArr[0] || null),
        images: imagesArr.length ? JSON.stringify(imagesArr) : null,
        badgesJson: Array.isArray(b?.badges) ? JSON.stringify(b.badges) : "[]",
        barcodes: Array.isArray(b?.barcodes) ? JSON.stringify(b.barcodes.map(String)) : "[]",
        taxRate: Number(b?.taxRate) || 0,
        stockType: b?.stockType ? String(b.stockType) : "Adet",
        catalogOrder: parseInt(String(b?.catalogOrder ?? 0), 10) || 0,
        categoryId,
      },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Ürün oluşturulamadı." }, { status: 500 });
  }
}
