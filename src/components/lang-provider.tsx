"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { DICTS, LANG_META, fillTpl, normalizeLang, type DictKey, type Lang, locales, getLocale, t as tt } from "@/lib/i18n";

type LangCtx = {
  lang: Lang;
  t: (key: DictKey | string, vars?: Record<string, string | number>) => string;
  locale: any;
  setLang: (l: Lang) => void;
};

const Ctx = createContext<LangCtx | null>(null);

function readLangCookie(): Lang {
  if (typeof document === "undefined") return "tr";
  const m = document.cookie.match(/(?:^|;\s*)site-lang=([^;]*)/);
  return normalizeLang(m ? decodeURIComponent(m[1]) : null) || normalizeLang(typeof localStorage !== "undefined" ? localStorage.getItem("lang") : null) || "tr";
}

export function LangProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const pathname = usePathname();

  useEffect(() => {
    const isAdmin = pathname?.startsWith("/webnezihadmin");
    document.documentElement.lang = isAdmin ? "tr" : lang;
    document.documentElement.dir = isAdmin ? "ltr" : LANG_META[lang].dir;
  }, [lang, pathname]);

  const setLang = useCallback((l: Lang) => {
    try { localStorage.setItem("lang", l); } catch {}
    document.cookie = `site-lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
    document.cookie = `lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
    setLangState(l);
    window.location.reload();
  }, []);

  const value = useMemo<LangCtx>(() => ({
    lang,
    locale: (locales as any)[lang] || locales.tr,
    t: (key, vars) => {
      const raw = (DICTS[lang] as any)[key] || (DICTS.tr as any)[key];
      if (typeof raw === 'string') return vars ? fillTpl(raw, vars) : raw;
      // nested path support e.g. "home.heroTitle"
      if (String(key).includes('.')) {
        const v = tt(((locales as any)[lang] || locales.tr) as any, String(key), vars);
        if (v && v !== String(key)) return v;
        const vtr = tt(locales.tr as any, String(key), vars);
        if (vtr && vtr !== String(key)) return vtr;
      }
      return String(key);
    },
    setLang,
  }), [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  const ctx = useContext(Ctx);
  const [cookieLang, setCookieLang] = useState<Lang>("tr");

  useEffect(() => {
    if (!ctx) setCookieLang(readLangCookie());
  }, [ctx]);

  if (ctx) return ctx;

  const lang = cookieLang;
  const loc = (locales as any)[lang] || locales.tr;
  return {
    lang,
    locale: loc,
    t: (key: any, vars?: any) => {
      const raw = (DICTS[lang] as any)[key] || (DICTS.tr as any)[key];
      if (typeof raw === 'string') return vars ? fillTpl(raw, vars) : raw;
      if (String(key).includes('.')) {
        const v = tt(loc as any, String(key), vars);
        if (v && v !== String(key)) return v;
        const vtr = tt(locales.tr as any, String(key), vars);
        if (vtr && vtr !== String(key)) return vtr;
      }
      return String(key);
    },
    setLang: (l: Lang) => {
      try { localStorage.setItem("lang", l); } catch {}
      document.cookie = `site-lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
      document.cookie = `lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
      window.location.reload();
    },
  };
}

export function langFromCookie(): Lang | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|;\s*)site-lang=([^;]*)/);
  return m ? normalizeLang(decodeURIComponent(m[1])) : null;
}
