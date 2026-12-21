import { NextResponse } from "next/server";
import { getLiveRates } from "@/lib/live-rates";

export const dynamic = "force-dynamic";

export async function GET() {
  const live = await getLiveRates();
  if (!live) return NextResponse.json({ error: "Kur servisine ulaşılamadı" }, { status: 502 });
  return NextResponse.json(
    { usdTry: Number(live.usdTry.toFixed(4)), eurTry: Number(live.eurTry.toFixed(4)) },
    { headers: { "Cache-Control": "private, max-age=60" } }
  );
}
