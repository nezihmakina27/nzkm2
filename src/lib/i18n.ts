import trJson from "./locales/tr.json";
import enJson from "./locales/en.json";
import arJson from "./locales/ar.json";
import ptJson from "./locales/pt.json";

export type Lang = "tr" | "en" | "ar" | "pt";

export const LANGS: Lang[] = ["tr", "en", "ar", "pt"];
export const LANG_META: Record<Lang, { label: string; short: string; dir: "ltr" | "rtl"; locale: string }> = {
  tr: { label: "Türkçe", short: "TR", dir: "ltr", locale: "tr-TR" },
  en: { label: "English", short: "EN", dir: "ltr", locale: "en-US" },
  ar: { label: "العربية", short: "AR", dir: "rtl", locale: "ar-EG" },
  pt: { label: "Português", short: "PT", dir: "ltr", locale: "pt-PT" },
};

export function normalizeLang(v: string | null | undefined): Lang | null {
  const x = String(v || "").trim().toLowerCase();
  return x === "tr" || x === "en" || x === "ar" || x === "pt" ? x : null;
}

export function fillTpl(str: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(String(v)), str);
}

export type Dict = typeof trJson.dict;
export type DictKey = keyof Dict;

export const DICTS: Record<Lang, Dict> = {
  tr: trJson.dict as Dict,
  en: enJson.dict as Dict,
  ar: arJson.dict as Dict,
  pt: ptJson.dict as Dict,
};

export type SlideText = { eyebrow: string; title: string; text: string; button: string; imageAlt: string };

export const SLIDE_TEXTS: Record<Lang, SlideText[]> = {
  tr: trJson.slides as SlideText[],
  en: enJson.slides as SlideText[],
  ar: arJson.slides as SlideText[],
  pt: ptJson.slides as SlideText[],
};

export const BADGE_TEXTS: Record<string, Record<Lang, string>> = Object.fromEntries(
  Object.keys(trJson.badges).map((p) => [
    p,
    {
      tr: (trJson.badges as Record<string, string>)[p],
      en: (enJson.badges as Record<string, string>)[p] || (trJson.badges as Record<string, string>)[p],
      ar: (arJson.badges as Record<string, string>)[p] || (trJson.badges as Record<string, string>)[p],
      pt: (ptJson.badges as Record<string, string>)[p] || (trJson.badges as Record<string, string>)[p],
    },
  ])
);


// --- Extended locale system (merged JSON packs: src/locales/*.json) ---
export const locales = { tr: trJson, en: enJson, ar: arJson, pt: ptJson } as const;
export type LocaleCode = Lang;
export type Locale = typeof trJson;
export const localeList = (Object.keys(LANG_META) as Lang[]).map((code) => ({ code, name: LANG_META[code].label, dir: LANG_META[code].dir }));
export function isLocaleCode(v: unknown): v is LocaleCode { return normalizeLang(typeof v === "string" ? v : null) !== null; }
export function getLocale(code: string | null | undefined): Locale { const l = normalizeLang(code) || "tr"; return locales[l] as Locale; }
export function getDir(code: string | null | undefined): "ltr" | "rtl" { return LANG_META[normalizeLang(code) || "tr"].dir; }
export function t(locale: Locale, path: string, vars?: Record<string, string | number>): string { const value = path.split(".").reduce<any>((acc, key) => (acc && acc[key] != null ? acc[key] : undefined), locale as any); let out = typeof value === "string" ? value : path; if (vars) { for (const [k, v] of Object.entries(vars)) out = out.replace(new RegExp(`\\{${k}\\}`, "g"), String(v)); } return out; }

