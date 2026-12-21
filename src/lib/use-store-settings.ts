"use client";

import { useEffect, useState } from "react";
import { uiTexts, type UiTextKey } from "@/lib/theme";

type Settings = Record<string, string>;

let cache: Settings | null = null;
let cacheAt = 0;
let pending: Promise<Settings> | null = null;

function load(): Promise<Settings> {
  if (cache && Date.now() - cacheAt < 30000) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch("/api/public-settings")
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

/** Vitrin ayarlarını (tema, metinler, WhatsApp şablonları) tek fetch ile paylaşır. */
export function useStoreSettings(): { settings: Settings | null; texts: Record<UiTextKey, string> } {
  const [settings, setSettings] = useState<Settings | null>(cache);

  useEffect(() => {
    let alive = true;
    load().then((s) => { if (alive) setSettings(s); });
    const onFocus = () => { invalidateCache(); load().then((s) => { if (alive) setSettings(s); }); };
    window.addEventListener("focus", onFocus);
    return () => { alive = false; window.removeEventListener("focus", onFocus); };
  }, []);

  return { settings, texts: uiTexts(settings || {}) };
}
