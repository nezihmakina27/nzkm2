import { NextResponse } from "next/server";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getEffectiveApiKey } from "@/lib/api-v1-auth";

export const dynamic = "force-dynamic";

async function syncEnvApiKey(nextKey: string) {
  const envPath = path.join(process.cwd(), ".env");
  try {
    let content = "";
    try {
      content = await readFile(envPath, "utf8");
    } catch {
      content = "";
    }
    const safeVal = nextKey.replace(/[\r\n"]/g, "");
    const line = `EXTERNAL_API_KEY="${safeVal}"`;
    if (/^\s*EXTERNAL_API_KEY\s*=.*$/m.test(content)) {
      content = content.replace(/^\s*EXTERNAL_API_KEY\s*=.*$/m, line);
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
  const apiKey = await getEffectiveApiKey();
  return NextResponse.json({ apiKey });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json().catch(() => ({}));
    const raw = typeof body?.apiKey === "string" ? body.apiKey.trim() : "";
    if (raw.length > 200) {
      return NextResponse.json({ error: "API anahtarı en fazla 200 karakter olabilir." }, { status: 400 });
    }
    if (/[\r\n"]/.test(raw)) {
      return NextResponse.json({ error: "API anahtarında tırnak veya satır sonu kullanılamaz." }, { status: 400 });
    }

    await prisma.setting.upsert({
      where: { key: "externalApiKey" },
      update: { value: raw },
      create: { key: "externalApiKey", value: raw },
    });

    process.env.EXTERNAL_API_KEY = raw;
    const envSynced = await syncEnvApiKey(raw);

    return NextResponse.json({
      ok: true,
      apiKey: raw,
      envSynced,
      message: raw
        ? `API anahtarı güncellendi${envSynced ? " (.env dosyasına da yazıldı)" : ""}.`
        : `API anahtarı temizlendi${envSynced ? " (.env güncellendi)" : ""}.`,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Güncellenemedi." }, { status: 500 });
  }
}
