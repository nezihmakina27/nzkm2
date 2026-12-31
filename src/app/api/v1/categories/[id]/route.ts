import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ ok: false, error: "Kategori bulunamadı." }, { status: 404 });

  try {
    const b = await req.json();
    const patch: Record<string, any> = {};
    if (b.name !== undefined) {
      const name = String(b.name).trim();
      if (!name) return NextResponse.json({ ok: false, error: "Ad boş olamaz." }, { status: 400 });
      patch.name = name;
      if (b.slug === undefined) {
        const root = slugify(name) || "kategori";
        let slug = root;
        let i = 2;
        while (await prisma.category.findFirst({ where: { slug, NOT: { id } }, select: { id: true } })) {
          slug = `${root}-${i++}`;
        }
        patch.slug = slug;
      }
    }
    if (b.order !== undefined && Number.isFinite(Number(b.order))) patch.order = Number(b.order);
    if (b.parentId !== undefined) patch.parentId = b.parentId ? String(b.parentId) : null;

    const item = await prisma.category.update({
      where: { id },
      data: patch,
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ ok: true, item });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Kategori güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  try {
    const prodCount = await prisma.product.count({ where: { categoryId: id } });
    if (prodCount > 0) {
      return NextResponse.json({ ok: false, error: `Bu kategoride ${prodCount} ürün var. Önce ürünleri taşıyın veya silin.` }, { status: 400 });
    }
    const childCount = await prisma.category.count({ where: { parentId: id } });
    if (childCount > 0) {
      return NextResponse.json({ ok: false, error: "Bu kategorinin alt kategorileri var. Önce alt kategorileri silin." }, { status: 400 });
    }
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Kategori silinemedi." }, { status: 500 });
  }
}
