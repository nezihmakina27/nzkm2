import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const newPassword = String(body?.newPassword || "");
  if (!newPassword) return NextResponse.json({ error: "Yeni şifre gerekli." }, { status: 400 });
  if (newPassword.length < 8) return NextResponse.json({ error: "Yeni şifre en az 8 karakter olmalı." }, { status: 400 });
  const passwordHash = await hashPassword(newPassword);
  await prisma.admin.update({ where: { id: admin.id }, data: { passwordHash } });
  return NextResponse.json({ ok: true });
}
