export type BadgeShape = "ribbon" | "pill" | "burst" | "tag" | "circle";
export type BadgePosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type BadgeAnim = "none" | "pulse" | "float" | "shine";

export type ProductBadge = {
  id: string;
  enabled: boolean;
  preset: string;
  text: string;
  icon: string;
  bg: string;
  color: string;
  shape: BadgeShape;
  position: BadgePosition;
  size: number; // 0.8 - 1.4
  anim: BadgeAnim;
};

export const BADGE_PRESETS: Array<Omit<ProductBadge, "id" | "enabled"> & { label: string }> = [
  { preset: "flash",    label: "FLASH SALE",            text: "FLASH SALE",            icon: "fire",  bg: "#E53935", color: "#FFFFFF", shape: "ribbon", position: "top-left",  size: 1,   anim: "pulse" },
  { preset: "bestseller",label: "ÇOK SATAN",             text: "ÇOK SATAN",             icon: "trophy",bg: "#F27A1A", color: "#FFFFFF", shape: "tag",    position: "top-left",  size: 1,   anim: "none" },
  { preset: "fav",       label: "EN ÇOK TERCİH EDİLEN",  text: "EN ÇOK TERCİH EDİLEN",  icon: "star",  bg: "#7C3AED", color: "#FFFFFF", shape: "pill",   position: "top-left",  size: 0.95,anim: "none" },
  { preset: "new",       label: "YENİ ÜRÜN",             text: "YENİ ÜRÜN",             icon: "new",   bg: "#0F9D58", color: "#FFFFFF", shape: "pill",   position: "top-right", size: 1,   anim: "none" },
  { preset: "last",      label: "SON FIRSAT",            text: "SON FIRSAT",            icon: "bolt",  bg: "#D92D20", color: "#FFFFFF", shape: "burst", position: "top-right", size: 1,   anim: "pulse" },
  { preset: "discount50",label: "%50 İNDİRİM",           text: "%50 İNDİRİM",           icon: "percent",bg: "#D92D20", color: "#FFFFFF", shape: "burst", position: "top-right", size: 1,   anim: "shine" },
  { preset: "best",      label: "BEST SELLER",           text: "BEST SELLER",           icon: "crown", bg: "#1F2937", color: "#FDE68A", shape: "ribbon", position: "top-left",  size: 1,   anim: "none" },
  { preset: "last3",     label: "SON 3 ÜRÜN",            text: "SON 3 ÜRÜN",            icon: "box",   bg: "#B45309", color: "#FFFFFF", shape: "tag",    position: "bottom-left",size: 0.95,anim: "none" },
  { preset: "trend",     label: "TREND ÜRÜN",            text: "TREND ÜRÜN",            icon: "rocket",bg: "#2563EB", color: "#FFFFFF", shape: "pill",   position: "top-left",  size: 1,   anim: "float" },
  { preset: "premium",   label: "PREMIUM",               text: "PREMIUM",               icon: "diamond",bg:"#111827", color: "#E5E7EB", shape: "pill",   position: "top-left",  size: 1,   anim: "shine" },
];

export function makeBadge(presetKey: string): ProductBadge {
  const p = BADGE_PRESETS.find((x) => x.preset === presetKey) || BADGE_PRESETS[0];
  return { id: "b_" + Math.random().toString(36).slice(2, 10), enabled: true, preset: p.preset, text: p.text, icon: p.icon, bg: p.bg, color: p.color, shape: p.shape, position: p.position, size: p.size, anim: p.anim };
}

export function parseBadges(raw: string | null | undefined): ProductBadge[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v.filter((x) => x && typeof x === "object" && typeof (x as Record<string, unknown>).text === "string").map((raw) => {
      const x = raw as Record<string, unknown>;
      const shape = String(x.shape || "");
      const position = String(x.position || "");
      const anim = String(x.anim || "");
      return {
        id: String(x.id || ("b_" + (x.preset || "x") + "_" + String(x.text || "").slice(0, 8))),
        enabled: x.enabled !== false,
        preset: String(x.preset || "custom"),
        text: String(x.text || "ROZET").slice(0, 40),
        icon: String(x.icon || "star"),
        bg: String(x.bg || "#F27A1A"),
        color: String(x.color || "#FFFFFF"),
        shape: (["ribbon", "pill", "burst", "tag", "circle"].includes(shape) ? shape : "pill") as BadgeShape,
        position: (["top-left", "top-right", "bottom-left", "bottom-right"].includes(position) ? position : "top-left") as BadgePosition,
        size: Math.min(1.6, Math.max(0.7, Number(x.size) || 1)),
        anim: (["none", "pulse", "float", "shine"].includes(anim) ? anim : "none") as BadgeAnim,
      };
    });
  } catch { return []; }
}

export function iconGlyph(icon: string): string {
  const map: Record<string, string> = {
    fire: "🔥", trophy: "🏆", star: "⭐", new: "🆕", bolt: "💥", percent: "%", crown: "👑", box: "📦", rocket: "🚀", diamond: "💎", heart: "❤", check: "✓", tag: "🏷", truck: "🚚",
  };
  return map[icon] || "★";
}

export const BADGE_ICONS = [
  { key: "fire", label: "🔥" }, { key: "trophy", label: "🏆" }, { key: "star", label: "⭐" }, { key: "new", label: "🆕" },
  { key: "bolt", label: "💥" }, { key: "percent", label: "%" }, { key: "crown", label: "👑" }, { key: "box", label: "📦" },
  { key: "rocket", label: "🚀" }, { key: "diamond", label: "💎" }, { key: "heart", label: "❤" }, { key: "check", label: "✓" },
];
