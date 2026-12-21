import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin-shell";
import { AdminHomepageBrands } from "@/components/admin-homepage-brands";

export const dynamic = "force-dynamic";

export default async function AdminMarkalarPage() {
  const session = await getSession();
  if (!session) redirect("/webnezihadmin/giris");
  return (
    <AdminShell adminName={session.name}>
      <AdminHomepageBrands />
    </AdminShell>
  );
}
