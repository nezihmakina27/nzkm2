"use client";

import type { ProductBadge } from "@/lib/badges";
import { iconGlyph } from "@/lib/badges";

function BadgeSvg({ b }: { b: ProductBadge }) {
  const icon = iconGlyph(b.icon);
  const text = b.text.toUpperCase();
  const w = Math.max(96, Math.min(220, 52 + text.length * 7.2));
  const h = 34;

  if (b.shape === "ribbon") {
    return (
      <svg viewBox={`0 0 ${w} 42`} width={w} height={42} className="badge-svg" role="img" aria-label={text}>
        <defs>
          <linearGradient id={`g-${b.id}`} x1="0" x2="1">
            <stop offset="0%" stopColor={b.bg} />
            <stop offset="100%" stopColor={b.bg} stopOpacity="0.82" />
          </linearGradient>
        </defs>
        <path d={`M0 0 H${w} V30 L${w-12} 24 L0 24 Z`} fill={`url(#g-${b.id})`} />
        <path d={`M0 24 L10 24 L0 38 Z`} fill={b.bg} opacity="0.55" />
        <text x="12" y="16" fontSize="10" fontWeight="800" fill={b.color} letterSpacing="0.6">{icon} {text}</text>
      </svg>
    );
  }

  if (b.shape === "burst") {
    const r = 44;
    const pts: string[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24;
      const rad = i % 2 === 0 ? r : r - 7;
      pts.push(`${50 + Math.cos(a) * rad},${50 + Math.sin(a) * rad}`);
    }
    return (
      <svg viewBox="0 0 100 100" width={92} height={92} className="badge-svg" role="img" aria-label={text}>
        <polygon points={pts.join(" ")} fill={b.bg} />
        <circle cx="50" cy="50" r="30" fill="none" stroke={b.color} strokeOpacity="0.35" strokeWidth="1.5" />
        <text x="50" y="44" textAnchor="middle" fontSize="16" fontWeight="800" fill={b.color}>{icon}</text>
        <text x="50" y="60" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={b.color} letterSpacing="0.4">{text.length > 12 ? text.slice(0, 12) : text}</text>
      </svg>
    );
  }

  if (b.shape === "circle") {
    return (
      <svg viewBox="0 0 100 100" width={84} height={84} className="badge-svg" role="img" aria-label={text}>
        <circle cx="50" cy="50" r="46" fill={b.bg} />
        <circle cx="50" cy="50" r="39" fill="none" stroke={b.color} strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 3" />
        <text x="50" y="44" textAnchor="middle" fontSize="18" fontWeight="800" fill={b.color}>{icon}</text>
        <text x="50" y="62" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={b.color} letterSpacing="0.5">{text.length > 11 ? text.slice(0, 11) : text}</text>
      </svg>
    );
  }

  if (b.shape === "tag") {
    return (
      <svg viewBox={`0 0 ${w} 36`} width={w} height={36} className="badge-svg" role="img" aria-label={text}>
        <path d={`M0 4 H${w-14} L${w} 18 L${w-14} 32 H0 Z`} fill={b.bg} />
        <circle cx={w-16} cy="18" r="2.5" fill={b.color} fillOpacity="0.7" />
        <text x="10" y="22" fontSize="10.5" fontWeight="800" fill={b.color} letterSpacing="0.4">{icon} {text}</text>
      </svg>
    );
  }

  // pill default
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="badge-svg" role="img" aria-label={text}>
      <rect x="0" y="0" rx="17" ry="17" width={w} height={h} fill={b.bg} />
      <rect x="1" y="1" rx="16" ry="16" width={w-2} height={h-2} fill="none" stroke={b.color} strokeOpacity="0.22" />
      <text x={w/2} y="21" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={b.color} letterSpacing="0.4">{icon} {text}</text>
    </svg>
  );
}

export function ProductBadgeOverlay({ badges, className = "" }: { badges: ProductBadge[]; className?: string }) {
  const items = (badges || []).filter((b) => b && b.enabled && b.text);
  if (items.length === 0) return null;

  const byPos: Record<string, ProductBadge[]> = { "top-left": [], "top-right": [], "bottom-left": [], "bottom-right": [] };
  for (const b of items) (byPos[b.position] || byPos["top-left"]).push(b);

  return (
    <div className={`pbo ${className}`} aria-hidden="false">
      {(Object.keys(byPos) as Array<keyof typeof byPos>).map((pos) => (
        byPos[pos].length > 0 ? (
          <div key={pos} className={`pbo-corner pbo-${pos}`}>
            {byPos[pos].map((b) => (
              <div key={b.id} className={`pbo-item pbo-anim-${b.anim}`} style={{ transform: `scale(${b.size})`, transformOrigin: pos.includes("right") ? "top right" : "top left" }}>
                <BadgeSvg b={b} />
              </div>
            ))}
          </div>
        ) : null
      ))}
      <style>{`
        .pbo { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
        .pbo-corner { position: absolute; display: flex; flex-direction: column; gap: 6px; max-width: 72%; }
        .pbo-top-left { top: 10px; left: 10px; align-items: flex-start; }
        .pbo-top-right { top: 10px; right: 10px; align-items: flex-end; }
        .pbo-bottom-left { bottom: 10px; left: 10px; align-items: flex-start; }
        .pbo-bottom-right { bottom: 10px; right: 10px; align-items: flex-end; }
        .pbo-item { filter: drop-shadow(0 4px 10px rgba(0,0,0,0.18)); }
        .pbo-anim-pulse { animation: pboPulse 1.8s ease-in-out infinite; }
        .pbo-anim-float { animation: pboFloat 2.4s ease-in-out infinite; }
        .pbo-anim-shine { position: relative; overflow: hidden; }
        .pbo-anim-shine::after { content: ""; position: absolute; inset: -20%; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent); transform: skewX(-20deg) translateX(-220%); animation: pboShine 2.6s ease-in-out infinite; }
        @keyframes pboPulse { 0%,100% { transform: scale(var(--s,1)); } 50% { transform: scale(calc(var(--s,1) * 1.04)); } }
        @keyframes pboFloat { 0%,100% { transform: translateY(0) scale(var(--s,1)); } 50% { transform: translateY(-4px) scale(var(--s,1)); } }
        @keyframes pboShine { 0% { transform: skewX(-20deg) translateX(-220%); } 100% { transform: skewX(-20deg) translateX(420%); } }
        @media (max-width: 640px) { .pbo-corner { max-width: 78%; } .pbo-item { transform-origin: top left; } .pbo-top-right .pbo-item, .pbo-bottom-right .pbo-item { transform-origin: top right; } }
        @media (prefers-reduced-motion: reduce) { .pbo-anim-pulse, .pbo-anim-float { animation: none; } .pbo-anim-shine::after { animation: none; display: none; } }
      `}</style>
    </div>
  );
}
