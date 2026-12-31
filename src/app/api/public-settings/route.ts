import { NextResponse } from "next/server";
import { getSettings, pickPublicSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json(pickPublicSettings(settings), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
