import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin-shell";
import { AdminAds } from "@/components/admin-ads";

export const dynamic = "force-dynamic";

export default async function AdminReklamlarPage() {
  const session = await requireAdmin();
  if (!session) redirect("/webnezihadmin/giris");
  const ads = await prisma.ad.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <AdminShell adminName={session.name}>
      <AdminAds initial={ads.map((a) => ({ ...a, text: a.text || "", link: a.link || "", createdAt: a.createdAt.toISOString() }))} />
    </AdminShell>
  );
}
