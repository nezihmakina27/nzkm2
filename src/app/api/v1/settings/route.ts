import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAccess } from "@/lib/api-v1-auth";
import { getSettings, invalidateSettingsCache, SETTING_KEYS } from "@/lib/settings";

export const dynamic = "force-dynamic";

const PRIVATE_KEYS = new Set(["adminDeviceKey", "externalApiKey"]);

export async function GET(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const all = await getSettings();
    const settings: Record<string, string> = {};
    for (const [k, v] of Object.entries(all)) {
      if (PRIVATE_KEYS.has(k)) continue;
      settings[k] = v;
    }
    return NextResponse.json(
      { ok: true, count: Object.keys(settings).length, settings },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Ayarlar alınamadı." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const gate = await requireApiAccess(req);
  if (!gate.ok) return gate.response;

  try {
    const body = await req.json();
    const src = body?.settings && typeof body.settings === "object" ? body.settings : body;
    if (!src || typeof src !== "object" || Array.isArray(src)) {
      return NextResponse.json({ ok: false, error: "Geçerli ayar nesnesi gönderin." }, { status: 400 });
    }

    const updatedKeys: string[] = [];
    for (const [key, value] of Object.entries(src)) {
      if (PRIVATE_KEYS.has(key)) continue;
      if (!SETTING_KEYS.includes(key)) continue;
      await prisma.setting.upsert({
        where: { key },
        update: { value: String(value ?? "") },
        create: { key, value: String(value ?? "") },
      });
      updatedKeys.push(key);
    }

    if (updatedKeys.length > 0) invalidateSettingsCache();
    return NextResponse.json({ ok: true, updatedCount: updatedKeys.length, updatedKeys });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Ayarlar güncellenemedi." }, { status: 500 });
  }
}
