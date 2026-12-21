"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Slide = {
  eyebrow?: string;
  title: string;
  text?: string;
  href: string;
  button?: string;
  image?: string;
  imageAlt?: string;
  buttonColor?: string;
  buttonBg?: string;
  buttonSize?: string;
};

const DEFAULT_SLIDES: Slide[] = [
  {
    eyebrow: "Shıma Seıkı",
    title: "Shıma Seıkı Yedek Parçaları",
    text: "Shıma Seıkı örme makineleri için uyumlu yedek parçaları hızlı ve güvenilir şekilde tedarik edin.",
    href: "/urunler?grup=shima-yedek-parcalari",
    button: "Shıma Parçalarını Gör",
    image: "/uploads/hero-slide-shima.jpg",
    imageAlt: "Shıma Seıkı yedek parçaları",
  },
  {
    eyebrow: "Stoll",
    title: "Stoll Yedek Parçaları",
    text: "Stoll makineleri için ihtiyacınız olan yedek parçaları stoktan, uygun fiyatla bulun.",
    href: "/urunler?grup=stoll-yedek-parcalari",
    button: "Stoll Parçalarını Gör",
    image: "/uploads/hero-slide-3.jpg",
    imageAlt: "Stoll yedek parçaları",
  },
  {
    eyebrow: "Nezih Makina",
    title: "Shıma & Stoll İçin Tek Adres",
    text: "Makineler ve yedek parçalar için doğru ürünü bulun, hızlı teklif alın.",
    href: "/urunler",
    button: "Tüm Ürünleri İncele",
    image: "/uploads/hero-fallback.jpeg",
    imageAlt: "Nezih Makina ürünleri",
  },
];

const FONT_MAP: Record<string, string> = {
  inter: 'Inter, ui-sans-serif, system-ui, sans-serif',
  poppins: 'Poppins, ui-sans-serif, system-ui, sans-serif',
  montserrat: 'Montserrat, ui-sans-serif, system-ui, sans-serif',
  roboto: 'Roboto, ui-sans-serif, system-ui, sans-serif',
  opensans: '"Open Sans", ui-sans-serif, system-ui, sans-serif',
  lato: 'Lato, ui-sans-serif, system-ui, sans-serif',
  nunito: 'Nunito, ui-sans-serif, system-ui, sans-serif',
  raleway: 'Raleway, ui-sans-serif, system-ui, sans-serif',
  playfair: '"Playfair Display", Georgia, serif',
  merriweather: 'Merriweather, Georgia, serif',
  oswald: 'Oswald, ui-sans-serif, system-ui, sans-serif',
  bebas: '"Bebas Neue", ui-sans-serif, system-ui, sans-serif',
  ubuntu: 'Ubuntu, ui-sans-serif, system-ui, sans-serif',
  manrope: 'Manrope, ui-sans-serif, system-ui, sans-serif',
  dmsans: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
  sourcesans: '"Source Sans 3", ui-sans-serif, system-ui, sans-serif',
};

function btnSizePx(size?: string) {
  if (size === "sm") return "13px";
  if (size === "md") return "16px";
  if (size === "lg") return "18px";
  if (size === "xl") return "21px";
  return "15px";
}

export function HeroSlider({
  slides,
  intervalSec = 5,
  direction = "left",
  fontKey = "",
  titleColor = "",
  textColor = "",
  bg = "",
}: {
  slides?: Slide[];
  intervalSec?: number;
  direction?: "left" | "right";
  fontKey?: string;
  titleColor?: string;
  textColor?: string;
  bg?: string;
}) {
  const source = (slides && slides.length > 0 ? slides : DEFAULT_SLIDES).map((s) => ({
    eyebrow: s.eyebrow || "",
    title: s.title || "",
    text: s.text || "",
    href: s.href || "/urunler",
    button: s.button || "İncele",
    image: s.image || "",
    imageAlt: s.imageAlt || "",
    buttonColor: s.buttonColor || "",
    buttonBg: s.buttonBg || "",
    buttonSize: s.buttonSize || "",
  }));
  const N = source.length;
  const [pos, setPos] = useState(N);
  const [anim, setAnim] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  useEffect(() => {
    if (reduceMotion || N <= 1) return;
    const ms = Math.min(15000, Math.max(1000, intervalSec * 1000));
    const id = window.setInterval(() => {
      setPos((p) => p + (direction === "right" ? -1 : 1));
    }, ms);
    return () => window.clearInterval(id);
  }, [reduceMotion, N, intervalSec, direction]);

  useEffect(() => {
    if (N <= 0) return;
    if (pos === 0) {
      const t = window.setTimeout(() => {
        setAnim(false);
        setPos(N);
        requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
      }, 520);
      return () => window.clearTimeout(t);
    }
    if (pos === N * 2) {
      const t = window.setTimeout(() => {
        setAnim(false);
        setPos(N);
        requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true)));
      }, 520);
      return () => window.clearTimeout(t);
    }
  }, [pos, N]);

  const active = ((pos % N) + N) % N;
  const goNext = () => setPos((p) => p + 1);
  const goPrev = () => setPos((p) => p - 1);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
    if (e.key === "ArrowRight") { e.preventDefault(); goNext(); }
  };

  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; touchEndX.current = null; };
  const onTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const onTouchEnd = () => {
    if (touchStartX.current == null || touchEndX.current == null) return;
    const delta = touchStartX.current - touchEndX.current;
    if (Math.abs(delta) > 40) { if (delta > 0) goNext(); else goPrev(); }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const doubled = [...source, ...source];
  const fontFamily = fontKey && FONT_MAP[fontKey] ? FONT_MAP[fontKey] : undefined;

  return (
    <section
      className="hero-slider"
      aria-label="Öne çıkanlar"
      aria-roledescription="carousel"
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      tabIndex={0}
      style={{ ...(fontFamily ? { fontFamily } : {}), ...(bg ? { background: bg } : {}) } as React.CSSProperties}
    >
      <div className="hero-slider-viewport">
        <div
          className="hero-slider-track"
          style={{
            transform: `translateX(-${pos * 100}%)`,
            transition: (reduceMotion || !anim) ? "none" : "transform 500ms ease",
          }}
        >
          {doubled.map((s, i) => (
            <div
              key={`${s.title}-${i}`}
              className="hero-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${(i % N) + 1} / ${N}`}
              aria-hidden={(i % N) !== active}
            >
              <div className="container hero-slide-inner">
                <div className="hero-slide-copy">
                  {s.eyebrow ? <p className="hero-slide-eyebrow">{s.eyebrow}</p> : null}
                  <h1 className="hero-slide-title" style={titleColor ? { color: titleColor } : undefined}>{s.title}</h1>
                  {s.text ? <p className="hero-slide-text" style={textColor ? { color: textColor } : undefined}>{s.text}</p> : null}
                </div>
                <div className="hero-slide-media" aria-hidden={!s.image}>
                  {s.image ? (
                    <img
                      src={s.image}
                      alt={s.imageAlt || ""}
                      className="hero-slide-img"
                      loading={i === N ? "eager" : "lazy"}
                      fetchPriority={i === N ? "high" : "auto"}
                      decoding="async"
                    />
                  ) : (
                    <div className="hero-slide-fallback" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {N > 1 && (
        <>
          <button type="button" className="hero-slider-nav prev" onClick={goPrev} aria-label="Önceki slayt">
            <ChevronLeft size={22} />
          </button>
          <button type="button" className="hero-slider-nav next" onClick={goNext} aria-label="Sonraki slayt">
            <ChevronRight size={22} />
          </button>
          <div className="hero-slider-dots" aria-label="Slayt seçimi">
            {source.map((s, i) => (
              <button
                key={`${s.title}-${i}`}
                type="button"
                className={`hero-slider-dot ${i === active ? "active" : ""}`}
                aria-label={`Slayt ${i + 1}`}
                aria-pressed={i === active}
                onClick={() => { setAnim(true); setPos(N + i); }}
              />
            ))}
          </div>
        </>
      )}

      <style jsx>{`
        .hero-slider { position: relative; background: linear-gradient(135deg, #005099 0%, #003D75 100%); color: #fff; overflow: clip; outline: none; max-width: 100%; }
        .hero-slider:focus-visible { box-shadow: inset 0 0 0 3px rgba(255,255,255,0.7); }
        .hero-slider-viewport { overflow: clip; width: 100%; }
        .hero-slider-track { display: flex; width: 100%; will-change: transform; }
        .hero-slide { min-width: 100%; flex: 0 0 100%; }
        .hero-slide-inner { min-height: 340px; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 28px; align-items: center; padding-top: 24px; padding-bottom: 44px; }
        .hero-slide-copy { max-width: 680px; padding: 10px 0; }
        .hero-slide-eyebrow { margin: 0 0 14px; font-size: 13px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.82); }
        .hero-slide-title { margin: 0; font-size: clamp(30px, 4.2vw, 52px); line-height: 1.12; font-weight: 800; letter-spacing: -0.02em; color: #FFFFFF; }
        .hero-slide-text { margin: 18px 0 0; font-size: 18px; line-height: 1.7; color: rgba(255,255,255,0.9); max-width: 600px; }
        .hero-slide-media { height: 340px; display: flex; align-items: center; justify-content: center; margin-top: 16px; }
        .hero-slide-img { width: 100%; height: 100%; object-fit: cover; border-radius: 14px; background: rgba(255,255,255,0.08); box-shadow: 0 10px 30px rgba(0,0,0,0.18); }
        .hero-slide-fallback { width: 100%; height: 100%; min-height: 220px; border-radius: 14px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); }
        .hero-slider-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 46px; height: 46px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.35); background: rgba(0,0,0,0.18); color: #fff; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; z-index: 2; }
        .hero-slider-nav:hover { background: rgba(0,0,0,0.32); }
        .hero-slider-nav:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 2px; }
        .hero-slider-nav.prev { left: 16px; }
        .hero-slider-nav.next { right: 16px; }
        .hero-slider-dots { position: absolute; left: 0; right: 0; bottom: 16px; display: flex; justify-content: center; gap: 10px; z-index: 2; }
        .hero-slider-dot { width: 10px; height: 10px; border-radius: 999px; border: 0; background: rgba(255,255,255,0.45); padding: 0; cursor: pointer; }
        .hero-slider-dot.active { background: #FFFFFF; width: 28px; }
        .hero-slider-dot:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 2px; }
        @media (max-width: 980px) {
          .hero-slide-inner { grid-template-columns: 1fr; min-height: 300px; padding-top: 20px; padding-bottom: 52px; }
          .hero-slide-media { height: 260px; order: -1; }
        }
        @media (max-width: 640px) {
          .hero-slide-inner { min-height: auto; gap: 14px; padding-top: 16px; padding-bottom: 44px; align-items: start; }
          .hero-slide-copy { padding: 0 8px; text-align: center; margin: 0 auto; }
          .hero-slide-media { height: 230px; order: -1; margin-top: 0; }
          .hero-slide-img { width: 100%; height: 100%; object-fit: cover; object-position: center; background: transparent; }
          .hero-slide-title { font-size: clamp(28px, 7.5vw, 40px); line-height: 1.2; text-align: center; }
          .hero-slide-text { font-size: 16px; line-height: 1.65; margin-top: 12px; text-align: center; margin-left: auto; margin-right: auto; }
          .hero-slide-eyebrow { margin-bottom: 10px; text-align: center; font-size: 12px; }
          .hero-slider-nav { width: 40px; height: 40px; }
          .hero-slider-nav.prev { left: 10px; }
          .hero-slider-nav.next { right: 10px; }
        }
      `}</style>
    </section>
  );
}
