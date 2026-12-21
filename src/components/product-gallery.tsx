"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Package, ZoomIn, X } from "lucide-react";
import { ProductBadgeOverlay } from "@/components/product-badge-overlay";
import { parseBadges } from "@/lib/badges";

export function ProductGallery({ images, name, badgesJson }: { images: string[]; name: string; badgesJson?: string | null }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const current = images[active];
  const badges = parseBadges(badgesJson);

  const openLightbox = () => { if (current) setLightbox(true); };
  const closeLightbox = () => setLightbox(false);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [lightbox]);

  return (
    <div className="pg">
      <div className="pg-main">
        {current ? (
<button type="button" className="pg-img-btn" onClick={openLightbox} aria-label="Görseli büyüt">
            <Image src={current} alt={name} fill sizes="(max-width: 980px) 100vw, 55vw" quality={90} priority className="pg-img" />
          </button>
        ) : (
          <div className="pg-placeholder" aria-hidden="true">
            <Package size={48} />
            <span>Görsel ekleniyor</span>
          </div>
        )}
        <ProductBadgeOverlay badges={badges} />
        {current && (
          <button type="button" className="pg-zoom-btn" aria-label="Görseli büyüt" onClick={openLightbox}>
            <ZoomIn size={18} />
          </button>
        )}
      </div>

      {lightbox && current && (
        <div className="pg-lightbox" role="dialog" aria-modal="true" aria-label={name} onClick={closeLightbox}>
          <button type="button" className="pg-lightbox-close" aria-label="Kapat" onClick={closeLightbox}><X size={20} /></button>
          <div className="pg-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current} alt={name} className="pg-lightbox-img" />
          </div>
        </div>
      )}
      {images.length > 1 && (
        <div className="pg-thumbs" role="tablist" aria-label="Ürün görselleri">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={`pg-thumb ${i === active ? "active" : ""}`}
              onClick={() => setActive(i)}
              aria-label={`Görsel ${i + 1}`}
            >
              <Image src={src} alt="" fill sizes="90px" className="pg-thumb-img" />
            </button>
          ))}
        </div>
      )}
      <style>{`
        .pg-main { position: relative; aspect-ratio: 1 / 1; width: 100%; max-height: min(72vh, 720px); background: linear-gradient(180deg, #FBFAF7 0%, #F1F0EC 100%); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; display:flex; align-items:center; justify-content:center; }
        .pg-img-btn { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: transparent; border: 0; padding: 0; cursor: zoom-in; }
        .pg-img { object-fit: contain !important; padding: 28px; transition: transform 260ms ease; transform-origin: center; }
        .pg-main:hover .pg-img { transform: scale(1.03); }
        .pg-zoom-btn { position: absolute; top: 12px; right: 12px; z-index: 4; width: 40px; height: 40px; border-radius: 10px; border: 1px solid rgba(24,25,24,0.12); background: rgba(255,255,255,0.92); color: #000; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
        .pg-zoom-btn:hover { background: #fff; transform: translateY(-1px); }
        .pg-lightbox { position: fixed; inset: 0; z-index: 200; background: rgba(18,19,18,0.82); display: flex; align-items: center; justify-content: center; padding: 24px; }
        .pg-lightbox-inner { position: relative; width: min(1200px, 96vw); height: min(88vh, 900px); display: flex; align-items: center; justify-content: center; }
        .pg-lightbox-img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 8px; background: #fff; }
        .pg-lightbox-close { position: absolute; top: 16px; right: 16px; width: 44px; height: 44px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; z-index: 2; }
        .pg-lightbox-close:hover { background: rgba(255,255,255,0.18); }
        .pg-placeholder { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: #8A8D87; background: linear-gradient(180deg, var(--bg-alt) 0%, var(--bg) 100%); }
        .pg-thumbs { display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
        .pg-thumb { position: relative; width: 84px; height: 68px; border-radius: 6px; overflow: hidden; border: 1px solid var(--line); background: var(--bg-alt); padding: 0; cursor: pointer; transition: border-color 160ms ease; }
        .pg-thumb:hover { border-color: var(--line-strong); }
        .pg-thumb.active { border: 2px solid var(--accent); }
        .pg-thumb-img { object-fit: cover; }
      `}</style>
    </div>
  );
}







