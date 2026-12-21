import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "kategori";
  let slug = root;
  let i = 2;
  while (await prisma.category.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } })) {
    slug = `${root}-${i++}`;
  }
  return slug;
}

export async function GET() {
  const items = await prisma.category.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { products: true } } } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    if (!name) return NextResponse.json({ error: "Kategori adı gerekli." }, { status: 400 });
    const slug = await uniqueSlug(b.slug || name);
    const item = await prisma.category.create({
      data: { name, slug, description: b.description ? String(b.description).trim() : null, icon: b.icon ? String(b.icon) : null, image: b.image ? String(b.image).trim() : null, order: Number(b.order) || 0, parentId: b.parentId ? String(b.parentId) : null },
    });
    return NextResponse.json(item);
  } catch (e: any) {
    if (e?.code === "P2002") return NextResponse.json({ error: "Bu slug zaten kullanılıyor. Farklı bir ad/slug deneyin." }, { status: 400 });
    return NextResponse.json({ error: e.message || "Oluşturulamadı." }, { status: 500 });
  }
}
