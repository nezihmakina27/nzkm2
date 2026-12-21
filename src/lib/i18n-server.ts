import { cookies } from "next/headers";
import { normalizeLang, type Lang } from "./i18n";

export async function getSiteLang(fallback?: string | null): Promise<Lang> {
  try {
    const c = await cookies();
    const fromCookie = normalizeLang(c.get("site-lang")?.value);
    if (fromCookie) return fromCookie;
  } catch {}
  return normalizeLang(fallback) || "tr";
}
