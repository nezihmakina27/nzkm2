import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
  const [pendingOrders, openTickets] = await Promise.all([
    prisma.order.count({ where: { status: "beklemede" } }).catch(() => 0),
    prisma.supportTicket.count({ where: { status: { in: ["acik", "open"] } } }).catch(() => 0),
  ]);
  return NextResponse.json({ pendingOrders, openTickets });
}
