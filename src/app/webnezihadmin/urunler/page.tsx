import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin-shell";
import { AdminProducts } from "@/components/admin-products";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminUrunlerPage() {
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
      <AdminProducts
        initialProducts={products.map((p) => ({ ...p, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId || "" }))}
        brands={mergedBrands}
        printSettings={settings.printLabel || "{}"}
        storeName={settings.storeName || "Nezih Makina"}
        storeLogo={settings.logoUrl || ""}
      />
    </AdminShell>
  );
}
