import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin-shell";
import { AdminStock } from "@/components/admin-stock";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminStokPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  const [products, categories, brands, settings] = await Promise.all([
    prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.brand.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] }),
    getSettings(),
  ]);
  let workBrandNames: string[] = [];
  try {
    const raw = (settings as any).workBrands;
    const list = typeof raw === "string" ? JSON.parse(raw || "[]") : Array.isArray(raw) ? raw : [];
    workBrandNames = list.map((b: any) => String(b?.name || "").trim()).filter(Boolean);
  } catch {}
  const mergedBrands = [...brands.map((b) => ({ id: b.id, name: b.name, logo: b.logo || "" }))];
  for (const name of workBrandNames) {
    if (!mergedBrands.some((b) => b.name.toLowerCase() === name.toLowerCase())) {
      mergedBrands.push({ id: `wb-${name}`, name, logo: "" });
    }
  }
  mergedBrands.sort((a, b) => a.name.localeCompare(b.name, "tr"));
  return (
    <AdminShell adminName={session.name}>
      <AdminStock
        initialProducts={products.map((p) => ({ ...p, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId || "" }))}
        brands={mergedBrands}
      />
    </AdminShell>
  );
}
