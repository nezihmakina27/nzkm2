import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
  const data = {
    exportedAt: new Date().toISOString(),
    note: "Yönetici hesapları hariç tüm veriler",
    settings: await prisma.setting.findMany(),
    categories: await prisma.category.findMany(),
    products: await prisma.product.findMany(),
    customers: await prisma.customer.findMany(),
    orders: await prisma.order.findMany(),
    orderItems: await prisma.orderItem.findMany(),
    orderStatusLogs: await prisma.orderStatusLog.findMany(),
    coupons: await prisma.coupon.findMany(),
    reviews: await prisma.review.findMany(),
    expenses: await prisma.expense.findMany(),
    brands: await prisma.brand.findMany(),
    ads: await prisma.ad.findMany(),
    supportTickets: await prisma.supportTicket.findMany(),
  };
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(data), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="nezih-backup-${stamp}.json"`,
    },
  });
}
