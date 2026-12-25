import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (admin) {
    const items = await prisma.brand.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] });
    return NextResponse.json(items);
  }
  const items = await prisma.brand.findMany({
    select: { id: true, name: true, logo: true, icon: true, order: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const b = await req.json();
  const name = String(b.name || "").trim();
  if (!name) return NextResponse.json({ error: "Marka adı gerekli." }, { status: 400 });
  try {
    const item = await prisma.brand.create({
      data: {
        name,
        logo: b.logo ? String(b.logo).trim() : null,
        icon: b.icon ? String(b.icon).trim() : "",
        order: Number(b.order) || 0,
        phone: b.phone ? String(b.phone).trim() : null,
        email: b.email ? String(b.email).trim() : null,
        address: b.address ? String(b.address).trim() : null,
        website: b.website ? String(b.website).trim() : null,
        notes: b.notes ? String(b.notes).trim() : null,
      },
    });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: "Bu marka zaten var." }, { status: 400 });
  }
}
