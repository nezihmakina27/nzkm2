import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const items = await prisma.brand.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] });
    return NextResponse.json({ ok: true, count: items.length, items }, { headers: { "Cache-Control": "no-store" } });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Markalar alınamadı." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const b = await req.json();
    const name = String(b?.name || "").trim();
    if (!name) return NextResponse.json({ ok: false, error: "Marka adı gerekli." }, { status: 400 });
    const item = await prisma.brand.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Marka eklenemedi." }, { status: 500 });
  }
}
