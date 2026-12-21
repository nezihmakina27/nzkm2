import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const items = await prisma.ad.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const b = await req.json();
  const title = String(b.title || "").trim();
  if (!title) return NextResponse.json({ error: "Başlık gerekli." }, { status: 400 });
  const item = await prisma.ad.create({
    data: { title, text: b.text ? String(b.text).trim() : null, link: b.link ? String(b.link).trim() : null, placement: b.placement === "orta" ? "orta" : "ust", active: b.active !== false },
  });
  return NextResponse.json(item);
}
