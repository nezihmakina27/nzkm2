import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { invalidateSettingsCache } from "@/lib/settings";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

function conv(o: any) {
  const out: any = { ...o };
  for (const k of Object.keys(out)) {
    if ((k.endsWith("At") || k === "date" || k === "dueAt" || k === "expiresAt") && typeof out[k] === "string") out[k] = new Date(out[k]);
  }
  return out;
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
  let data: any;
  try {
    const text = await req.text();
    if (text.length > 20 * 1024 * 1024) return NextResponse.json({ error: "Yedek dosyası çok büyük" }, { status: 413 });
    data = JSON.parse(text);
  } catch { return NextResponse.json({ error: "Geçersiz yedek dosyası" }, { status: 400 }); }
  if (!data || !Array.isArray(data.products) || !Array.isArray(data.settings)) {
    return NextResponse.json({ error: "Yedek dosyası tanınmadı" }, { status: 400 });
  }
  try {
    try {
      const snapshot = {
        exportedAt: new Date().toISOString(),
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
      const dir = path.join(process.cwd(), "backups");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, `pre-restore-${Date.now()}.json`), JSON.stringify(snapshot));
    } catch {}
    await prisma.$transaction(async (tx) => {
      await tx.orderItem.deleteMany();
      await tx.orderStatusLog.deleteMany();
      await tx.review.deleteMany();
      await tx.order.deleteMany();
      await tx.product.deleteMany();
      await tx.category.deleteMany();
      await tx.customer.deleteMany();
      await tx.coupon.deleteMany();
      await tx.expense.deleteMany();
      await tx.brand.deleteMany();
      await tx.ad.deleteMany();
      await tx.supportTicket.deleteMany();
      await tx.setting.deleteMany();

      const many = async (model: any, rows: any[]) => { if (rows?.length) await model.createMany({ data: rows.map(conv) }); };

      await many(tx.customer, data.customers || []);
      const cats: any[] = data.categories || [];
      const placed: any[] = [];
      const pool = [...cats];
      let guard = 0;
      while (pool.length && guard++ < 10000) {
        const i = pool.findIndex((c) => !c.parentId || placed.some((p) => p.id === c.parentId));
        if (i < 0) break;
        placed.push(pool.splice(i, 1)[0]);
      }
      await many(tx.category, [...placed, ...pool]);
      await many(tx.product, data.products || []);
      await many(tx.coupon, data.coupons || []);
      await many(tx.expense, data.expenses || []);
      await many(tx.brand, data.brands || []);
      await many(tx.ad, data.ads || []);
      await many(tx.supportTicket, data.supportTickets || []);
      await many(tx.order, data.orders || []);
      await many(tx.orderItem, data.orderItems || []);
      await many(tx.orderStatusLog, data.orderStatusLogs || []);
      await many(tx.review, data.reviews || []);
      await many(tx.setting, (data.settings || []).map((s: any) => ({ key: s.key, value: s.value, updatedAt: s.updatedAt })));
    });
    invalidateSettingsCache();
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: "Geri yükleme başarısız" }, { status: 500 });
  }
}
