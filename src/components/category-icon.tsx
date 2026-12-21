import type { LucideIcon } from "lucide-react";
import {
  Activity, Anchor, Battery, Bolt, Boxes, Cable, CircuitBoard, Cog, Compass,
  Container, Cpu, Disc3, Droplets, Fan, Filter, Flame, Fuel, Gauge, Hammer,
  HardDrive, Layers, Magnet, Microchip, Package, Plug, PlugZap, Power, Radar,
  Settings2, ShieldCheck, Thermometer, Timer, Truck, Warehouse, Weight, Wind, Wrench, Zap,
} from "lucide-react";

/** Named icon registry used by the admin icon picker and the storefront. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  cog: Cog,
  wrench: Wrench,
  gauge: Gauge,
  zap: Zap,
  droplets: Droplets,
  cable: Cable,
  fan: Fan,
  hammer: Hammer,
  layers: Layers,
  boxes: Boxes,
  package: Package,
  settings: Settings2,
  shield: ShieldCheck,
  thermometer: Thermometer,
  plug: Plug,
  "plug-zap": PlugZap,
  circuit: CircuitBoard,
  container: Container,
  magnet: Magnet,
  activity: Activity,
  anchor: Anchor,
  battery: Battery,
  bolt: Bolt,
  compass: Compass,
  cpu: Cpu,
  disc: Disc3,
  filter: Filter,
  flame: Flame,
  fuel: Fuel,
  "hard-drive": HardDrive,
  microchip: Microchip,
  power: Power,
  radar: Radar,
  timer: Timer,
  truck: Truck,
  warehouse: Warehouse,
  weight: Weight,
  wind: Wind,
};

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS);

const bySlug: Record<string, string> = {
  rulman: "cog",
  kayis: "disc",
  aktarma: "disc",
  hidrolik: "droplets",
  elektrik: "zap",
  sensor: "gauge",
  yatak: "layers",
  conta: "shield",
  hortum: "cable",
  motor: "fan",
  reduktor: "settings",
  "redüktör": "settings",
  kompresor: "gauge",
  "kompresör": "gauge",
  pompa: "droplets",
  filtre: "filter",
  termostat: "thermometer",
  buji: "plug-zap",
  kablo: "cable",
  role: "circuit",
  "röle": "circuit",
  hammadde: "boxes",
  "el-aparat": "hammer",
  aksesuar: "plug",
};

const fallbackOrder = CATEGORY_ICON_NAMES;

function fallbackFor(slug: string): string {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return fallbackOrder[hash % fallbackOrder.length];
}

export function resolveCategoryIcon(slug: string, icon?: string | null): LucideIcon {
  if (icon && CATEGORY_ICONS[icon]) return CATEGORY_ICONS[icon];
  const mapped = bySlug[slug];
  if (mapped && CATEGORY_ICONS[mapped]) return CATEGORY_ICONS[mapped];
  return CATEGORY_ICONS[fallbackFor(slug)];
}

export function CategoryIcon({ slug, icon, size = 22 }: { slug: string; icon?: string | null; size?: number }) {
  const Icon = resolveCategoryIcon(slug, icon);
  return <Icon size={size} aria-hidden="true" />;
}
