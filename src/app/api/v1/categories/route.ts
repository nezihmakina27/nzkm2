import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "kategori";
  let slug = root;
  let i = 2;
  while (await prisma.category.findFirst({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } })) {
    slug = `${root}-${i++}`;
  }
  return slug;
}

export async function GET(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const items = await prisma.category.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ ok: true, count: items.length, items }, { headers: { "Cache-Control": "no-store" } });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Kategoriler alınamadı." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const b = await req.json();
    const name = String(b?.name || "").trim();
    if (!name) return NextResponse.json({ ok: false, error: "Kategori / makina adı gerekli." }, { status: 400 });

    let parentId: string | null = b?.parentId ? String(b.parentId).trim() : null;
    if (!parentId && b?.parentSlug) {
      const parent = await prisma.category.findUnique({ where: { slug: String(b.parentSlug) }, select: { id: true } });
      if (parent) parentId = parent.id;
    }

    const slug = await uniqueSlug(b?.slug || name);
    const item = await prisma.category.create({
      data: {
        name,
        slug,
        description: b?.description ? String(b.description).trim() : null,
        icon: b?.icon ? String(b.icon) : null,
        image: b?.image ? String(b.image).trim() : null,
        order: Number(b?.order) || 0,
        parentId,
      },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Kategori oluşturulamadı." }, { status: 500 });
  }
}
