import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const PRIVATE_KEYS = new Set(["adminDeviceKey", "externalApiKey"]);

export async function GET(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const [categories, products, allSettings] = await Promise.all([
      prisma.category.findMany({ orderBy: { order: "asc" } }),
      prisma.product.findMany({
        include: { category: { select: { id: true, name: true, slug: true } } },
        orderBy: [{ catalogOrder: "asc" }, { createdAt: "desc" }],
      }),
      getSettings(),
    ]);

    const settings: Record<string, string> = {};
    for (const [k, v] of Object.entries(allSettings)) {
      if (!PRIVATE_KEYS.has(k)) settings[k] = v;
    }

    const stockSummary = {
      totalProducts: products.length,
      totalUnits: products.reduce((s, p) => s + p.stock, 0),
      lowStockCount: products.filter((p) => p.stock > 0 && p.stock <= p.lowStockLimit).length,
      outOfStockCount: products.filter((p) => p.stock <= 0).length,
      totalStockValueTl: Number(products.reduce((s, p) => s + p.stock * p.price, 0).toFixed(2)),
    };

    return NextResponse.json(
      {
        ok: true,
        exportedAt: new Date().toISOString(),
        counts: {
          categories: categories.length,
          products: products.length,
          settings: Object.keys(settings).length,
        },
        stockSummary,
        categories,
        products,
        settings,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Veriler alınamadı." }, { status: 500 });
  }
}
