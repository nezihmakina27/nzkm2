"use client";

import Link from "next/link";

type CardDef = {
  key: "shima" | "stoll";
  name: string;
  description: string;
  href: string;
  button: string;
  image: string;
  imageAlt: string;
  scale: number;
  offsetX?: number;
  offsetY?: number;
};

const DEFAULTS: CardDef[] = [
  {
    key: "shima",
    name: "Shima Seiki",
    description: "Shima Seiki makineleri için uyumlu yedek parçalar",
    href: "/urunler?grup=shima-yedek-parcalari",
    button: "Shima Seiki Parçalarını Gör →",
    image: "/uploads/stoll-card-3.jpg?v=2",
    imageAlt: "Shima Seiki logosu",
    scale: 2.3,
    offsetX: 0,
    offsetY: 0,
  },
  {
    key: "stoll",
    name: "Stoll",
    description: "Stoll makineleri için uyumlu yedek parçalar",
    href: "/urunler?grup=stoll-yedek-parcalari",
    button: "Stoll Parçalarını Gör →",
    image: "/uploads/shima-card-3.jpg?v=2",
    imageAlt: "Stoll logosu",
    scale: 2,
    offsetX: 0,
    offsetY: 4,
  },
];

export type HeroBrandCardSettings = {
  mediaBg?: string;
  bodyBg?: string;
  shimaImage?: string; shimaBg?: string; shimaScale?: string; shimaOffsetX?: string; shimaOffsetY?: string; shimaFilter?: string;
  shimaBtnText?: string; shimaBtnColor?: string; shimaBtnBg?: string; shimaBodyBg?: string; shimaBodyImage?: string;
  stollImage?: string; stollBg?: string; stollScale?: string; stollOffsetX?: string; stollOffsetY?: string; stollFilter?: string;
  stollBtnText?: string; stollBtnColor?: string; stollBtnBg?: string; stollBodyBg?: string; stollBodyImage?: string;
};

function num(v: string | undefined, fallback: number) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function HeroBrandCards({ mediaBg = "", bodyBg = "", cfg }: { mediaBg?: string; bodyBg?: string; cfg?: HeroBrandCardSettings }) {
  const sectionBg = ""; // global container bg disabled (per-card controls used)
  const cards = DEFAULTS.map((card) => {
    const c = cfg || {};
    const isShima = card.key === "shima";
    const image = (isShima ? c.shimaImage : c.stollImage)?.trim() || card.image;
    const bgRaw = (isShima ? c.shimaBg : c.stollBg);
    // per-card bg wins when explicitly set (empty string = transparent); else default
    const bg = (bgRaw !== undefined) ? bgRaw.trim() : "#005099";
    const scale = num(isShima ? c.shimaScale : c.stollScale, card.scale);
    const offsetX = num(isShima ? c.shimaOffsetX : c.stollOffsetX, card.offsetX ?? 0);
    const offsetY = num(isShima ? c.shimaOffsetY : c.stollOffsetY, card.offsetY ?? 0);
    const filter = ((isShima ? c.shimaFilter : c.stollFilter) || "none").trim() || "none";
    const btnText = ((isShima ? c.shimaBtnText : c.stollBtnText) || "").trim() || card.button;
    const btnColor = ((isShima ? c.shimaBtnColor : c.stollBtnColor) || "").trim() || "#111827";
    const btnBg = (isShima ? c.shimaBtnBg : c.stollBtnBg) ?? "#FFFFFF";
    const bodyBgRaw = (isShima ? c.shimaBodyBg : c.stollBodyBg);
    const globalBody = (bodyBg || cfg?.bodyBg || "").trim();
    // per-card wins when explicitly set; else global; else default
    const bodyBgVal = (bodyBgRaw !== undefined && bodyBgRaw !== "__default__") ? bodyBgRaw.trim() : (globalBody || "#005099");
    const bodyImage = ((isShima ? c.shimaBodyImage : c.stollBodyImage) || "").trim();
    return { ...card, image, bg, scale, offsetX, offsetY, filter, btnText, btnColor, btnBg: btnBg.trim(), bodyBg: bodyBgVal, bodyImage };
  });

  return (
    <div className="brand-cards" aria-label="Marka kategorileri">
      {cards.map((card) => (
        <Link key={card.key} href={card.href} className="brand-card">
          <div
            className="brand-card-media"
            style={{ background: card.bg || "transparent" }}
          >
            <img
              src={card.image}
              alt={card.imageAlt}
              className="brand-card-img"
              style={{
                transform: `translate(${card.offsetX}%, ${card.offsetY}%) scale(${card.scale})`,
                filter: card.filter === "none" ? undefined : card.filter,
              }}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="brand-card-body" style={{ background: card.bodyBg || "transparent" }}>
            {card.bodyImage ? <img src={card.bodyImage} alt="" style={{ maxWidth: "100%", maxHeight: 64, objectFit: "contain", display: "block", margin: "0 auto 8px" }} /> : null}
            <span className="brand-card-btn" style={{ background: card.btnBg || "transparent", color: card.btnColor, borderColor: card.btnBg || "transparent" }}>{card.btnText}</span>
          </div>
        </Link>
      ))}

      <style jsx>{`
        .brand-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; width: 100%; }
        .brand-cards :global(.brand-card) { display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid #B3D0EA; border-radius: 2px; overflow: hidden; text-decoration: none; color: inherit; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05); transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease; }
        .brand-cards :global(.brand-card:hover) { transform: translateY(-2px); border-color: #005099; box-shadow: 0 8px 20px rgba(0, 80, 153, 0.1); }
        .brand-cards :global(.brand-card:focus-visible) { outline: 3px solid #E6F0FA; outline-offset: 2px; border-color: #005099; }
        .brand-cards :global(.brand-card-media) { background: #005099; aspect-ratio: 16 / 3.8; display: flex; align-items: center; justify-content: center; padding: 6px 10px; overflow: hidden; border-radius: 0; }
        .brand-cards :global(.brand-card-img) { width: 100%; height: 100%; object-fit: contain; object-position: center; display: block; }
        .brand-cards :global(.brand-card-body) { padding: 10px 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; background: #005099; border-radius: 0; }
        .brand-cards :global(.brand-card-btn) { margin-top: 0; display: inline-flex; align-items: center; justify-content: center; min-height: 52px; width: 100%; padding: 14px 18px; border-radius: 10px; background: #FFFFFF; color: #111827; font-size: 24px; font-weight: 900; letter-spacing: 0.01em; text-align: center; border: 2px solid #FFFFFF; transition: background-color 160ms ease, border-color 160ms ease; }
        .brand-card:hover .brand-cards :global(.brand-card-btn) { filter: brightness(0.97); }
        @media (max-width: 980px) { .brand-cards { gap: 16px; max-width: none; } }
        @media (max-width: 700px) { .brand-cards { grid-template-columns: 1fr; overflow: clip; gap: 12px; } .brand-cards :global(.brand-card) { min-width: 0; overflow: clip; } .brand-cards :global(.brand-card-media) { padding: 8px 12px; height: 170px !important; aspect-ratio: auto !important; overflow: clip; } .brand-cards :global(.brand-card-img) { max-width: 100%; max-height: 100%; width: auto !important; height: 100% !important; object-fit: contain !important; } .brand-cards :global(.brand-card-btn) { min-height: 44px; font-size: 18px; padding: 10px 12px; } }
        @media (prefers-reduced-motion: reduce) { .brand-card, .brand-cards :global(.brand-card-btn) { transition: none; } .brand-cards :global(.brand-card:hover) { transform: none; } }
      `}</style>
    </div>
  );
}
