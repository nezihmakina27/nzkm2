import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const SETTING_KEY = "externalApiKey";
const DEFAULT_DESKTOP_API_KEY = "nm_live_7062e7e10dc56041eae0ff46f8bbf342ed5a";

function safeEq(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function getEffectiveApiKey(): Promise<string> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: SETTING_KEY } });
    if (row && typeof row.value === "string" && row.value.trim()) {
      return row.value.trim();
    }
  } catch {}
  return (process.env.EXTERNAL_API_KEY || "").trim() || DEFAULT_DESKTOP_API_KEY;
}

export function extractApiKey(req: Request): string {
  const headerKey = (req.headers.get("x-api-key") || "").trim();
  if (headerKey) return headerKey;
  const auth = (req.headers.get("authorization") || "").trim();
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (m?.[1]) return m[1].trim();
  try {
    const q = new URL(req.url).searchParams.get("apiKey") || new URL(req.url).searchParams.get("api_key");
    if (q) return q.trim();
  } catch {}
  return "";
}

export async function requireApiAccess(req: Request): Promise<{ ok: true; via: "api-key" | "admin" } | { ok: false; response: NextResponse }> {
  const provided = extractApiKey(req);
  if (provided) {
    const expected = await getEffectiveApiKey();
    if (expected && safeEq(provided, expected)) {
      return { ok: true, via: "api-key" };
    }
  }

  const admin = await requireAdmin();
  if (admin) {
    return { ok: true, via: "admin" };
  }

  return {
    ok: false,
    response: NextResponse.json(
      { ok: false, error: "Yetkisiz erişim. Geçerli X-API-Key başlığı (veya admin oturumu) gerekli." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    ),
  };
}
