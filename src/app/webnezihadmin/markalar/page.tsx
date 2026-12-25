import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin-shell";
import { AdminHomepageBrands } from "@/components/admin-homepage-brands";

export const dynamic = "force-dynamic";

export default async function AdminMarkalarPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  return (
    <AdminShell adminName={session.name}>
      <AdminHomepageBrands />
    </AdminShell>
  );
}
