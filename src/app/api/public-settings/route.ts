import { NextResponse } from "next/server";
import { getSettings, pickPublicSettings } from "@/lib/settings";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json(pickPublicSettings(settings));
}
