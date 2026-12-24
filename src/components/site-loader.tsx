"use client";

import { useEffect, useRef, useState } from "react";

const PHASES = [
  { min: 0, label: "Sistem başlatılıyor..." },
  { min: 22, label: "Stok ve makine verileri senkronize ediliyor..." },
  { min: 52, label: "Shima Seiki & Stoll modülleri yükleniyor..." },
  { min: 80, label: "Arayüz hazırlanıyor..." },
  { min: 100, label: "Hazır" },
];

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function SiteLoader() {
  const [progress, setProgress] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [status, setStatus] = useState(PHASES[0].label);
  const [statusFading, setStatusFading] = useState(false);
  const [gone, setGone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const phaseRef = useRef(-1);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Refresh/sonraki açılışlarda loader'ı tekrar gösterme: sadece ilk girişte.
    try {
      if (sessionStorage.getItem("nm_loader_done") === "1") {
        setProgress(100);
        setDisplayProgress(100);
        setHidden(true);
        setGone(true);
        return;
      }
    } catch {}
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
      // All stylesheets (including Next injected <style>/<link rel="stylesheet">) must be loaded.
      const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
      for (const link of links) {
        // If browser hasn't loaded it yet, sheet may be null or inaccessible in some cases.
        // A link that is still loading will not have fired load; rely on pageLoaded for those.
        if (!link.sheet) {
          // ignore disabled links
          if (link.media && link.media === "not all") continue;
          // if page not loaded yet, it's still pending
          if (!pageLoaded) return false;
        }
      }
      // Ensure at least one stylesheet exists (globals/styles injected) before finishing
      if (document.styleSheets.length === 0) return false;
      return true;
    };

    // Hard fallback only for true hangs (do not finish early while still loading)
    const hardFallback = window.setTimeout(() => { pageLoaded = true; fontsReady = true; }, 12000);
    // First-visit max: never keep the loader too long
    const maxFinish = window.setTimeout(() => {
      pageLoaded = true; fontsReady = true;
      try { sessionStorage.setItem("nm_loader_done", "1"); } catch {}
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
      const elapsed = Math.min(60, ts - last); // clamp big jumps (tab switch)
      last = ts;
      const step = (elapsed / duration) * 100;
      const domReady = document.readyState === "interactive" || document.readyState === "complete";
      const isPageReady = pageLoaded || document.readyState === "complete";
      const isFontsReady = fontsReady || (document as any).fonts?.status === "loaded" || !(document as any).fonts;
      const isStylesReady = stylesReady();
      // CSS + fonts + DOM hazır olmalı (görselleri beklemeden) - hızlı ama güvenli
      const canFinish = domReady && isFontsReady && isStylesReady;

      if (current >= 92 && !canFinish) {
        if (holdStartedAt === null) holdStartedAt = ts;
        // Safety: only after a real hang, finish anyway (fast but safe)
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
        try { sessionStorage.setItem("nm_loader_done", "1"); } catch {}
        // Give the browser a moment to paint styles before revealing the page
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
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  if (gone) return null;

  const easedWidth = Math.min(100, progress).toFixed(2);

  return (
    <div className={"nm-preloader" + (hidden ? " is-exiting" : "")} role="status" aria-live="polite" aria-label="Nezih Makina Yükleniyor">
      <div className="nm-bg-canvas" />
      <div className="nm-bg-grid" />
      <div className="nm-bg-ambient-glow" />
      <div className="nm-architectural-frame" aria-hidden="true">
        <span className="nm-frame-corner nm-corner-tl" />
        <span className="nm-frame-corner nm-corner-tr" />
        <span className="nm-frame-corner nm-corner-bl" />
        <span className="nm-frame-corner nm-corner-br" />
      </div>

      <div className="nm-preloader-inner">
        <div className="nm-emblem-stage">
          <svg className="nm-emblem-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="nm-sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#007dc0" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#7cc4ff" stopOpacity="1" />
              </linearGradient>
              <linearGradient id="nm-metalSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#d8ecff">
                  <animate attributeName="offset" values="-1; 2" dur="2.8s" repeatCount="indefinite" />
                </stop>
                <stop offset="50%" stopColor="#ffffff">
                  <animate attributeName="offset" values="-0.5; 2.5" dur="2.8s" repeatCount="indefinite" />
                </stop>
                <stop offset="100%" stopColor="#6bb8f5">
                  <animate attributeName="offset" values="0; 3" dur="2.8s" repeatCount="indefinite" />
                </stop>
              </linearGradient>
            </defs>
            <g className="nm-ring-outer">
              <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" strokeDasharray="10 8" />
              <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(0,125,192,0.35)" strokeWidth="1" strokeDasharray="40 24" />
            </g>
            <g className="nm-ring-middle">
              <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="6" strokeDasharray="2 10" />
              <circle cx="100" cy="100" r="66" fill="none" stroke="rgba(77,163,255,0.3)" strokeWidth="1.2" strokeDasharray="28 18 8 18" />
            </g>
            <g className="nm-ring-inner-sweep">
              <path d="M 100 44 A 56 56 0 0 1 156 100" fill="none" stroke="url(#nm-sweepGrad)" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 100 156 A 56 56 0 0 1 44 100" fill="none" stroke="rgba(0,125,192,0.45)" strokeWidth="2" strokeLinecap="round" />
            </g>
            <circle cx="100" cy="100" r="46" fill="rgba(9, 30, 66, 0.9)" stroke="rgba(77, 163, 255, 0.35)" strokeWidth="1.2" />
            <g transform="translate(0, 2)">
              <text x="100" y="109" textAnchor="middle" fontFamily="Inter, 'IBM Plex Sans', sans-serif" fontSize="32" fontWeight="800" letterSpacing="2" fill="url(#nm-metalSheen)">NM</text>
              <line x1="76" y1="119" x2="124" y2="119" stroke="#007dc0" strokeWidth="2" strokeLinecap="round" />
            </g>
          </svg>
          <div className="nm-laser-scanner" aria-hidden="true" />
        </div>

        <p className="nm-wordmark">NEZİH MAKİNA</p>
        <div className="nm-hairline-divider" />
        <p className="nm-subtitle">TRİKO TEKSTİL &amp; ENDÜSTRİYEL YEDEK PARÇA</p>

        <div className="nm-track-section">
          <div className="nm-progress-rail">
            <div className="nm-progress-fill" style={{ width: `${easedWidth}%` }}>
              <span className="nm-progress-head" />
            </div>
          </div>
          <div className="nm-telemetry-row">
            <div className="nm-status-wrap">
              <span className="nm-status-dot" aria-hidden="true" />
              <span className={"nm-status-text" + (statusFading ? " is-fading" : "")}>{status}</span>
            </div>
            <div className="nm-percent-counter" aria-label="Yükleme yüzdesi">
              <span>{displayProgress}</span><span className="nm-percent-symbol">%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="nm-legal-footer">NEZİH MAKİNA TRİKO TEKSTİL SAN. VE TİC. LTD. ŞTİ.</div>

      <style jsx>{`
        .nm-preloader{
          --nm-navy-abyss:#06132b; --nm-navy-deep:#091e42; --nm-navy-dark:#0b2659;
          --nm-steel-blue:#005099; --nm-accent-blue:#007dc0; --nm-accent-ice:#4da3ff;
          --nm-white:#ffffff; --nm-hairline-soft:rgba(255,255,255,0.06);
          --nm-text-muted:rgba(255,255,255,0.62); --nm-text-subtle:rgba(255,255,255,0.36);
          --nm-ease:cubic-bezier(0.22, 1, 0.36, 1);
          position:fixed; inset:0; z-index:99999;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          padding:2rem; padding-bottom:calc(2rem + env(safe-area-inset-bottom, 0px));
          min-height:100vh; min-height:100dvh;
          overflow:hidden;
          font-family:Inter,'IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
          color:var(--nm-white);
          background:var(--nm-navy-deep);
          -webkit-font-smoothing:antialiased;
          transition:transform .85s var(--nm-ease), opacity .75s var(--nm-ease);
          will-change:transform, opacity;
        }
        .nm-preloader.is-exiting{ opacity:0; transform:scale(1.06); pointer-events:none; }
        .nm-bg-canvas{
          position:absolute; inset:0; z-index:0;
          background:radial-gradient(circle at 50% 42%, var(--nm-navy-dark) 0%, var(--nm-navy-deep) 55%, var(--nm-navy-abyss) 100%);
        }
        .nm-bg-grid{
          position:absolute; inset:-60px; z-index:1; pointer-events:none;
          background-image:
            linear-gradient(to right, rgba(77,163,255,0.07) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(77,163,255,0.07) 1px, transparent 1px);
          background-size:48px 48px;
          mask-image:radial-gradient(circle at 50% 48%, rgba(0,0,0,0.95) 18%, rgba(0,0,0,0.12) 78%);
          -webkit-mask-image:radial-gradient(circle at 50% 48%, rgba(0,0,0,0.95) 18%, rgba(0,0,0,0.12) 78%);
          animation:nmGridDrift 14s linear infinite;
        }
        @keyframes nmGridDrift{ 0%{transform:translate3d(0,0,0);} 100%{transform:translate3d(48px,48px,0);} }
        .nm-bg-ambient-glow{
          position:absolute; top:50%; left:50%; width:560px; height:560px;
          transform:translate(-50%,-50%); z-index:2; pointer-events:none; border-radius:50%;
          background:radial-gradient(circle, rgba(0,125,192,0.28) 0%, rgba(0,80,153,0.14) 36%, rgba(9,30,66,0) 70%);
          animation:nmAmbientPulse 4.5s ease-in-out infinite;
        }
        @keyframes nmAmbientPulse{
          0%,100%{ transform:translate(-50%,-50%) scale(0.92); opacity:0.72; }
          50%{ transform:translate(-50%,-50%) scale(1.16); opacity:1; }
        }
        .nm-architectural-frame{
          position:absolute; inset:24px; z-index:5; pointer-events:none;
          border:1px solid var(--nm-hairline-soft);
        }
        .nm-frame-corner{ position:absolute; width:16px; height:16px; border-color:rgba(77,163,255,0.45); border-style:solid; border-width:0; }
        .nm-corner-tl{ top:-1px; left:-1px; border-top-width:2px; border-left-width:2px; }
        .nm-corner-tr{ top:-1px; right:-1px; border-top-width:2px; border-right-width:2px; }
        .nm-corner-bl{ bottom:-1px; left:-1px; border-bottom-width:2px; border-left-width:2px; }
        .nm-corner-br{ bottom:-1px; right:-1px; border-bottom-width:2px; border-right-width:2px; }

        .nm-preloader-inner{
          position:relative; z-index:10; width:100%; max-width:580px;
          display:flex; flex-direction:column; align-items:center; text-align:center;
        }
        .nm-emblem-stage{
          position:relative; width:176px; height:176px; margin-bottom:2rem;
          display:flex; align-items:center; justify-content:center;
        }
        .nm-emblem-svg{ width:100%; height:100%; overflow:visible; filter:drop-shadow(0 0 18px rgba(0,125,192,0.28)); }
        .nm-ring-outer{ transform-origin:100px 100px; animation:nmSpinCW 24s linear infinite; }
        .nm-ring-middle{ transform-origin:100px 100px; animation:nmSpinCCW 16s linear infinite; }
        .nm-ring-inner-sweep{ transform-origin:100px 100px; animation:nmSpinCW 2.4s linear infinite; }
        @keyframes nmSpinCW{ from{transform:rotate(0deg);} to{transform:rotate(360deg);} }
        @keyframes nmSpinCCW{ from{transform:rotate(360deg);} to{transform:rotate(0deg);} }
        .nm-laser-scanner{
          position:absolute; left:14%; right:14%; height:2px;
          background:linear-gradient(90deg, transparent 0%, rgba(77,163,255,0.9) 50%, transparent 100%);
          box-shadow:0 0 10px 1px rgba(0,125,192,0.9), 0 0 20px rgba(77,163,255,0.6);
          pointer-events:none; animation:nmScanVertical 2.8s ease-in-out infinite; opacity:0.85;
        }
        @keyframes nmScanVertical{
          0%{ top:18%; opacity:0; } 15%{ opacity:0.9; } 50%{ top:82%; opacity:0.95; } 85%{ opacity:0.9; } 100%{ top:18%; opacity:0; }
        }
        .nm-wordmark{
          font-size:clamp(1.75rem,4.5vw,2.95rem); font-weight:700; letter-spacing:0.24em; padding-left:0.24em;
          text-transform:uppercase; line-height:1.1;
          background:linear-gradient(105deg, rgba(255,255,255,0.88) 25%, #ffffff 45%, #7cc4ff 50%, #ffffff 55%, rgba(255,255,255,0.88) 75%);
          background-size:260% 100%; -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
          animation:nmWordmarkShimmer 3.8s ease-in-out infinite;
        }
        @keyframes nmWordmarkShimmer{ 0%{background-position:130% 0;} 100%{background-position:-130% 0;} }
        .nm-hairline-divider{
          width:100%; max-width:340px; height:1px; margin:1rem auto;
          background:linear-gradient(90deg, transparent 0%, rgba(0,125,192,0.6) 50%, transparent 100%);
        }
        .nm-subtitle{
          font-size:clamp(0.62rem,1.4vw,0.76rem); font-weight:500; letter-spacing:0.26em; padding-left:0.26em;
          text-transform:uppercase; color:var(--nm-text-muted); margin:0;
        }
        .nm-track-section{ width:100%; margin-top:2.75rem; }
        .nm-progress-rail{
          position:relative; width:100%; height:6px; border-radius:999px;
          background-color:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.08); overflow:visible;
        }
        .nm-progress-fill{
          position:relative; height:100%; width:0%; border-radius:999px; background-color:var(--nm-accent-blue);
          background-image:linear-gradient(-45deg, rgba(255,255,255,0.24) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.24) 50%, rgba(255,255,255,0.24) 75%, transparent 75%, transparent);
          background-size:20px 20px; box-shadow:0 0 14px rgba(0,125,192,0.75);
          animation:nmMoveStripes .75s linear infinite; transition:width .12s linear; will-change:width;
        }
        @keyframes nmMoveStripes{ 0%{background-position:0 0;} 100%{background-position:20px 0;} }
        .nm-progress-head{
          position:absolute; top:50%; right:-5px; width:10px; height:10px; transform:translateY(-50%);
          border-radius:50%; background-color:var(--nm-white);
          box-shadow:0 0 10px 2px var(--nm-accent-ice), 0 0 22px 5px rgba(0,125,192,0.85);
        }
        .nm-telemetry-row{ display:flex; align-items:center; justify-content:space-between; margin-top:1rem; gap:1rem; }
        .nm-status-wrap{ display:flex; align-items:center; gap:0.6rem; text-align:left; min-height:1.4em; }
        .nm-status-dot{
          width:7px; height:7px; flex-shrink:0; border-radius:50%; background-color:var(--nm-accent-ice);
          box-shadow:0 0 10px var(--nm-accent-ice); animation:nmDotBlink 1.1s ease-in-out infinite;
        }
        @keyframes nmDotBlink{ 0%,100%{opacity:1; transform:scale(1);} 50%{opacity:0.4; transform:scale(0.75);} }
        .nm-status-text{ font-size:0.74rem; font-weight:500; letter-spacing:0.08em; color:var(--nm-text-muted); transition:opacity .22s ease, transform .22s ease; }
        .nm-status-text.is-fading{ opacity:0; transform:translateY(-3px); }
        .nm-percent-counter{ font-size:clamp(1.6rem,3.6vw,2.3rem); font-weight:300; letter-spacing:0.03em; line-height:1; color:var(--nm-white); font-variant-numeric:tabular-nums; white-space:nowrap; }
        .nm-percent-symbol{ font-size:0.55em; font-weight:500; color:var(--nm-accent-ice); margin-left:2px; vertical-align:top; position:relative; top:0.18em; }
        .nm-legal-footer{
          position:absolute; bottom:38px; left:44px; z-index:30;
          font-size:0.62rem; font-weight:500; letter-spacing:0.18em; text-transform:uppercase; color:var(--nm-text-subtle);
          pointer-events:none;
        }
        @media (max-width:640px){
          .nm-architectural-frame{ inset:14px; }
          .nm-emblem-stage{ width:148px; height:148px; margin-bottom:1.5rem; }
          .nm-legal-footer{ bottom:28px; left:24px; font-size:0.54rem; max-width:80%; line-height:1.45; }
          .nm-status-text{ font-size:0.66rem; }
        }
      `}</style>
    </div>
  );
}
