"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "nm_cookie_consent";

type Choice = "all" | "necessary";

export function CookieConsent() {
  const [show, setShow] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (!v) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  const save = (choice: Choice) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice, analytics: choice === "all" ? analytics : false, at: Date.now() }));
      document.cookie = `nm_cookie_consent=${choice}; path=/; max-age=${60 * 60 * 24 * 180}; SameSite=Lax`;
    } catch {}
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="cookie-wrap" role="dialog" aria-live="polite" aria-label="Çerez yönetimi">
      <div className="cookie-card">
        <div className="cookie-main">
          <p className="cookie-title">Çerez Tercihleri</p>
          <p className="cookie-text">
            Sitemizi daha iyi çalıştırmak, deneyiminizi iyileştirmek ve site kullanımını analiz etmek için çerezler kullanıyoruz.
            Tercihinizi seçebilirsiniz.{" "}
            <Link href="/iletisim" className="cookie-link">İletişim</Link>
          </p>
          {manage && (
            <div className="cookie-options">
              <label className="cookie-opt">
                <span>
                  <strong>Zorunlu çerezler</strong>
                  <small>Site çalışması için gereklidir (her zaman açık).</small>
                </span>
                <input type="checkbox" checked disabled readOnly />
              </label>
              <label className="cookie-opt">
                <span>
                  <strong>Analitik çerezler</strong>
                  <small>Siteyi geliştirmemize yardımcı olur.</small>
                </span>
                <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
              </label>
            </div>
          )}
        </div>
        <div className="cookie-actions">
          <button type="button" className="cookie-btn cookie-btn-ghost" onClick={() => setManage((v) => !v)}>
            {manage ? "Kapat" : "Yönet"}
          </button>
          <button type="button" className="cookie-btn cookie-btn-ghost" onClick={() => { setAnalytics(false); save("necessary"); }}>
            Reddet
          </button>
          <button type="button" className="cookie-btn cookie-btn-primary" onClick={() => save("all")}>
            Kabul Et
          </button>
        </div>
      </div>
      <style>{`
        .cookie-wrap{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;display:flex;justify-content:center;pointer-events:none}
        .cookie-card{pointer-events:auto;width:min(980px,100%);background:#ffffff;border:1px solid #d7dfe8;border-radius:16px;box-shadow:0 12px 30px rgba(15,23,42,.14);padding:18px 18px;display:flex;gap:18px;align-items:flex-end;justify-content:space-between}
        .cookie-main{min-width:0;flex:1}
        .cookie-title{margin:0 0 6px;font-size:17px;font-weight:800;color:#0f172a}
        .cookie-text{margin:0;font-size:14px;line-height:1.7;color:#475569}
        .cookie-link{color:#0b4f8a;font-weight:600;text-decoration:underline}
        .cookie-options{margin-top:14px;display:grid;gap:10px}
        .cookie-opt{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;background:#f8fafc}
        .cookie-opt strong{display:block;font-size:14px;color:#0f172a;margin-bottom:2px}
        .cookie-opt small{display:block;font-size:12px;color:#64748b;line-height:1.5}
        .cookie-opt input{width:18px;height:18px;margin-top:2px;accent-color:#0b4f8a}
        .cookie-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end}
        .cookie-btn{appearance:none;border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:10px;padding:10px 16px;font-size:14px;font-weight:700;cursor:pointer;min-height:42px}
        .cookie-btn:hover{background:#f8fafc}
        .cookie-btn-primary{background:#0b2659;color:#fff;border-color:#0b2659}
        .cookie-btn-primary:hover{background:#09305f}
        @media (max-width: 760px){
          .cookie-wrap{left:10px;right:10px;bottom:10px}
          .cookie-card{flex-direction:column;align-items:stretch;padding:16px}
          .cookie-actions{width:100%}
          .cookie-actions .cookie-btn{flex:1 1 100px}
        }
      `}</style>
    </div>
  );
}
