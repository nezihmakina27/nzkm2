import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";

export const dynamic = "force-dynamic";

function stockStatusOf(stock: number, lowLimit: number): "out" | "low" | "ok" {
  if (stock <= 0) return "out";
  if (stock <= lowLimit) return "low";
  return "ok";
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
    const lowStock = (searchParams.get("lowStock") || "").toLowerCase() === "true";
    const outOfStock = (searchParams.get("outOfStock") || "").toLowerCase() === "true";

    const where: any = {};
    if (sku) where.sku = sku;
    if (brand) where.brand = { contains: brand };
    if (category) where.category = { OR: [{ slug: category }, { id: category }] };
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { sku: { contains: q } },
        { brand: { contains: q } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
    });

    const mapped = products.map((p) => {
      let barcodes: string[] = [];
      try {
        const parsed = JSON.parse(p.barcodes || "[]");
        if (Array.isArray(parsed)) barcodes = parsed.map(String);
      } catch {}
      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        brand: p.brand || "",
        category: p.category?.name || "",
        categorySlug: p.category?.slug || "",
        stock: p.stock,
        lowStockLimit: p.lowStockLimit,
        stockStatus: stockStatusOf(p.stock, p.lowStockLimit),
        stockType: p.stockType,
        price: p.price,
        costPrice: p.costPrice,
        currency: p.currency,
        priceOriginal: p.priceOriginal,
        costOriginal: p.costOriginal,
        active: p.active,
        barcodes,
        updatedAt: p.updatedAt,
      };
    });

    const items = mapped.filter((x) => {
      if (outOfStock && x.stock > 0) return false;
      if (lowStock && x.stock > x.lowStockLimit) return false;
      return true;
    });

    const summary = {
      totalProducts: items.length,
      totalUnits: items.reduce((s, x) => s + x.stock, 0),
      lowStockCount: items.filter((x) => x.stockStatus === "low").length,
      outOfStockCount: items.filter((x) => x.stockStatus === "out").length,
      totalStockValueTl: Number(items.reduce((s, x) => s + x.stock * x.price, 0).toFixed(2)),
      totalCostValueTl: Number(items.reduce((s, x) => s + x.stock * x.costPrice, 0).toFixed(2)),
    };

    return NextResponse.json(
      { ok: true, summary, items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Stok bilgisi alınamadı." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const body = await req.json();
    const list: any[] = Array.isArray(body?.items) ? body.items : [body];
    if (list.length === 0) {
      return NextResponse.json({ ok: false, error: "Güncellenecek stok verisi gönderilmedi." }, { status: 400 });
    }

    const updated: Array<{ id: string; sku: string; stock: number; lowStockLimit: number }> = [];
    const notFound: string[] = [];

    for (const row of list) {
      const id = typeof row?.id === "string" ? row.id.trim() : "";
      const sku = typeof row?.sku === "string" ? row.sku.trim() : "";
      if (!id && !sku) continue;

      const existing = await prisma.product.findFirst({
        where: id ? { id } : { sku },
        select: { id: true, sku: true, stock: true, lowStockLimit: true },
      });
      if (!existing) {
        notFound.push(id || sku);
        continue;
      }

      const patch: Record<string, any> = {};
      if (row.delta !== undefined && Number.isFinite(Number(row.delta))) {
        patch.stock = Math.max(0, existing.stock + Math.round(Number(row.delta)));
      } else if (row.stock !== undefined && Number.isFinite(Number(row.stock))) {
        patch.stock = Math.max(0, Math.round(Number(row.stock)));
      }
      if (row.lowStockLimit !== undefined && Number.isFinite(Number(row.lowStockLimit))) {
        patch.lowStockLimit = Math.max(0, Math.round(Number(row.lowStockLimit)));
      }
      if (row.price !== undefined && Number.isFinite(Number(row.price))) patch.price = Number(row.price);
      if (row.costPrice !== undefined && Number.isFinite(Number(row.costPrice))) patch.costPrice = Number(row.costPrice);
      if (row.priceOriginal !== undefined && Number.isFinite(Number(row.priceOriginal))) patch.priceOriginal = Number(row.priceOriginal);
      if (row.costOriginal !== undefined && Number.isFinite(Number(row.costOriginal))) patch.costOriginal = Number(row.costOriginal);

      if (Object.keys(patch).length === 0) continue;

      const res = await prisma.product.update({
        where: { id: existing.id },
        data: patch,
        select: { id: true, sku: true, stock: true, lowStockLimit: true },
      });
      updated.push(res);
    }

    return NextResponse.json({ ok: true, updatedCount: updated.length, updated, notFound });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Stok güncellenemedi." }, { status: 500 });
  }
}
