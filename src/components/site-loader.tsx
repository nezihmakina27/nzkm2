"use client";

import { useEffect, useRef, useState } from "react";

const PHASES = [
  { min: 0, label: "Yükleniyor..." },
  { min: 30, label: "Varlıklar hazırlanıyor..." },
  { min: 60, label: "Bileşenler başlatılıyor..." },
  { min: 85, label: "Neredeyse hazır..." },
  { min: 100, label: "Hazır" },
];

export function SiteLoader({ imageUrl = "", topText = "NEZİH MAKİNA • SİSTEM YÜKLENİYOR", subtitleText = "DÜZ ÖRME MAKİNELERİ VE ORİJİNAL YEDEK PARÇALAR • SHIMA SEIKI & STOLL YETKİLİ TEKNİK SERVİS VE TEDARİK" }: { imageUrl?: string; topText?: string; subtitleText?: string }) {
  const [progress, setProgress] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [status, setStatus] = useState(PHASES[0].label);
  const [statusFading, setStatusFading] = useState(false);
  const [gone, setGone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [imgMissing, setImgMissing] = useState(false);
  const phaseRef = useRef(-1);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let pageLoaded = typeof document !== "undefined" && document.readyState === "complete";
    let fontsReady = false;
    const markReady = () => { pageLoaded = true; };
    const markFonts = () => { fontsReady = true; };

    const onReadyState = () => { if (document.readyState === "complete") pageLoaded = true; };
    if (!pageLoaded) {
      window.addEventListener("load", markReady, { once: true });
      document.addEventListener("readystatechange", onReadyState);
    }
    const fonts = (document as any).fonts;
    if (fonts?.ready) {
      fonts.ready.then(markFonts).catch(markFonts);
    } else {
      fontsReady = true;
    }

    const stylesReady = () => {
      const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
      for (const link of links) {
        if (!link.sheet) {
          if (link.media && link.media === "not all") continue;
          if (!pageLoaded) return false;
        }
      }
      if (document.styleSheets.length === 0) return false;
      return true;
    };

    const hardFallback = window.setTimeout(() => { pageLoaded = true; fontsReady = true; }, 12000);
    const maxFinish = window.setTimeout(() => {
      pageLoaded = true; fontsReady = true;
      setProgress(100); setDisplayProgress(100); setStatus("Hazır");
      window.setTimeout(() => setHidden(true), 80);
      window.setTimeout(() => setGone(true), 380);
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
    }, 2200);

    let current = 0;
    let rafId: number | null = null;
    let last: number | null = null;
    let holdStartedAt: number | null = null;
    const duration = 1800;

    const updatePhase = (percent: number) => {
      let targetIndex = 0;
      for (let i = PHASES.length - 1; i >= 0; i--) {
        if (percent >= PHASES[i].min) { targetIndex = i; break; }
      }
      if (targetIndex === phaseRef.current) return;
      phaseRef.current = targetIndex;
      setStatusFading(true);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setStatus(PHASES[targetIndex].label);
        setStatusFading(false);
      }, 150);
    };

    const tick = (ts: number) => {
      if (last === null) { last = ts; rafId = window.requestAnimationFrame(tick); return; }
      const elapsed = Math.min(60, ts - last);
      last = ts;
      const step = (elapsed / duration) * 100;
      const domReady = document.readyState === "interactive" || document.readyState === "complete";
      const isFontsReady = fontsReady || (document as any).fonts?.status === "loaded" || !(document as any).fonts;
      const isStylesReady = stylesReady();
      const canFinish = domReady && isFontsReady && isStylesReady;

      if (current >= 92 && !canFinish) {
        if (holdStartedAt === null) holdStartedAt = ts;
        if (ts - holdStartedAt > 3000) {
          current = Math.min(100, current + step * 1.2);
        } else {
          current = 92;
        }
      } else {
        current = Math.min(100, current + step * (current < 70 ? 1.2 : current < 90 ? 0.8 : 0.6));
      }
      const shown = Math.round(current);
      setProgress(current);
      setDisplayProgress(shown);
      updatePhase(shown);

      if (current >= 100) {
        window.setTimeout(() => setHidden(true), 120);
        window.setTimeout(() => setGone(true), 420);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("load", markReady);
      document.removeEventListener("readystatechange", onReadyState);
      window.clearTimeout(hardFallback);
      window.clearTimeout(maxFinish);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  if (gone) return null;

  const easedWidth = Math.min(100, progress).toFixed(2);
  const imgSrc = String(imageUrl || "").trim();

  return (
    <div className={"nm-preloader" + (hidden ? " is-exiting" : "")} role="status" aria-live="polite" aria-label="Nezih Makina Yükleniyor">
      <div className="nm-cad-grid" aria-hidden="true" />
      <div className="nm-blueprint-frame" aria-hidden="true">
        <span className="nm-corner nm-corner-tl" />
        <span className="nm-corner nm-corner-tr" />
        <span className="nm-corner nm-corner-bl" />
        <span className="nm-corner nm-corner-br" />
      </div>

      <div className="nm-viewport">
        <div className="nm-top-bar">
          <div className="nm-top-pill">{topText}</div>
        </div>

        <div className="nm-stage">
          <div className="nm-emblem-wrap">
            <svg className="nm-caliper-svg" viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <linearGradient id="nmArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0B2659" />
                  <stop offset="100%" stopColor="#007DC0" />
                </linearGradient>
              </defs>
              <circle cx="130" cy="130" r="124" fill="none" stroke="#CBD5E1" strokeWidth="1" opacity="0.9" />
              <circle cx="130" cy="130" r="118" fill="none" stroke="#E2E8F0" strokeWidth="1" />
              <g className="nm-dashed-spin">
                <circle cx="130" cy="130" r="108" fill="none" stroke="#0B2659" strokeWidth="1.2" strokeDasharray="2 7" opacity="0.55" />
              </g>
              <g className="nm-arc-spin">
                <path d="M 130 14 A 116 116 0 0 1 246 130" fill="none" stroke="url(#nmArcGrad)" strokeWidth="3" strokeLinecap="round" />
                <path d="M 130 246 A 116 116 0 0 1 14 130" fill="none" stroke="#005099" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
                <circle cx="130" cy="14" r="3.5" fill="#007DC0" />
                <circle cx="246" cy="130" r="2.5" fill="#0B2659" opacity="0.7" />
                <circle cx="130" cy="246" r="3.5" fill="#005099" />
                <circle cx="14" cy="130" r="2.5" fill="#0B2659" opacity="0.7" />
              </g>
              <g stroke="#0B2659" strokeWidth="1" opacity="0.35">
                <line x1="130" y1="2" x2="130" y2="10" />
                <line x1="130" y1="250" x2="130" y2="258" />
                <line x1="2" y1="130" x2="10" y2="130" />
                <line x1="250" y1="130" x2="258" y2="130" />
              </g>
            </svg>

            <div className={"nm-logo-holder" + (imgMissing || !imgSrc ? " is-missing" : "")}>
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt="Nezih Makina Logosu"
                  onError={() => setImgMissing(true)}
                  onLoad={() => setImgMissing(false)}
                />
              ) : null}
              <div className="nm-logo-empty-note">
                <div style={{ fontSize: 22, marginBottom: 8, color: "#0B2659" }}>NM</div>
                <div>Yükleme logosu</div>
                <div style={{ marginTop: 4, fontWeight: 500, opacity: 0.85 }}>Admin ayarlardan ekleyin</div>
              </div>
            </div>
          </div>

          <div className="nm-progress-block">
            <div className="nm-pct-counter"><span>{displayProgress}</span>%</div>
            <div className="nm-rail-track" aria-label="Yükleme ilerlemesi">
              <div className="nm-rail-fill" style={{ width: `${easedWidth}%` }} />
            </div>
            <div className="nm-status-row">
              <span className="nm-status-dot" aria-hidden="true" />
              <span className={"nm-status-text" + (statusFading ? " is-fading" : "")}>{status}</span>
            </div>
            <div className="nm-subtitle">{subtitleText}</div>
          </div>
        </div>

        <div className="nm-bottom-bar" aria-label="Sistem bilgileri">
          <span className="nm-meta-pill"><span className="nm-meta-dot" />Sistem başlatılıyor</span>
          <span className="nm-meta-pill"><span className="nm-meta-dot nm-meta-dot-delay" />Güvenli bağlantı</span>
        </div>
      </div>

      <style jsx>{`
        .nm-preloader{
          --bg-center:#FFFFFF; --bg-mid:#F1F5F9; --bg-edge:#E2E8F0;
          --navy:#0B2659; --navy-dark:#091E42; --blue:#005099; --accent:#007DC0;
          --line:#CBD5E1; --line-soft:rgba(11,38,89,0.055); --muted:#526277;
          --ease:cubic-bezier(0.22, 1, 0.36, 1);
          position:fixed; inset:0; z-index:99999; overflow:hidden;
          color:var(--navy-dark);
          background:radial-gradient(circle at 50% 45%, var(--bg-center) 0%, var(--bg-mid) 56%, var(--bg-edge) 100%);
          font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
          -webkit-font-smoothing:antialiased;
          transition:transform .85s var(--ease), opacity .75s var(--ease);
          will-change:transform, opacity;
        }
        .nm-preloader.is-exiting{ opacity:0; transform:scale(1.04); pointer-events:none; }
        .nm-cad-grid{
          position:absolute; inset:0; pointer-events:none; z-index:0;
          background-image:
            linear-gradient(to right, var(--line-soft) 1px, transparent 1px),
            linear-gradient(to bottom, var(--line-soft) 1px, transparent 1px),
            linear-gradient(to right, rgba(11,38,89,0.025) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(11,38,89,0.025) 1px, transparent 1px);
          background-size:96px 96px, 96px 96px, 24px 24px, 24px 24px;
          mask-image:radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 10%, transparent 78%);
          -webkit-mask-image:radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 10%, transparent 78%);
        }
        .nm-blueprint-frame{
          position:absolute; inset:clamp(12px,2.2vw,24px); pointer-events:none; z-index:0;
          border:1px solid rgba(203,213,225,0.72);
        }
        .nm-corner{ position:absolute; width:24px; height:24px; border-color:var(--navy); border-style:solid; opacity:0.78; }
        .nm-corner-tl{ top:-1px; left:-1px; border-width:2px 0 0 2px; }
        .nm-corner-tr{ top:-1px; right:-1px; border-width:2px 2px 0 0; }
        .nm-corner-bl{ bottom:-1px; left:-1px; border-width:0 0 2px 2px; }
        .nm-corner-br{ bottom:-1px; right:-1px; border-width:0 2px 2px 0; }
        .nm-viewport{
          position:relative; z-index:1; height:100dvh; width:100%;
          display:flex; flex-direction:column; justify-content:space-between;
          padding:clamp(22px,3.6vw,40px) clamp(24px,4vw,52px);
        }
        .nm-top-bar{ display:flex; align-items:center; justify-content:center; text-align:center; font-size:clamp(9.5px,1.15vw,11px); font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:var(--navy); }
        .nm-top-pill{ display:inline-flex; align-items:center; gap:10px; padding:6px 16px; background:rgba(255,255,255,0.85); border:1px solid var(--line); border-radius:999px; box-shadow:0 2px 10px rgba(11,38,89,0.05); }
        .nm-stage{ display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; margin:auto 0; width:100%; }
        .nm-emblem-wrap{ position:relative; width:clamp(192px,28vw,254px); height:clamp(192px,28vw,254px); display:flex; align-items:center; justify-content:center; margin-bottom:clamp(18px,2.8vw,26px); }
        .nm-caliper-svg{ position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
        .nm-arc-spin{ transform-origin:130px 130px; animation:nmSpinCW 8.5s linear infinite; }
        .nm-dashed-spin{ transform-origin:130px 130px; animation:nmSpinCCW 22s linear infinite; }
        @keyframes nmSpinCW{ from{transform:rotate(0deg);} to{transform:rotate(360deg);} }
        @keyframes nmSpinCCW{ from{transform:rotate(360deg);} to{transform:rotate(0deg);} }
        .nm-logo-holder{
          position:relative; width:74%; height:74%; border-radius:50%; overflow:hidden;
          background:radial-gradient(circle at 35% 30%, #FFFFFF 0%, #EDF2F7 100%);
          border:2px solid #CBD5E1;
          box-shadow:0 18px 42px rgba(11,38,89,0.14), 0 3px 10px rgba(11,38,89,0.08), inset 0 0 0 2px rgba(255,255,255,0.9);
          animation:nmBreathe 3.4s ease-in-out infinite;
        }
        @keyframes nmBreathe{
          0%,100%{ transform:scale(1); box-shadow:0 18px 42px rgba(11,38,89,0.14), 0 3px 10px rgba(11,38,89,0.08); }
          50%{ transform:scale(1.018); box-shadow:0 22px 50px rgba(11,38,89,0.2), 0 6px 16px rgba(0,125,192,0.14); }
        }
        .nm-logo-holder img{ width:100%; height:100%; object-fit:contain; object-position:center; display:block; padding:8%; user-select:none; -webkit-user-drag:none; }
        .nm-logo-empty-note{ position:absolute; inset:0; display:none; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:18px; font-size:11px; font-weight:600; color:var(--muted); background:#FFFFFF; }
        .nm-logo-holder.is-missing .nm-logo-empty-note{ display:flex; }
        .nm-logo-holder.is-missing img{ display:none; }
        .nm-progress-block{ width:100%; max-width:460px; display:flex; flex-direction:column; align-items:center; }
        .nm-pct-counter{ font-size:clamp(32px,5vw,44px); font-weight:800; letter-spacing:-0.02em; color:var(--navy); font-variant-numeric:tabular-nums; line-height:1; margin-bottom:14px; }
        .nm-rail-track{ position:relative; width:100%; height:6px; background:#E2E8F0; border-radius:999px; border:1px solid #CBD5E1; overflow:hidden; box-shadow:inset 0 1px 2px rgba(11,38,89,0.08); }
        .nm-rail-fill{ position:relative; height:100%; width:0%; border-radius:999px; background:linear-gradient(90deg, var(--navy) 0%, var(--blue) 55%, var(--accent) 100%); transition:width 0.08s linear; }
        .nm-rail-fill::after{ content:""; position:absolute; inset:0; background:linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%); transform:translateX(-100%); animation:nmShimmer 1.4s ease-in-out infinite; }
        @keyframes nmShimmer{ 100%{ transform:translateX(100%); } }
        .nm-status-row{ margin-top:14px; display:inline-flex; align-items:center; justify-content:center; gap:9px; font-size:clamp(12.5px,1.5vw,13.5px); font-weight:600; color:var(--navy-dark); min-height:22px; }
        .nm-status-dot{ width:8px; height:8px; border-radius:50%; background:var(--accent); box-shadow:0 0 0 0 rgba(0,125,192,0.55); animation:nmPulse 1.6s infinite; flex-shrink:0; }
        @keyframes nmPulse{ 0%{ box-shadow:0 0 0 0 rgba(0,125,192,0.55);} 70%{ box-shadow:0 0 0 7px rgba(0,125,192,0);} 100%{ box-shadow:0 0 0 0 rgba(0,125,192,0);} }
        .nm-status-text{ transition:opacity 0.2s ease; }
        .nm-status-text.is-fading{ opacity:0.2; }
        .nm-subtitle{ margin-top:8px; font-size:clamp(9.5px,1.15vw,11px); font-weight:600; letter-spacing:0.12em; text-transform:uppercase; color:var(--muted); line-height:1.5; }
        .nm-bottom-bar{ display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; font-size:10.5px; font-weight:600; color:var(--muted); letter-spacing:0.06em; text-transform:uppercase; }
        .nm-meta-pill{ display:inline-flex; align-items:center; gap:7px; }
        .nm-meta-dot{ width:6px; height:6px; border-radius:50%; background:var(--accent); box-shadow:0 0 0 3px rgba(0,125,192,0.12); }
        .nm-meta-dot-delay{ background:#0B2659; box-shadow:0 0 0 3px rgba(11,38,89,0.08); }
        @media (max-width:640px){
          .nm-viewport{ padding:20px 18px; }
          .nm-emblem-wrap{ width:200px; height:200px; }
          .nm-bottom-bar{ justify-content:center; text-align:center; }
        }
        @media (prefers-reduced-motion: reduce){
          .nm-arc-spin, .nm-dashed-spin, .nm-logo-holder, .nm-rail-fill::after, .nm-status-dot{ animation:none !important; }
        }
      `}</style>
    </div>
  );
}
