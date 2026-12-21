"use client";

import { useEffect, useRef, useState } from "react";

const STAGES = [
  { threshold: 0, text: "Sistem hazırlanıyor..." },
  { threshold: 25, text: "Stok ve ürün kataloğu yükleniyor..." },
  { threshold: 58, text: "Shima Seiki & Stoll yedek parça verileri senkronize ediliyor..." },
  { threshold: 100, text: "Hoş geldiniz." },
];

const NEEDLES = Array.from({ length: 19 });

export function SiteLoader() {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState(STAGES[0].text);
  const [gone, setGone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);
  const stageRef = useRef(0);

  useEffect(() => {
    // Sayfa/CSS tam yüklenene kadar loader kalsın, sonra açılsın.
    let ready = typeof document !== "undefined" && document.readyState === "complete";
    let fontsReady = false;
    const markReady = () => { ready = true; };
    const markFonts = () => { fontsReady = true; };

    if (!ready) window.addEventListener("load", markReady, { once: true });
    // DOM hazır + stiller parse edildiğinde de hazır say (load beklemeden takılmasın)
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        // CSS/fontlar için küçük güvenlik; asıl geçiş aşağıdaki kontrolle
      }, { once: true });
    }
    const fonts = (document as any).fonts;
    if (fonts?.ready) {
      fonts.ready.then(markFonts).catch(markFonts);
    } else {
      fontsReady = true;
    }

    let current = 0;
    stageRef.current = 0;
    const tick = () => {
      const inc = current < 30 ? 1.8 : current < 70 ? 1.4 : current < 90 ? 0.7 : 0.35;
      // %92'de bekle: sayfa yükü + fontlar hazır olmadan bitirme
      if (current >= 92 && !(ready && fontsReady)) {
        current = 92;
      } else {
        current = Math.min(100, current + inc);
      }
      const shown = Math.floor(current);
      setProgress(current);
      for (let i = STAGES.length - 1; i >= 0; i--) {
        if (shown >= STAGES[i].threshold) {
          if (stageRef.current !== i) {
            stageRef.current = i;
            setStatus(STAGES[i].text);
          }
          break;
        }
      }
      if (current >= 100) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setPaused(true);
        window.setTimeout(() => setHidden(true), 450);
        window.setTimeout(() => setGone(true), 1000);
      }
    };
    timerRef.current = window.setInterval(tick, 40);
    return () => {
      window.removeEventListener("load", markReady);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  if (gone) return null;

  return (
    <div className={"nm-site-loader" + (hidden ? " is-hidden" : "")} aria-label="Yükleniyor" role="status">
      <header className="nm-sl-top">
        <div className="nm-sl-topline" />
      </header>

      <main className="nm-sl-main">
        <div className="nm-sl-brand">
          <h1 className="nm-sl-title">NEZİH MAKİNA</h1>
          <div className="nm-sl-rule" />
          <p className="nm-sl-sub">TRİKO TEKSTİL SAN. VE TİC. LTD. ŞTİ.</p>
        </div>

        <div className={"nm-sl-needles" + (paused ? " is-paused" : "")} aria-hidden="true">
          {NEEDLES.map((_, i) => (
            <span key={i} className="nm-sl-needle" style={{ animationDelay: `${(i * 0.085).toFixed(3)}s` }} />
          ))}
        </div>

        <div className="nm-sl-progress">
          <div className="nm-sl-row">
            <span className="nm-sl-status">{status}</span>
            <span className="nm-sl-percent">%{Math.floor(progress)}</span>
          </div>
          <div className="nm-sl-track">
            <div className="nm-sl-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className={"nm-sl-done" + (progress >= 100 ? " show" : "")}>
          <svg className="nm-sl-check" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 13l4 4L19 7" />
          </svg>
          <span>Siteye Giriş Yapıldı</span>
        </div>
      </main>

      <footer className="nm-sl-foot">
        <div className="nm-sl-partners">
          <span>SHIMA SEIKI</span><span className="nm-sl-dot">•</span>
          <span>STOLL</span><span className="nm-sl-dot">•</span>
          <span>GROZ-BECKERT</span><span className="nm-sl-dot">•</span>
          <span>SUGIURA</span><span className="nm-sl-dot">•</span>
          <span>KERN-LIEBERS</span>
        </div>
      </footer>

      <style jsx>{`
        .nm-site-loader{
          position:fixed; inset:0; z-index:99999;
          display:flex; flex-direction:column; justify-content:space-between;
          min-height:100vh; overflow:hidden;
          background:linear-gradient(145deg,#0b2659 0%,#1a3258 100%);
          color:#fff; font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;
          -webkit-font-smoothing:antialiased;
          transition:opacity .55s ease, visibility .55s ease;
          opacity:1; visibility:visible;
        }
        .nm-site-loader.is-hidden{ opacity:0; visibility:hidden; pointer-events:none; }
        .nm-sl-top{ width:100%; height:72px; display:flex; align-items:center; justify-content:center; padding:0 24px; }
        .nm-sl-topline{ width:32px; height:1px; background:rgba(255,255,255,0.15); }
        .nm-sl-main{ width:100%; max-width:42rem; margin:0 auto; padding:0 24px; display:flex; flex-direction:column; align-items:center; text-align:center; }
        .nm-sl-brand{ margin-bottom:48px; }
        .nm-sl-title{
          margin:0;
          font-size:clamp(30px,6vw,60px);
          font-weight:300;
          letter-spacing:0.34em;
          line-height:1.15;
          text-transform:uppercase;
          color:#fff;
          padding-left:0.34em;
        }
        .nm-sl-rule{ width:64px; height:1px; background:#007dc0; margin:20px auto; opacity:.8; }
        .nm-sl-sub{
          margin:0;
          font-size:clamp(10px,1.6vw,12px);
          font-weight:500;
          letter-spacing:0.28em;
          text-transform:uppercase;
          color:rgba(255,255,255,0.75);
          padding-left:0.28em;
        }
        .nm-sl-needles{ display:flex; align-items:center; justify-content:center; gap:6px; height:48px; margin-bottom:48px; }
        .nm-sl-needle{
          width:2px; height:20px; border-radius:1px;
          background:linear-gradient(to bottom,#007dc0,#ffffff);
          animation:nmNeedle 1.35s cubic-bezier(0.45,0.05,0.55,0.95) infinite;
        }
        .nm-sl-needles.is-paused .nm-sl-needle{
          animation-play-state:paused; opacity:.9; transform:translateY(0); height:18px; transition:all .5s ease;
        }
        @keyframes nmNeedle{
          0%,100%{ transform:translateY(6px); opacity:.35; height:14px; }
          50%{ transform:translateY(-6px); opacity:1; height:28px; }
        }
        .nm-sl-progress{ width:100%; max-width:28rem; display:flex; flex-direction:column; gap:12px; }
        .nm-sl-row{ display:flex; align-items:center; justify-content:space-between; gap:16px; font-size:13px; }
        .nm-sl-status{ color:rgba(255,255,255,0.8); font-weight:300; letter-spacing:.02em; text-align:left; min-height:1.2em; }
        .nm-sl-percent{ color:#fff; font-weight:600; font-variant-numeric:tabular-nums; letter-spacing:.06em; flex-shrink:0; }
        .nm-sl-track{ width:100%; height:2px; background:rgba(255,255,255,0.15); overflow:hidden; }
        .nm-sl-fill{ height:100%; width:0; background:linear-gradient(90deg,#005099 0%,#007dc0 100%); transition:width .12s linear; }
        .nm-sl-done{
          margin-top:28px; display:flex; align-items:center; gap:8px;
          font-size:12px; letter-spacing:.14em; text-transform:uppercase; color:rgba(255,255,255,0.9); font-weight:500;
          opacity:0; transform:translateY(6px); transition:opacity .35s ease, transform .35s ease;
        }
        .nm-sl-done.show{ opacity:1; transform:translateY(0); }
        .nm-sl-check{ width:16px; height:16px; color:#007dc0; flex-shrink:0; }
        .nm-sl-foot{ width:100%; padding:32px 24px 40px; display:flex; align-items:center; justify-content:center; }
        .nm-sl-partners{ display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px 14px; font-size:10px; font-weight:500; letter-spacing:.2em; color:rgba(255,255,255,0.35); text-transform:uppercase; text-align:center; }
        .nm-sl-dot{ color:rgba(0,125,192,0.5); }
        @media (max-width: 640px){
          .nm-sl-top{ height:56px; }
          .nm-sl-brand{ margin-bottom:40px; }
          .nm-sl-needles{ gap:5px; margin-bottom:40px; }
          .nm-sl-row{ font-size:12px; }
          .nm-sl-partners{ font-size:9px; gap:6px 10px; }
        }
      `}</style>
    </div>
  );
}
