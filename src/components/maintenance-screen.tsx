"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  message?: string;
  until?: string;
  phoneDisplay?: string;
  phoneLink?: string;
  email?: string;
  whatsapp?: string;
  catalog?: string;
  showCountdown?: string;
  progress?: string;
};

function pad(n: number) { return String(n).padStart(2, "0"); }

function parseTargetTime(raw?: string): number | null {
  const s = String(raw || "").trim();
  if (!s) return null;

  // YYYY-MM-DD[T ]HH:mm(:ss)? (timezone yoksa yerel saat olarak yorumla)
  const isoLocal = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (isoLocal) {
    const [, y, mo, d, h = "00", mi = "00", sec = "00"] = isoLocal;
    const t = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(sec)).getTime();
    return Number.isFinite(t) ? t : null;
  }

  // DD.MM.YYYY( HH:mm(:ss)?)?
  const trDate = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (trDate) {
    const [, d, mo, y, h = "00", mi = "00", sec = "00"] = trDate;
    const t = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(sec)).getTime();
    return Number.isFinite(t) ? t : null;
  }

  // ISO with Z or explicit offset (e.g. +03:00)
  const parsed = Date.parse(s);
  return Number.isFinite(parsed) ? parsed : null;
}

export function MaintenanceScreen({
  message,
  until,
  phoneDisplay,
  phoneLink,
  email,
  whatsapp,
  catalog,
  showCountdown,
  progress,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState("");

  const target = useMemo(() => parseTargetTime(until), [until]);

  const [left, setLeft] = useState({ d: "00", h: "00", m: "00", s: "00" });
  const showCd = (showCountdown ?? "1") !== "0";
  const pct = Math.max(0, Math.min(100, Number(progress ?? "82") || 82));

  const targetLabel = useMemo(() => {
    if (target === null) return "";
    try {
      return new Date(target).toLocaleString("tr-TR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  }, [target]);

  const phoneText = phoneDisplay || "+90 532 686 11 43";
  const phoneHref = "tel:" + (phoneLink || "+905326861143").replace(/[^+\d]/g, "");
  const mail = email || "info@nezihmakina.com";
  const wa = whatsapp || "https://wa.me/905326861143";
  const cat = catalog || "https://wa.me/c/905326861143";
  const msg = message || "Düz örme makineleri ve yedek parça platformumuz, sizlere daha hızlı, kesintisiz ve yüksek performanslı bir deneyim sunmak amacıyla kısa süreli bakım çalışmasındadır. Bu süreçte sipariş, fiyat teklifi ve yedek parça talepleriniz için aşağıdaki kanallardan bize ulaşabilirsiniz.";

  useEffect(() => {
    const tick = () => {
      if (target === null) {
        setLeft({ d: "00", h: "00", m: "00", s: "00" });
        return;
      }
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff / 3600000) % 24);
      const m = Math.floor((diff / 60000) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setLeft({ d: pad(d), h: pad(h), m: pad(m), s: pad(s) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const spot = spotRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0, height = 0, dpr = 1, raf = 0, time = 0;
    const mouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45, tx: window.innerWidth * 0.5, ty: window.innerHeight * 0.45 };
    let nodes: {x:number;y:number;vx:number;vy:number;r:number}[] = [];

    const initNodes = () => {
      nodes = [];
      const count = Math.min(85, Math.max(38, Math.floor((width * height) / 20000)));
      for (let i = 0; i < count; i++) nodes.push({ x: Math.random()*width, y: Math.random()*height, vx:(Math.random()-0.5)*0.45, vy:(Math.random()-0.5)*0.45, r: Math.random()*1.8+1 });
    };
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr,0,0,dpr,0,0); initNodes();
    };
    const onMove = (e: MouseEvent) => { mouse.tx = e.clientX; mouse.ty = e.clientY; };
    const onTouch = (e: TouchEvent) => { if (e.touches && e.touches[0]) { mouse.tx = e.touches[0].clientX; mouse.ty = e.touches[0].clientY; } };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("resize", resize);
    resize();

    const render = () => {
      time += 0.012;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      if (spot) { spot.style.left = mouse.x + "px"; spot.style.top = mouse.y + "px"; }
      ctx.clearRect(0,0,width,height);
      const needleCount = 3;
      for (let w = 0; w < needleCount; w++) {
        ctx.beginPath();
        const baseY = height * (0.28 + w * 0.22);
        for (let x = 0; x <= width; x += 28) {
          const distMouse = Math.abs(x - mouse.x);
          const pull = Math.max(0, 1 - distMouse / 340) * 18 * ((mouse.y - baseY) / (height || 1));
          const wave = Math.sin(x * 0.008 + time * (1.2 + w * 0.35) + w * 2) * (16 + w * 6);
          const y = baseY + wave + pull;
          if (x === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.strokeStyle = w === 1 ? "rgba(56,189,248,0.14)" : "rgba(0,125,192,0.10)";
        ctx.lineWidth = 1.25; ctx.stroke();
      }
      const maxLinkDist = 145; const magnetRadius = 190;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]; n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        const dx = mouse.x - n.x; const dy = mouse.y - n.y; const dist = Math.hypot(dx,dy);
        if (dist < magnetRadius && dist > 1) {
          const force = (1 - dist / magnetRadius) * 0.028;
          n.x += dx * force * 12; n.y += dy * force * 12;
          ctx.beginPath(); ctx.moveTo(n.x,n.y); ctx.lineTo(mouse.x,mouse.y);
          ctx.strokeStyle = `rgba(56,189,248,${(1-dist/magnetRadius)*0.28})`; ctx.lineWidth = 1; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(n.x,n.y,n.r,0,Math.PI*2); ctx.fillStyle = "rgba(125,211,252,0.55)"; ctx.fill();
        for (let j = i+1; j < nodes.length; j++) {
          const m = nodes[j]; const d = Math.hypot(n.x-m.x, n.y-m.y);
          if (d < maxLinkDist) { ctx.beginPath(); ctx.moveTo(n.x,n.y); ctx.lineTo(m.x,m.y); ctx.strokeStyle = `rgba(0,125,192,${(1-d/maxLinkDist)*0.22})`; ctx.lineWidth=0.85; ctx.stroke(); }
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove", onMove); window.removeEventListener("touchmove", onTouch); window.removeEventListener("resize", resize); };
  }, []);

  const copy = async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    }
    setCopied(label); setTimeout(() => setCopied(""), 1800);
  };

  const brands = ["SHIMA SEIKI","STOLL","GROZ-BECKERT","KERN-LIEBERS","SUGIURA","MILLER KNITTING NEEDLES","NMB","SHINANO KENSHI","ORJIN"];

  return (
    <div ref={wrapRef} className="nm-mx" role="status" aria-live="polite">
      <canvas ref={canvasRef} className="nm-mx-canvas" />
      <div ref={spotRef} className="nm-mx-spot" />
      {copied ? <div className="nm-mx-toast">{copied}</div> : null}

      <div className="nm-mx-shell">
        <header className="nm-mx-head">
          <div className="nm-mx-brandrow">
            <div className="nm-mx-logo" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none"><path d="M6 26L26 6M10 6L26 22M6 10L22 26" stroke="#BAE6FD" strokeWidth="2.1" strokeLinecap="round"/><circle cx="16" cy="16" r="2.4" fill="#38BDF8"/></svg>
            </div>
            <div>
              <div className="nm-mx-brandline">
                <span className="nm-mx-brand">NEZİH <span className="nm-mx-brand-accent">MAKİNA</span></span>
                <span className="nm-mx-pill">Shıma Seıkı • Stoll • Yedek Parça</span>
              </div>
              <div className="nm-mx-subbrand">TRİKO TEKSTİL SAN. VE TİC. LTD. ŞTİ.</div>
            </div>
          </div>
          <div className="nm-mx-status"><span className="nm-mx-dot" />SİSTEM GÜNCELLEMESİ</div>
        </header>

        <main className="nm-mx-main">
          <section className="nm-mx-hero">
            <h2 className="nm-mx-title">Daha Hızlı ve Güçlü Bir Altyapı İçin <span className="nm-mx-title-grad">Hazırlanıyoruz</span></h2>
            <p className="nm-mx-desc">{msg}</p>
          </section>

          {showCd && (
            <>
              <section className="nm-mx-countdown">
                {[{v:left.d,l:"Gün"},{v:left.h,l:"Saat"},{v:left.m,l:"Dakika"},{v:left.s,l:"Saniye",accent:true}].map((b)=> (
                  <div key={b.l} className="nm-mx-cdcard">
                    <div className={"nm-mx-cdnum" + (b.accent?" is-accent":"")}>{b.v}</div>
                    <div className="nm-mx-cdlabel">{b.l}</div>
                  </div>
                ))}
              </section>
              {targetLabel ? <p className="nm-mx-target">Hedef açılış: <strong>{targetLabel}</strong></p> : null}
            </>
          )}

          <section className="nm-mx-progress glass-card">
            <div className="nm-mx-prog-top">
              <span className="nm-mx-prog-left"><svg className="nm-mx-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" strokeLinecap="round"/></svg>Sistem Optimizasyonu: %{pct}</span>
              <span className="nm-mx-prog-right">AKTİF</span>
            </div>
            <div className="nm-mx-prog-track"><div className="nm-mx-prog-fill" style={{width:`${pct}%`}} /></div>
          </section>

          <section className="nm-mx-cards">
            <div className="nm-mx-card glass-card nm-mx-card-wa">
              <div className="nm-mx-card-icon nm-mx-icon-green"><svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.93 11.93 0 005.82 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.24-6.2-3.51-8.4zM12.07 21.8h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.7.97.99-3.61-.23-.37a9.84 9.84 0 01-1.51-5.24c0-5.44 4.43-9.87 9.87-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 012.89 6.98c0 5.44-4.43 9.83-9.89 9.83zm5.41-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35z"/></svg></div>
              <h3 className="nm-mx-card-title">WhatsApp Sipariş &amp; Katalog</h3>
              <p className="nm-mx-card-text">Hızlı fiyat teklifi, stok sorgulama ve güncel yedek parça kataloğumuz için hemen başlayın.</p>
              <div className="nm-mx-card-actions">
                <a className="nm-mx-btn nm-mx-btn-green" href={wa} target="_blank" rel="noopener noreferrer">Sipariş Hattı</a>
                <a className="nm-mx-btn nm-mx-btn-blue" href={cat} target="_blank" rel="noopener noreferrer">Kataloğu Aç</a>
              </div>
            </div>

            <div className="nm-mx-card glass-card">
              <div className="nm-mx-card-icon nm-mx-icon-blue"><svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg></div>
              <h3 className="nm-mx-card-title">Telefon ile Ulaşın</h3>
              <p className="nm-mx-card-value">{phoneText}</p>
              <p className="nm-mx-card-text">Mesai saatleri içerisinde doğrudan teknik ekibimizle görüşün.</p>
              <div className="nm-mx-card-actions">
                <a className="nm-mx-btn nm-mx-btn-blue" href={phoneHref}>Hemen Ara</a>
                <button type="button" className="nm-mx-btn-icon" onClick={() => copy(phoneText, "Telefon kopyalandı!")} title="Kopyala"><svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg></button>
              </div>
            </div>

            <div className="nm-mx-card glass-card">
              <div className="nm-mx-card-icon nm-mx-icon-indigo"><svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg></div>
              <h3 className="nm-mx-card-title">E-Posta Gönderin</h3>
              <p className="nm-mx-card-value nm-mx-card-value-sm">{mail}</p>
              <p className="nm-mx-card-text">Toplu sipariş listesi ve kurumsal teklif talepleriniz için yazın.</p>
              <div className="nm-mx-card-actions">
                <a className="nm-mx-btn nm-mx-btn-ghost" href={`mailto:${mail}`}>E-Posta Yaz</a>
                <button type="button" className="nm-mx-btn-icon" onClick={() => copy(mail, "E-posta kopyalandı!")} title="Kopyala"><svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg></button>
              </div>
            </div>

            <div className="nm-mx-card glass-card nm-mx-card-game">
              <div className="nm-mx-card-icon nm-mx-icon-amber"><svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 11h4m-2-2v4m7-1h.01M18 10h.01M7 7l1.5-2h7L17 7l2 5a3 3 0 01-3 3l-1.5-1.5h-5L8 15a3 3 0 01-3-3l2-5z"/></svg></div>
              <h3 className="nm-mx-card-title">Beklerken Oyna</h3>
              <p className="nm-mx-card-text">Mini oyunlarla vakit geçirin. Telefon ve bilgisayardan rahatça oynanır.</p>
              <div className="nm-mx-card-actions">
                <a className="nm-mx-btn nm-mx-btn-amber" href="/oyunlar">Oyunları Aç</a>
              </div>
            </div>
          </section>

          <section className="nm-mx-marquee-wrap">
            <p className="nm-mx-marquee-label">TEMSLİ ETTİĞİMİZ & ÇALIŞTIĞIMIZ MARKALAR</p>
            <div className="nm-mx-marquee">
              <div className="nm-mx-marquee-track">
                {[...brands, ...brands].map((b, i) => <span key={i} className="nm-mx-brandchip">{b}</span>)}
              </div>
            </div>
          </section>
        </main>

        <footer className="nm-mx-foot">
          <p>© 2026 <strong>Nezih Makina Triko Tekstil San. ve Tic. Ltd. Şti.</strong> Tüm hakları saklıdır.</p>
          <p className="nm-mx-foot-muted">Gaziantep / Türkiye · Düz Örme Makineleri &amp; Yedek Parça <a href="/webnezihadmin" style={{color:"rgba(125,211,252,.55)", marginLeft:10, textDecoration:"none"}}>Yönetici girişi</a></p>
        </footer>
      </div>

      <style>{`
        .nm-mx{position:fixed;inset:0;z-index:100000;overflow-y:auto;overflow-x:hidden;color:#fff;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:radial-gradient(circle at 18% 12%,#0e3375 0%,#0b2659 34%,#050f24 100%);-webkit-font-smoothing:antialiased;}
        .nm-mx-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;}
        .nm-mx-spot{position:fixed;width:560px;height:560px;border-radius:9999px;background:radial-gradient(circle,rgba(56,189,248,0.16) 0%,rgba(0,125,192,0.08) 32%,transparent 70%);transform:translate(-50%,-50%);pointer-events:none;z-index:1;transition:opacity .35s ease;}
        .nm-mx-shell{position:relative;z-index:10;min-height:100vh;display:flex;flex-direction:column;max-width:1200px;margin:0 auto;padding:24px 24px 0;}
        .nm-mx-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 0 16px;flex-wrap:wrap;}
        .nm-mx-brandrow{display:flex;align-items:center;gap:14px;}
        .nm-mx-logo{width:48px;height:48px;border-radius:16px;background:linear-gradient(135deg,#007dc0,#050f24);border:1px solid rgba(125,211,252,0.35);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(2,8,23,.5);flex-shrink:0;}
        .nm-mx-brandline{display:flex;align-items:center;gap:12px;flex-wrap:wrap;}
        .nm-mx-brand{font-size:clamp(20px,2.8vw,30px);font-weight:800;letter-spacing:.08em;color:#fff;line-height:1;}
        .nm-mx-brand-accent{color:#38BDF8;}
        .nm-mx-pill{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;background:rgba(14,165,233,.15);color:#BAE6FD;border:1px solid rgba(56,189,248,.3);}
        .nm-mx-subbrand{margin-top:6px;font-size:11px;font-weight:500;letter-spacing:.18em;color:#CBD5E1;text-transform:uppercase;}
        .nm-mx-status{display:inline-flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;background:rgba(11,38,89,0.42);border:1px solid rgba(251,191,36,0.30);backdrop-filter:blur(18px);font-size:12px;font-weight:800;letter-spacing:.14em;color:#FDE68A;white-space:nowrap;}
        .nm-mx-dot{width:10px;height:10px;border-radius:999px;background:#FBBF24;box-shadow:0 0 0 0 rgba(251,191,36,.75);animation:nmPulse 2s infinite;flex-shrink:0;}
        @keyframes nmPulse{0%{box-shadow:0 0 0 0 rgba(251,191,36,.75)}70%{box-shadow:0 0 0 9px rgba(251,191,36,0)}100%{box-shadow:0 0 0 0 rgba(251,191,36,0)}}
        .nm-mx-main{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 0 24px;}
        .nm-mx-hero{text-align:center;max-width:860px;margin:0 auto 34px;}
        .nm-mx-title{margin:0 0 18px;font-size:clamp(30px,4.8vw,54px);font-weight:800;line-height:1.16;letter-spacing:-.01em;color:#fff;}
        .nm-mx-title-grad{background:linear-gradient(90deg,#7DD3FC 0%,#38BDF8 45%,#007dc0 100%);-webkit-background-clip:text;background-clip:text;color:transparent;}
        .nm-mx-desc{margin:0;font-size:clamp(14px,1.8vw,17px);line-height:1.75;color:#CBD5E1;max-width:820px;margin-left:auto;margin-right:auto;}
        .nm-mx-countdown{width:100%;max-width:760px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin:0 auto 22px;}
        .glass-card{position:relative;background:rgba(11,38,89,0.42);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(148,197,255,0.16);box-shadow:0 20px 50px rgba(2,8,23,0.52);overflow:hidden;}
        .nm-mx-cdcard{position:relative;background:rgba(11,38,89,0.42);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(148,197,255,0.16);box-shadow:0 20px 50px rgba(2,8,23,0.52);border-radius:20px;padding:24px 16px;text-align:center;}
        .nm-mx-cdnum{font-size:clamp(34px,5vw,56px);font-weight:800;line-height:1;color:#fff;font-variant-numeric:tabular-nums;letter-spacing:-.02em;}
        .nm-mx-cdnum.is-accent{color:#38BDF8;}
        .nm-mx-cdlabel{margin-top:10px;font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:#7DD3FC;}
        .nm-mx-target{margin:-10px auto 20px;font-size:12px;color:#94A3B8;text-align:center;letter-spacing:.04em;}
        .nm-mx-target strong{color:#E2E8F0;font-weight:600;}
        .nm-mx-progress{width:100%;max-width:760px;border-radius:20px;padding:22px 24px;margin:0 auto 34px;}
        .nm-mx-prog-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;font-size:14px;font-weight:600;}
        .nm-mx-prog-left{display:flex;align-items:center;gap:8px;color:#F1F5F9;}
        .nm-mx-spin{animation:nmSpin 4s linear infinite;}
        @keyframes nmSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .nm-mx-prog-right{font-size:11px;letter-spacing:.16em;color:rgba(125,211,252,.9);font-weight:600;}
        .nm-mx-prog-track{width:100%;height:14px;border-radius:999px;background:rgba(2,6,23,.7);border:1px solid rgba(255,255,255,.1);padding:2px;overflow:hidden;}
        .nm-mx-prog-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#005099 0%,#007dc0 55%,#38BDF8 100%);position:relative;overflow:hidden;transition:width .55s cubic-bezier(.22,1,.36,1);}
        .nm-mx-prog-fill::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:translateX(-100%);animation:nmShimmer 2.2s infinite;}
        @keyframes nmShimmer{100%{transform:translateX(100%)}}
        .nm-mx-cards{width:100%;max-width:1120px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin:0 auto 40px;}
        .nm-mx-card{border-radius:20px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;min-height:250px;}
        .nm-mx-card-wa{background:linear-gradient(135deg,rgba(5,150,105,.15),rgba(11,38,89,.5),rgba(0,125,192,.2));border-color:rgba(52,211,153,.3);}
        .nm-mx-card-icon{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;margin-bottom:16px;}
        .nm-mx-icon-green{background:rgba(16,185,129,.2);border:1px solid rgba(52,211,153,.4);color:#6EE7B7;}
        .nm-mx-icon-blue{background:rgba(14,165,233,.2);border:1px solid rgba(56,189,248,.35);color:#7DD3FC;}
        .nm-mx-icon-indigo{background:rgba(99,102,241,.2);border:1px solid rgba(129,140,248,.35);color:#A5B4FC;}
        .nm-mx-card-title{margin:0 0 8px;font-size:17px;font-weight:700;color:#fff;}
        .nm-mx-card-text{margin:0 0 18px;font-size:13px;line-height:1.7;color:#CBD5E1;}
        .nm-mx-card-value{margin:0 0 8px;font-size:20px;font-weight:700;color:#7DD3FC;letter-spacing:.01em;}
        .nm-mx-card-value-sm{font-size:16px;word-break:break-all;}
        .nm-mx-card-actions{display:flex;align-items:center;gap:8px;margin-top:auto;}
        .nm-mx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 14px;border-radius:12px;font-size:12px;font-weight:700;text-decoration:none;border:0;cursor:pointer;transition:background .2s,transform .1s;flex:1;min-height:42px;}
        .nm-mx-btn:hover{transform:translateY(-1px);}
        .nm-mx-btn-green{background:#059669;color:#fff;box-shadow:0 10px 20px rgba(2,44,34,.35);}
        .nm-mx-btn-green:hover{background:#10B981;}
        .nm-mx-btn-blue{background:#007dc0;color:#fff;box-shadow:0 10px 20px rgba(2,20,44,.35);}
        .nm-mx-btn-blue:hover{background:#0090de;}
        .nm-mx-btn-ghost{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.15);}
        .nm-mx-btn-ghost:hover{background:rgba(255,255,255,.18);}
        .nm-mx-btn-amber{background:#F59E0B;color:#1a1200;box-shadow:0 10px 20px rgba(60,30,0,.25);font-weight:800;}
        .nm-mx-btn-amber:hover{background:#FBBF24;}
        .nm-mx-btn-icon{width:42px;height:42px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);color:#E2E8F0;cursor:pointer;flex-shrink:0;}
        .nm-mx-btn-icon:hover{background:rgba(255,255,255,.2);}
        .nm-mx-marquee-wrap{width:100%;max-width:1120px;margin:0 auto;}
        .nm-mx-marquee-label{text-align:center;margin:0 0 14px;font-size:11px;font-weight:700;letter-spacing:.26em;color:#94A3B8;text-transform:uppercase;}
        .nm-mx-marquee{overflow:hidden;mask-image:linear-gradient(to right,transparent,black 8%,black 92%,transparent);-webkit-mask-image:linear-gradient(to right,transparent,black 8%,black 92%,transparent);padding:4px 0;}
        .nm-mx-marquee-track{display:flex;width:max-content;gap:12px;animation:nmMarq 32s linear infinite;}
        .nm-mx-marquee:hover .nm-mx-marquee-track{animation-play-state:paused;}
        @keyframes nmMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .nm-mx-brandchip{padding:11px 20px;border-radius:999px;background:rgba(11,38,89,0.42);border:1px solid rgba(148,197,255,0.16);backdrop-filter:blur(10px);font-size:12px;font-weight:700;letter-spacing:.14em;color:#F1F5F9;white-space:nowrap;}
        .nm-mx-foot{width:100%;border-top:1px solid rgba(255,255,255,.1);background:rgba(3,10,24,.7);backdrop-filter:blur(10px);margin-top:28px;padding:18px 0 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;color:#94A3B8;}
        .nm-mx-foot strong{color:#E2E8F0;font-weight:600;}
        .nm-mx-foot-muted{color:#64748B;font-size:11px;}
        .nm-mx-toast{position:fixed;top:24px;left:50%;transform:translateX(-50%);z-index:100010;padding:10px 16px;border-radius:999px;background:#0EA5E9;color:#fff;font-size:12px;font-weight:700;box-shadow:0 10px 24px rgba(2,8,23,.35);}
        @media (max-width:980px){.nm-mx-cards{grid-template-columns:1fr;}.nm-mx-countdown{grid-template-columns:repeat(2,minmax(0,1fr));}}
        @media (max-width:640px){.nm-mx-shell{padding:16px 16px 0;}.nm-mx-head{flex-direction:column;align-items:flex-start;}.nm-mx-brandline{flex-direction:column;align-items:flex-start;gap:8px;}.nm-mx-status{width:100%;justify-content:center;}.nm-mx-countdown{gap:12px;}.nm-mx-cdcard{padding:18px 10px;}.nm-mx-card{min-height:auto;}.nm-mx-foot{flex-direction:column;align-items:flex-start;}}
      `}</style>
    </div>
  );
}
