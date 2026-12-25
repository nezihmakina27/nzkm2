import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin-shell";
import { AdminCustomers } from "@/components/admin-customers";

export const dynamic = "force-dynamic";

export default async function AdminMusterilerPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  const [customers, products] = await Promise.all([
    prisma.customer.findMany({ orderBy: { createdAt: "desc" }, include: { orders: { select: { total: true, status: true } } } }),
    prisma.product.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, sku: true, price: true } }),
  ]);

  return (
    <AdminShell adminName={session.name}>
      <AdminCustomers
        initial={customers.map((c: any) => ({
          id: c.id, name: c.name, phone: c.phone, email: c.email || "", company: c.company || "", address: c.address || "", city: c.city || "", district: c.district || "", iban: c.iban || "", cariBalance: c.cariBalance || 0, notes: c.notes || "",
          createdAt: c.createdAt.toISOString(),
          orderCount: c.orders.length,
          totalSpent: c.orders.filter((o: any) => o.status !== "iptal").reduce((a: number, o: any) => a + o.total, 0),
        }))}
        products={products.map((p: any) => ({ id: p.id, name: p.name, sku: p.sku, price: p.price }))}
      />
    </AdminShell>
  );
}
