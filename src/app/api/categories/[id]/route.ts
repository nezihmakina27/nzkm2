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

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    if (!name) return NextResponse.json({ error: "Kategori adı gerekli." }, { status: 400 });
    const slug = await uniqueSlug(b.slug || name, params.id);
    const item = await prisma.category.update({
      where: { id: params.id },
      data: { name, slug, description: b.description ? String(b.description).trim() : null, icon: b.icon ? String(b.icon) : null, image: b.image ? String(b.image).trim() : null, order: Number(b.order) || 0, parentId: b.parentId ? String(b.parentId) : null },
    });
    return NextResponse.json(item);
  } catch (e: any) {
    if (e?.code === "P2002") return NextResponse.json({ error: "Bu slug zaten kullanılıyor. Farklı bir ad/slug deneyin." }, { status: 400 });
    return NextResponse.json({ error: e.message || "Güncellenemedi." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const existing = await prisma.category.findUnique({ where: { id: params.id }, select: { slug: true } });
    const fixed = ["shima-yedek-parcalari","shima-makinalari","stoll-yedek-parcalari","stoll-makinalari"];
    if (existing && fixed.includes(existing.slug)) {
      return NextResponse.json({ error: "Bu ana kategori sabittir, silinemez." }, { status: 400 });
    }
    // alt kategorileri üst seviyeye çıkar (silinmesin diye), sonra sil
    await prisma.category.updateMany({ where: { parentId: params.id }, data: { parentId: null } });
    await prisma.category.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e?.code === "P2003") return NextResponse.json({ error: "Bu kategoriye bağlı ürünler var. Önce ürünlerin kategorisini değiştirin." }, { status: 400 });
    return NextResponse.json({ error: e.message || "Silinemedi." }, { status: 500 });
  }
}
