import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, clearSession } from "@/lib/auth";

/** Tüm oturumları geçersiz kılar (token sürümünü artırır) ve bu oturumu kapatır. */
export async function POST() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  await prisma.admin.update({
    where: { id: admin.id },
    data: { tokenVersion: (admin.tokenVersion ?? 0) + 1 },
  });
  await clearSession();
  return NextResponse.json({ ok: true });
}
