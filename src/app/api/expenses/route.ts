import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const items = await prisma.expense.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const b = await req.json();
  const item = await prisma.expense.create({
    data: {
      title: String(b.title || "").trim(),
      amount: Number(b.amount) || 0,
      category: String(b.category || "genel").trim(),
      type: b.type === "gelir" ? "gelir" : "gider",
      note: b.note ? String(b.note).trim() : null,
      date: b.date ? new Date(b.date) : new Date(),
    },
  });
  return NextResponse.json(item);
}
