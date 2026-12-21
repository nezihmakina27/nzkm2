import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { AdminShell } from "@/components/admin-shell";
import { AdminSettings } from "@/components/admin-settings";

export const dynamic = "force-dynamic";

export default async function AdminAyarlarPage() {
  const session = await getSession();
  if (!session) redirect("/webnezihadmin/giris");
  const settings = await getSettings();
  return (
    <AdminShell adminName={session.name}>
      <AdminSettings initial={settings} />
    </AdminShell>
  );
}
