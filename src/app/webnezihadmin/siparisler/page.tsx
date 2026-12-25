import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin-shell";
import { AdminOrders } from "@/components/admin-orders";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSiparislerPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  const [orders, settings] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true, customer: true, logs: { orderBy: { createdAt: "asc" } } } }),
    getSettings(),
  ]);
  return (
    <AdminShell adminName={session.name}>
      <AdminOrders initial={orders.map((o) => ({
        id: o.id, orderNo: o.orderNo, customerName: o.customerName, phone: o.phone, address: o.address || "", note: o.note || "",
        status: o.status, total: o.total, costTotal: o.costTotal, subtotal: o.subtotal || o.total, discountAmount: o.discountAmount || 0, couponCode: o.couponCode || "",
        createdAt: o.createdAt.toISOString(), dueAt: o.dueAt ? o.dueAt.toISOString() : "", usdRate: o.usdRate || 0, eurRate: o.eurRate || 0,
        items: o.items.map((i) => ({ name: i.name, sku: i.sku, quantity: i.quantity, price: i.price })),
        logs: o.logs.map((l: any) => ({ status: l.status, note: l.note || "", createdAt: l.createdAt.toISOString() })),
      }))} printSettings={settings.printOrder || "{}"} store={{ name: settings.storeName || "", logo: settings.logoUrl || "", phone: settings.storePhone || "", email: settings.storeEmail || "", address: settings.storeAddress || "" }} />
    </AdminShell>
  );
}
