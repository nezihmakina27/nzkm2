"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ShoppingCart, Heart, Phone } from "lucide-react";
import { SITE } from "@/lib/utils";
import { getCartCount } from "@/lib/cart-store";
import { MiniCart } from "@/components/mini-cart";
import { buildThemeCss, pageFromPath } from "@/lib/theme";
import { useStoreSettings } from "@/lib/use-store-settings";
import { normalizeLang, type Lang } from "@/lib/i18n";
import { getLocale, t as tt } from "@/lib/i18n";
import { useLang } from "@/components/lang-provider";

const links = [] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { settings, texts } = useStoreSettings();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(getCartCount());
    sync();
    window.addEventListener("cart:changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cart:changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!settings) return;
    const page = pageFromPath(pathname);
    let el = document.getElementById("store-theme-style") as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement("style");
      el.id = "store-theme-style";
      document.head.appendChild(el);
    }
    el.textContent = buildThemeCss(settings, page);
  }, [settings, pathname]);

  useEffect(() => () => { document.getElementById("store-theme-style")?.remove(); }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  const [tickerProducts, setTickerProducts] = useState<{ id: string; name: string; href: string; image?: string }[]>([]);
  const tickerCfg: Record<string, any> = settings || {};
  const { lang, setLang } = useLang();

  const loc = getLocale(lang);
  const L = {
    favorites: tt(loc, "common.favorites"),
    cart: tt(loc, "common.cart"),
    contact: tt(loc, "common.contact"),
    products: tt(loc, "common.products"),
    home: tt(loc, "common.home"),
    menu: tt(loc, "nav.menu"),
    openMenu: tt(loc, "nav.openMenu"),
    closeMenu: tt(loc, "nav.closeMenu"),
  };

  useEffect(() => {
    if (String((settings || {}).tickerMode || "products") === "custom") return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d) ? d : (d?.products || []);
        setTickerProducts(list.filter((p: any) => p?.name).slice(0, 24).map((p: any) => ({ id: p.id || p.slug || p.name, name: p.name, href: p.slug ? `/urun/${p.slug}` : "/urunler", image: p.image || "" })));
      })
      .catch(() => {});
  }, [settings]);

  return (
    <>
    <header className="site-header">
      <div className="header-inner" style={{ background: settings?.headerInnerBg || undefined }}>
        <div className="header-guide-line" aria-hidden="true" style={{ height: settings?.headerGuideLineHeight ? `${settings.headerGuideLineHeight}px` : undefined, top: settings?.headerGuideLineTop ? `${settings.headerGuideLineTop}%` : undefined, background: settings?.headerGuideLineColor || undefined }} />
        <div className="brand" aria-label={tt(loc, "header.brand")}>
          {settings?.headerLogo ? (
            <img src={settings.headerLogo} alt={tt(loc, "header.brand")} className="brand-logo-img" style={{ maxHeight: settings.headerBrandFontSize ? `${Math.max(24, parseInt(settings.headerBrandFontSize, 10) || 24) + 10}px` : "46px" }} />
          ) : (
            <span className="brand-company" style={{ fontSize: settings?.headerBrandFontSize ? `${settings.headerBrandFontSize}px` : undefined, color: settings?.headerBrandColor || undefined }}>NEZİH MAKİNA</span>
          )}
        </div>

        <button className="mobile-toggle icon-btn" aria-label={open ? L.closeMenu : L.openMenu} aria-expanded={open} aria-controls="mobile-sidebar" onClick={() => setOpen((v) => !v)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* mobile sidebar moved outside header */}

                <div className="header-actions">
          <Link href="/favoriler" className="icon-btn" aria-label={L.favorites}>
            <Heart size={20} />
          </Link>
          <button type="button" className="icon-btn cart-btn" aria-label={`${L.cart}, ${count}`} onClick={() => window.dispatchEvent(new Event("cart:open"))}>
            <ShoppingCart size={20} />
            {count > 0 && <span className="cart-count" aria-hidden="true">{count}</span>}
          </button>
          <Link href="/#iletisim" className="btn btn-outline btn-sm header-contact">{L.contact}</Link>
          <div className="lang-switcher" aria-label={tt(loc,"common.selectLanguage")}>
            <select className="lang-select" value={lang} aria-label="Dil / Language" onChange={(e)=>{ const v=e.target.value as "tr"|"en"|"ar"|"pt"; setLang(v); }}>
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="pt">Português</option>
            </select>
          </div>
        </div>
      </div>
      {(() => {
        const enabled = (tickerCfg.tickerEnabled ?? "1") !== "0";
        const mode = String(tickerCfg.tickerMode || "products");
        let items: Array<{ key: string; text: string; href?: string; image?: string }> = [];
        if (mode === "custom") {
          try {
            const raw = JSON.parse(String(tickerCfg.tickerItems || "[]"));
            if (Array.isArray(raw)) items = raw.map((it: any, i: number) => ({ key: String(it.id || i), text: String(it.text || ""), href: String(it.href || ""), image: String(it.image || "") })).filter((it: any) => it.text || it.image);
          } catch {}
        } else {
          items = tickerProducts.map((p) => ({ key: p.id, text: p.name, href: p.href, image: p.image }));
        }
        if (!enabled || items.length === 0) return null;
        const rawSpeed = parseFloat(String(tickerCfg.tickerSpeed ?? "28"));
        const speed = Number.isFinite(rawSpeed) && rawSpeed > 0 ? Math.min(120, Math.max(1, rawSpeed)) : 28;
        const bg = String(tickerCfg.tickerBg || "#FFFFFF");
        const color = String(tickerCfg.tickerTextColor || "#000000");
        const dot = String(tickerCfg.tickerDotColor || "#005099");
        const fs = Math.min(80, Math.max(10, parseInt(String(tickerCfg.tickerFontSize || "19"), 10) || 19));
        const logoH = Math.min(200, Math.max(12, parseInt(String(tickerCfg.tickerLogoHeight || "28"), 10) || 28));
        const scrollOn = (tickerCfg.tickerScrollEnabled ?? "1") !== "0";
        const repeatCount = Math.min(20, Math.max(1, parseInt(String(tickerCfg.tickerRepeatCount || "1"), 10) || 1));
        const base = mode === "custom" ? Array.from({ length: repeatCount }, () => items).flat() : items;
        const shouldAnimate = scrollOn && base.length > 0;
        const direction = String(tickerCfg.tickerDirection || "right") === "left" ? "left" : "right";
        // Kesintisiz akış için tek grup geniş ekranları (2560px+) bile tamamen dolduracak kadar tekrarlanır, ardından birebir 2. kopya gelir.
        const estChars = base.reduce((sum, it) => sum + Math.max(8, (it.text || "").length + (it.image ? 8 : 0) + 4), 0);
        const fillCopies = shouldAnimate ? Math.max(2, Math.ceil(280 / Math.max(1, estChars))) : 1;
        const groupItems = Array.from({ length: fillCopies }, () => base).flat();
        const renderGroup = (groupKey: string, ariaHidden?: boolean) => (
          <div className="header-ticker-group" aria-hidden={ariaHidden || undefined}>
            {groupItems.map((it, i) => {
              const inner = (
                <>
                  {!it.image ? <span className="header-ticker-dot" aria-hidden="true" style={{ background: dot }} /> : null}
                  {it.image ? <img src={it.image} alt="" className="header-ticker-logo" style={{ height: logoH }} /> : null}
                  {it.text ? <span>{it.text}</span> : null}
                </>
              );
              return it.href ? (
                <a key={`${groupKey}-${it.key}-${i}`} href={it.href} className="header-ticker-item header-ticker-link" style={{ color, fontSize: fs }} tabIndex={ariaHidden ? -1 : undefined}>
                  {inner}
                </a>
              ) : (
                <span key={`${groupKey}-${it.key}-${i}`} className="header-ticker-item" style={{ color, fontSize: fs }}>
                  {inner}
                </span>
              );
            })}
          </div>
        );
        return (
          <div className="header-ticker" aria-label={L.products} style={{ background: bg, borderTopColor: settings?.tickerTopLineColor || "#005099", borderTopWidth: settings?.tickerTopLineWidth ? `${settings.tickerTopLineWidth}px` : undefined }}>
            <div
              key={`ticker-${direction}-${speed}-${shouldAnimate ? 1 : 0}`}
              className={`header-ticker-track${shouldAnimate ? (direction === "left" ? " is-rtl" : "") : " is-static"}`}
              style={shouldAnimate ? { animationDuration: `${speed}s` } : undefined}
            >
              {renderGroup("g1", false)}
              {shouldAnimate ? renderGroup("g2", true) : null}
            </div>
          </div>
        );
      })()}
      <MiniCart />
    </header>

    {open ? <button type="button" className="mobile-overlay" aria-label={L.closeMenu} onClick={() => setOpen(false)} /> : null}
    <nav id="mobile-sidebar" className={`main-nav ${open ? "is-open" : ""}`} aria-label={L.menu}>
      <div className="mobile-nav-head">
        <span className="mobile-nav-title">{L.menu}</span>
        <button type="button" className="icon-btn mobile-nav-close" aria-label={L.closeMenu} onClick={() => setOpen(false)}><X size={20} /></button>
      </div>
      <Link href="/" className={`nav-link mobile-only-nav ${pathname === "/" ? "active" : ""}`}>{L.home}</Link>
      <Link href="/urunler" className={`nav-link mobile-only-nav ${pathname.startsWith("/urunler") ? "active" : ""}`}>{L.products}</Link>
      <Link href="/favoriler" className={`nav-link mobile-only-nav ${pathname.startsWith("/favoriler") ? "active" : ""}`}>{L.favorites}</Link>
      <Link href="/#iletisim" className={`nav-link mobile-only-nav ${pathname.startsWith("/#iletisim") ? "active" : ""}`}>{L.contact}</Link>
      <Link href="/hakkimizda" className={`nav-link mobile-only-nav ${pathname.startsWith("/hakkimizda") ? "active" : ""}`}>{lang === "tr" ? "Hakkımızda" : lang === "en" ? "About Us" : lang === "ar" ? "من نحن" : "Sobre Nós"}</Link>
      <Link href="/sss" className={`nav-link mobile-only-nav ${pathname.startsWith("/sss") ? "active" : ""}`}>{lang === "tr" ? "Sık Sorulan Sorular" : lang === "en" ? "FAQ" : lang === "ar" ? "الأسئلة الشائعة" : "Perguntas Frequentes"}</Link>
      <a className="nav-link nav-phone mobile-only-nav" href="https://wa.me/905326861143" target="_blank" rel="noopener noreferrer">
        <Phone size={15} aria-hidden="true" />
        <span>{texts.navWhatsapp}</span>
      </a>
      <div className="mobile-lang">
        <p className="mobile-lang-label">{tt(loc,"common.selectLanguage")}</p>
        <select className="lang-select mobile-lang-select" value={lang} aria-label="Dil / Language" onChange={(e)=>{ const v=e.target.value as "tr"|"en"|"ar"|"pt"; setLang(v); }}>
          <option value="tr">Türkçe</option>
          <option value="en">English</option>
          <option value="ar">العربية</option>
          <option value="pt">Português</option>
        </select>
      </div>
    </nav>

      <style jsx>{`
        .site-header {
          position: sticky; top: 0; z-index: 50;
          background: #FFFFFF;
          backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(0,0,0,0.06);
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
        }
        .header-inner {
          min-height: 60px; display: flex; align-items: center; justify-content: flex-end; gap: 20px; padding: 8px 24px;
          width: 100%;
          position: relative;
        }
        .header-guide-line { position: absolute; left: 0; right: 0; top: 50%; height: 2px; background: #005099; pointer-events: none; z-index: 0; }
        .brand { display: flex; align-items: center; justify-content: center; text-decoration: none; min-width: 0; position: absolute; left: 50%; transform: translateX(calc(-50% - 100px)); width: max-content; max-width: calc(100% - 320px); z-index: 1; background: #FFFFFF; padding: 0 16px; }
        .brand-company { color: #000000; font-size: clamp(22px, 2.4vw, 38px); font-weight: 400; letter-spacing: 0.02em; text-transform: none; white-space: nowrap; line-height: 1.1; text-align: center; font-family: 'Archivo Black', sans-serif; display: block; width: 100%; }
        .brand-logo-img { display: block; max-width: 100%; width: auto; height: auto; object-fit: contain; margin: 0 auto; }
        .brand-mark { display: flex; }
        .brand-name { display: flex; flex-direction: column; line-height: 1; padding-top: 2px; }
        .brand-main { font-size: 18px; font-weight: 600; letter-spacing: 0.14em; color: #000000; text-transform: uppercase; }
        .brand-sub { font-size: 11px; font-weight: 500; letter-spacing: 0.28em; color: rgba(0,0,0,0.68); margin-top: 5px; font-family: var(--font-mono), monospace; text-transform: uppercase; }
        .brand-img { height: 36px; width: auto; max-width: 160px; object-fit: contain; }
        .main-nav { display: none; }
        .nav-link {
          padding: 8px 0; font-size: 15px; color: rgba(0,0,0,0.78);
          border-bottom: 1px solid transparent;
          transition: color 180ms ease, border-color 180ms ease;
        }
        .nav-link:hover { color: #000000; }
        .nav-link.active { color: #000000; border-bottom-color: #005099; }
        .nav-right { margin-left: auto; }
        .nav-phone { display: none; }
        .header-actions { display: flex; align-items: center; gap: 10px; margin-left: auto; padding-left: 16px; border-left: none; background: #FFFFFF; position: relative; z-index: 1; }
        .icon-btn {
          width: 42px; height: 42px; display: inline-flex; align-items: center; justify-content: center;
          border-radius: 6px; color: #000000 !important; position: relative;
          transition: color 180ms ease, background-color 180ms ease;
        }
        .icon-btn:hover { color: #000000 !important; background: rgba(0,0,0,0.06); }
        .header-actions :global(.icon-btn) { color: #000000 !important; }
        .header-actions :global(.icon-btn:hover) { color: #000000 !important; background: rgba(0,0,0,0.06) !important; }

        .cart-count {
          position: absolute; top: 6px; right: 5px; min-width: 18px; height: 18px; padding: 0 5px;
          background: #005099; color: #FFFFFF; border-radius: 999px;
          font-size: 10px; font-weight: 700; line-height: 18px; text-align: center;
          font-family: var(--font-mono), monospace;
          border: 2px solid #005099;
          box-shadow: 0 1px 2px rgba(0,0,0,0.12);
        }
        .header-actions :global(.btn-outline) { color: #000000 !important; border-color: rgba(0,0,0,0.35) !important; background: transparent !important; }
        .header-actions :global(.btn-outline:hover) { background: rgba(0,0,0,0.05) !important; color: #000000 !important; border-color: #000000 !important; }
        .lang-switcher { margin-left: 8px; }
        .lang-select { height: 38px; border: 1px solid #005099; border-radius: 10px; padding: 0 10px; background: #FFFFFF; color: #000000; font-size: 13px; font-weight: 700; cursor: pointer; outline: none; }
        .lang-select:focus { border-color: #003D75; box-shadow: 0 0 0 3px rgba(0,80,153,0.2); }
        .mobile-toggle { display: none !important; margin-left: auto; }
        .mobile-overlay { display: none; }
        .mobile-nav-head { display: none; }
        .mobile-lang { display: none; }
        .mobile-only-nav { display: none !important; }
        .nav-link-btn { background: none; border: 0; font: inherit; cursor: pointer; text-align: left; width: 100%; padding: 0; margin: 0; -webkit-appearance: none; appearance: none; }
        .header-ticker { overflow: hidden; border-top: 0.15cm solid #005099; background: #FFFFFF; position: relative; }
        .header-ticker-track { display: flex; flex-wrap: nowrap; align-items: center; width: max-content; padding: 7px 0; will-change: transform; animation-name: ticker-ltr; animation-duration: 28s; animation-timing-function: linear; animation-iteration-count: infinite; }
        .header-ticker-track.is-rtl { animation-name: ticker-rtl; }
        .header-ticker-track.is-static { animation: none; width: 100%; justify-content: center; }
        .header-ticker-group { display: flex; flex-wrap: nowrap; align-items: center; gap: 44px; padding-right: 44px; flex-shrink: 0; }

        .header-ticker-item { display: inline-flex; align-items: center; gap: 10px; color: #000000; font-size: 19px; font-weight: 800; white-space: nowrap; letter-spacing: 0.01em; text-decoration: none; }
        .header-ticker-link { cursor: pointer; }
        .header-ticker-link:hover { opacity: 0.75; }
        .header-ticker-logo { height: 28px; width: auto; object-fit: contain; display: block; }
        .header-ticker-dot { width: 5px; height: 5px; border-radius: 999px; background: #005099; flex-shrink: 0; }
        @keyframes ticker-ltr { 0% { transform: translate3d(-50%, 0, 0); } 100% { transform: translate3d(0, 0, 0); } }
        @keyframes ticker-rtl { 0% { transform: translate3d(0, 0, 0); } 100% { transform: translate3d(-50%, 0, 0); } }
        @media (max-width: 980px) {
          .header-inner { justify-content: space-between; gap: 10px; padding: 8px 14px; position: relative; }
          .mobile-toggle { display: inline-flex !important; order: 0; margin-left: 0; margin-right: 0; z-index: 60; background: #FFFFFF !important; border-radius: 8px; box-shadow: 0 0 0 4px #FFFFFF; }
          .brand { position: absolute; left: 50%; transform: translateX(-50%); width: max-content; max-width: calc(100% - 160px); flex: none; justify-content: center; padding: 0; order: 1; }
          .brand-company { text-align: center; white-space: nowrap; font-size: 24px; }
          .header-ticker { display: block; }
          .header-ticker-track { padding: 6px 0; }
          .header-ticker-group { gap: 28px; padding-right: 28px; }
          .header-ticker-item { font-size: 14px !important; gap: 8px; }
          .header-ticker-logo { height: 22px; }
          .main-nav {
            display: flex !important;
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            width: min(320px, 86vw);
            background: #FFFFFF;
            border-right: 1px solid rgba(0,0,0,0.08);
            box-shadow: 8px 0 24px rgba(15,23,42,0.12);
            padding: 16px 16px 24px;
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
            margin-left: 0;
            transform: translateX(-105%);
            transition: transform 180ms ease;
            z-index: 70;
            overflow-y: auto;
          }
          .main-nav.is-open { transform: translateX(0); }
          .mobile-overlay { display: block; position: fixed; inset: 0; background: rgba(15,23,42,0.35); border: 0; padding: 0; margin: 0; z-index: 65; }
          .mobile-nav-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 0 14px; margin-bottom: 8px; border-bottom: 1px solid rgba(0,0,0,0.08); }
          .mobile-nav-title { font-size: 14px; font-weight: 700; color: #0f172a; letter-spacing: 0.02em; }
          .mobile-nav-close { width: 38px; height: 38px; }
          :global(.main-nav .nav-link) { display: flex !important; align-items: center; justify-content: flex-start; min-height: 48px; width: 100%; padding: 12px 14px; font-size: 15px; font-weight: 600; color: #111827; border: 1px solid rgba(0,0,0,0.12); border-radius: 10px; box-sizing: border-box; background: #FFFFFF; margin: 0; text-align: left; }
          :global(.main-nav .nav-link:hover), :global(.main-nav .nav-link.active) { background: rgba(0,80,153,0.06); color: #005099; border-color: rgba(0,80,153,0.18); }
          :global(.main-nav .nav-link-btn) { justify-content: flex-start; width: 100%; text-align: left; }
          :global(.main-nav .nav-phone) { display: flex !important; align-items: center; gap: 10px; margin-top: 0; color: #111827; font-weight: 600; }
          .mobile-lang { display: block; margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(0,0,0,0.08); }
          .mobile-lang-label { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px; }
          .mobile-lang-select { width: 100%; max-width: none; height: 40px; background: #fff; color: #111; }
          .header-actions { margin-left: auto; padding-left: 0; border-left: none; gap: 6px; flex-shrink: 0; align-items: center; order: 2; }
          .header-actions .lang-switcher { display: none; }
          .header-actions :global(a.icon-btn) { display: none !important; }
        }
        @media (max-width: 560px) {
          .header-actions :global(.header-contact) { display: none !important; }
          .header-inner { gap: 8px; padding: 8px 10px; }
          .brand { max-width: calc(100% - 150px); flex: 1 1 auto; margin-left: 0; }
          .brand-company { font-size: 22px; white-space: nowrap; line-height: 1; }
          .header-actions { gap: 4px; margin-left: auto; flex-wrap: nowrap; }
          .header-actions :global(.icon-btn) { width: 38px; height: 38px; margin-top: 0; margin-left: 0; }
        }
        @media (max-width: 420px) {
          .header-inner { gap: 6px; padding: 8px 8px; }
          .brand { max-width: calc(100% - 140px); }
          .brand-company { font-size: 18px; line-height: 1; white-space: nowrap; }
          .icon-btn { width: 36px; height: 36px; }
          .mobile-toggle { width: 36px; height: 36px; }
        }
        @media (max-width: 360px) {
          .brand-company { font-size: 15px; }
          .lang-select { max-width: 82px; font-size: 10px; }
          .header-actions { gap: 2px; }
        }
      `}</style>
    </>
  );
}

























