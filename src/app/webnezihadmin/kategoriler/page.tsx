import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin-shell";
import { AdminCategories } from "@/components/admin-categories";

export const dynamic = "force-dynamic";

export default async function AdminKategorilerPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } }, parent: { select: { name: true } } },
  });
  return (
    <AdminShell adminName={session.name}>
      <AdminCategories initial={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description || "", icon: c.icon || "", image: c.image || "", order: c.order, count: c._count.products, parentId: c.parentId || "", parentName: c.parent?.name || "" }))} />
    </AdminShell>
  );
}
