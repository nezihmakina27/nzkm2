import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { orderNo } from "@/lib/utils";
import { getLiveRates } from "@/lib/live-rates";
import { rateLimited, clientIp } from "@/lib/rate-limit";
import { calcDiscount } from "@/lib/order-calc";

const DELIVERY_DAYS = 3;

export async function POST(req: Request) {
  try {
    if (rateLimited(`order|${clientIp(req)}`, 10, 60 * 1000)) {
      return NextResponse.json({ error: "Çok fazla deneme. Bir dakika sonra tekrar deneyin." }, { status: 429 });
    }
    const body = await req.json();
    const { customerName, phone, email, address, city, district, note, items, couponCode } = body;
    const cleanEmail = email ? String(email).trim() : "";
    if (!customerName || !phone || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Eksik bilgi." }, { status: 400 });
    }

    const productIds = items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const map = new Map(products.map((p) => [p.id, p]));

    let subtotal = 0;
    let costTotal = 0;
    const orderItems = items.map((i: any) => {
      const p = map.get(i.productId);
      if (!p) throw new Error("Ürün bulunamadı.");
      const qty = Math.max(1, Math.min(Number(i.quantity) || 1, 999));
      const unit = p.discountPercent > 0 ? p.price * (1 - p.discountPercent / 100) : p.price;
      subtotal += unit * qty;
      costTotal += p.costPrice * qty;
      return { productId: p.id, name: p.name, sku: p.sku, price: unit, costPrice: p.costPrice, quantity: qty };
    });

    let coupon: Awaited<ReturnType<typeof prisma.coupon.findUnique>> = null;
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({ where: { code: String(couponCode).trim().toUpperCase() } });
      if (!coupon || !coupon.active) return NextResponse.json({ error: "Kupon geçersiz." }, { status: 400 });
      if (coupon.expiresAt && coupon.expiresAt < new Date()) return NextResponse.json({ error: "Kupon süresi dolmuş." }, { status: 400 });
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return NextResponse.json({ error: "Kupon kullanım limiti doldu." }, { status: 400 });
    }

    const discountAmount = calcDiscount(subtotal, coupon);
    const total = Math.max(0, subtotal - discountAmount);

    const cleanPhone = String(phone).trim();
    const qtyByProduct = new Map<string, number>();
    for (const it of orderItems) qtyByProduct.set(it.productId, (qtyByProduct.get(it.productId) || 0) + it.quantity);
    for (const [pid, qty] of qtyByProduct) { const prod = map.get(pid); if (prod && prod.stock < qty) return NextResponse.json({ error: `Stok yetersiz: ${prod.name}` }, { status: 400 }); }

    const order = await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: { phone: cleanPhone },
      update: { name: String(customerName).trim(), email: cleanEmail || undefined, address: address ? String(address).trim() : undefined, city: city ? String(city).trim() : undefined, district: district ? String(district).trim() : undefined },
      create: { name: String(customerName).trim(), phone: cleanPhone, email: cleanEmail || null, address: address ? String(address).trim() : null, city: city ? String(city).trim() : null, district: district ? String(district).trim() : null },
    });

    const settings = await getSettings();
    const live = await getLiveRates().catch(() => null);
    const usdRate = live?.usdTry || Number(settings.usdRate) || 0;
    const eurRate = live?.eurTry || Number(settings.eurRate) || 0;
    const dueAt = new Date(Date.now() + DELIVERY_DAYS * 24 * 60 * 60 * 1000);

    const created = await tx.order.create({
      data: {
        orderNo: orderNo(),
        customerId: customer.id,
        customerName: String(customerName).trim(),
        phone: cleanPhone,
        address: address ? String(address).trim() : null,
        city: city ? String(city).trim() : null,
        district: district ? String(district).trim() : null,
        note: note ? String(note).trim() : null,
        subtotal,
        discountAmount,
        couponCode: coupon ? coupon.code : null,
        total,
        costTotal,
        dueAt,
        usdRate,
        eurRate,
        status: "beklemede",
        items: { create: orderItems },
        logs: { create: [{ status: "beklemede", note: "Sipariş oluşturuldu" }] },
      },
    });

    if (coupon) {
      const upd = await tx.coupon.updateMany({ where: { id: coupon.id, ...(coupon.usageLimit ? { usedCount: { lt: coupon.usageLimit } } : {}) }, data: { usedCount: { increment: 1 } } });
      if (upd.count === 0) throw new Error("Kupon kullanım limiti doldu.");
    }

    for (const [pid, qty] of qtyByProduct) {
      const upd = await tx.product.updateMany({ where: { id: pid, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
      if (upd.count === 0) throw new Error("Stok yetersiz.");
    }

    return created;
    });

    return NextResponse.json({ ok: true, orderNo: order.orderNo, id: order.id, total, discountAmount, dueAt: order.dueAt });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Sipariş oluşturulamadı." }, { status: 500 });
  }
}
