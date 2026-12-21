import { getSettings } from "@/lib/settings";
import { buildThemeCss, type PageKey } from "@/lib/theme";

/** Injects the storefront theme (preset, accent, fonts, buttons) as CSS for the given page. */
export async function StoreTheme({ page }: { page?: PageKey }) {
  const settings = await getSettings();
  const css = buildThemeCss(settings, page);
  return <style>{css}</style>;
}
