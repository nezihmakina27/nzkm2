"use client";

import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import { uiTexts, type UiTextKey } from "@/lib/theme";

type Settings = Record<string, string>;

const StoreSettingsContext = createContext<Settings | null>(null);

let cache: Settings | null = null;
let cacheAt = 0;
let pending: Promise<Settings> | null = null;

function load(): Promise<Settings> {
  if (cache && Date.now() - cacheAt < 5000) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch("/api/public-settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((s) => { cache = (s || {}) as Settings; cacheAt = Date.now(); pending = null; return cache; })
      .catch(() => { pending = null; return {} as Settings; });
  }
  return pending;
}

function invalidateCache() {
  cache = null;
  cacheAt = 0;
  pending = null;
}

export function StoreSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: Settings;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!cache && initialSettings && Object.keys(initialSettings).length > 0) {
      cache = initialSettings;
      cacheAt = Date.now();
    }
  }, [initialSettings]);

  return createElement(StoreSettingsContext.Provider, { value: initialSettings }, children);
}

/** Vitrin ayarlarını (tema, metinler, WhatsApp şablonları) tek fetch ile paylaşır. */
export function useStoreSettings(): { settings: Settings | null; texts: Record<UiTextKey, string> } {
  const initial = useContext(StoreSettingsContext);
  const [settings, setSettings] = useState<Settings | null>(() => cache ?? initial);

  useEffect(() => {
    let alive = true;
    if (!cache && initial && Object.keys(initial).length > 0) {
      cache = initial;
      cacheAt = Date.now();
    } else {
      load().then((s) => { if (alive) setSettings(s); });
    }
    const onFocus = () => { invalidateCache(); load().then((s) => { if (alive) setSettings(s); }); };
    window.addEventListener("focus", onFocus);
    return () => { alive = false; window.removeEventListener("focus", onFocus); };
  }, [initial]);

  const active = settings ?? initial;
  return { settings: active, texts: uiTexts(active || {}) };
}
