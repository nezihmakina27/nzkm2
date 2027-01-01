import { NextResponse } from "next/server";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { authorizeDevice, getEffectiveDeviceKey, requireAdmin } from "@/lib/auth";
import { invalidateSettingsCache } from "@/lib/settings";

export const dynamic = "force-dynamic";

async function syncEnvFile(nextKey: string) {
  const envPath = path.join(process.cwd(), ".env");
  try {
    let content = "";
    try {
      content = await readFile(envPath, "utf8");
    } catch {
      content = "";
    }
    const safeVal = nextKey.replace(/[\r\n"]/g, "");
    const line = `ADMIN_DEVICE_KEY="${safeVal}"`;
    if (/^\s*ADMIN_DEVICE_KEY\s*=.*$/m.test(content)) {
      content = content.replace(/^\s*ADMIN_DEVICE_KEY\s*=.*$/m, line);
    } else {
      content = content.trimEnd() + (content.trim().length ? "\n" : "") + line + "\n";
    }
    await writeFile(envPath, content, "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const key = await getEffectiveDeviceKey();
  return NextResponse.json({ deviceKey: key });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json().catch(() => ({}));
    const raw = typeof body?.deviceKey === "string" ? body.deviceKey.trim() : "";
    if (raw.length > 200) {
      return NextResponse.json({ error: "Cihaz anahtarı en fazla 200 karakter olabilir." }, { status: 400 });
    }
    if (/[\r\n"]/.test(raw)) {
      return NextResponse.json({ error: "Cihaz anahtarında tırnak veya satır sonu kullanılamaz." }, { status: 400 });
    }

    await prisma.setting.upsert({
      where: { key: "adminDeviceKey" },
      update: { value: raw },
      create: { key: "adminDeviceKey", value: raw },
    });
    invalidateSettingsCache();

    process.env.ADMIN_DEVICE_KEY = raw;
    const envSynced = await syncEnvFile(raw);

    if (raw) {
      await authorizeDevice(raw);
    }

    return NextResponse.json({
      ok: true,
      deviceKey: raw,
      envSynced,
      message: raw
        ? `Cihaz anahtarı güncellendi${envSynced ? " (.env dosyasına da yazıldı)" : ""} ve bu cihaz yetkilendirildi.`
        : `Cihaz anahtarı temizlendi${envSynced ? " (.env güncellendi)" : ""}.`,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Güncellenemedi." }, { status: 500 });
  }
}
