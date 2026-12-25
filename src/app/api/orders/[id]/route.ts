import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

const ALLOWED_STATUSES = new Set(["beklemede", "onaylandi", "hazirlaniyor", "kargoda", "tamamlandi", "iptal"]);

export async function PUT(req: Request, { params: paramsPromise }: Ctx) {
  const params = await paramsPromise;
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  try {
    const b = await req.json();
    const status = String(b.status || "beklemede").trim();
    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Geçersiz sipariş durumu." }, { status: 400 });
    }
    const note = b.note ? String(b.note) : null;
    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        status,
        note: b.note !== undefined ? String(b.note) : undefined,
        logs: { create: { status, note: note || `Durum: ${status}` } },
      },
    });
    return NextResponse.json(order);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Güncellenemedi." }, { status: 500 });
  }
}
