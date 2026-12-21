import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Mobil admin ürün listesi: maliyet dahil tam alanlar (yalnızca yönetici). */
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
  const items = await prisma.product.findMany({
    select: {
      id: true, name: true, sku: true, price: true, discountPercent: true, costPrice: true,
      stock: true, lowStockLimit: true, brand: true, featured: true, active: true,
      imageUrl: true, taxRate: true, stockType: true, catalogOrder: true, barcodes: true,
      categoryId: true, category: { select: { id: true, name: true, slug: true } },
    },
    orderBy: [{ catalogOrder: "asc" }, { featured: "desc" }, { createdAt: "desc" }],
    take: 500,
  });
  return NextResponse.json(items);
}
