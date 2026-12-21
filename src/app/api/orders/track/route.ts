import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimited, clientIp } from "@/lib/rate-limit";
import { phonesMatch } from "@/lib/phone";

export async function POST(req: Request) {
  try {
    const { orderNo, phone } = await req.json();
    if (!orderNo || !phone) return NextResponse.json({ error: "Sipariş numarası ve telefon gerekli." }, { status: 400 });
    if (rateLimited(`track|${clientIp(req)}|${String(orderNo).trim().toUpperCase()}`, 5, 60 * 1000)) {
      return NextResponse.json({ error: "Çok fazla deneme. Bir dakika sonra tekrar deneyin." }, { status: 429 });
    }

    const order = await prisma.order.findFirst({
      where: { orderNo: { equals: String(orderNo).trim().toUpperCase() } },
      include: { items: true, logs: { orderBy: { createdAt: "asc" } } },
    });
    if (!order) return NextResponse.json({ error: "Bu numaraya ait sipariş bulunamadı." }, { status: 404 });

    if (!phonesMatch(phone, order.phone)) {
      return NextResponse.json({ error: "Telefon numarası siparişle eşleşmiyor." }, { status: 403 });
    }

    return NextResponse.json({
      ok: true,
      orderNo: order.orderNo,
      status: order.status,
      createdAt: order.createdAt,
      dueAt: order.dueAt,
      total: order.total,
      items: order.items.map((i) => ({ name: i.name, sku: i.sku, quantity: i.quantity })),
      logs: order.logs.map((l) => ({ status: l.status, note: l.note, createdAt: l.createdAt })),
    });
  } catch {
    return NextResponse.json({ error: "Sorgu yapılamadı." }, { status: 500 });
  }
}
