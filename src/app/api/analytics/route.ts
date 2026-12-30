import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type AData = { visits: number; productClicks: Record<string, number>; buttonClicks: Record<string, number> };
const KEY = "analyticsData";
const empty = (): AData => ({ visits: 0, productClicks: {}, buttonClicks: {} });

async function readData(): Promise<AData> {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  if (!row?.value) return empty();
  try {
    const p = JSON.parse(row.value);
    return {
      visits: Number(p?.visits) || 0,
      productClicks: (p?.productClicks && typeof p.productClicks === "object") ? p.productClicks : {},
      buttonClicks: (p?.buttonClicks && typeof p.buttonClicks === "object") ? p.buttonClicks : {},
    };
  } catch { return empty(); }
}

async function writeData(data: AData) {
  const value = JSON.stringify(data);
  await prisma.setting.upsert({ where: { key: KEY }, update: { value }, create: { key: KEY, value } });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const type = String(body?.type || "");
    const key = String(body?.key || "").slice(0, 120);
    const data = await readData();
    if (type === "visit") {
      data.visits = (Number(data.visits) || 0) + 1;
    } else if (type === "product" && key) {
      data.productClicks[key] = (Number(data.productClicks[key]) || 0) + 1;
    } else if (type === "button" && key) {
      data.buttonClicks[key] = (Number(data.buttonClicks[key]) || 0) + 1;
    } else {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await writeData(data);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const data = await readData();
  const topProducts = Object.entries(data.productClicks).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([name,count])=>({name,count}));
  const topButtons = Object.entries(data.buttonClicks).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([name,count])=>({name,count}));
  return NextResponse.json({ visits: data.visits, topProducts, topButtons, productClicks: data.productClicks, buttonClicks: data.buttonClicks });
}

export async function DELETE() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const fresh = empty();
  await writeData(fresh);
  return NextResponse.json({ ok: true, visits: 0, topProducts: [], topButtons: [], productClicks: {}, buttonClicks: {} });
}
