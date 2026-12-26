import Link from "next/link";
import { ArrowRight, Search, MessageCircle, Wrench, ShoppingCart, Banknote } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { HaremAltinTicker } from "@/components/harem-altin-ticker";
import { MarketTicker } from "@/components/market-ticker";
import { NezihBroadcastDock } from "@/components/nezih-broadcast-dock";
import { BinanceTicker } from "@/components/binance-ticker";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "@/components/product-card";
import { HeroBrandCards } from "@/components/hero-brand-cards";
import MarketRatesLive from "@/components/market-rates-live";
import { HeroSlider } from "@/components/hero-slider";
import { getMarketRates } from "@/lib/market-rates";
import { cookies } from "next/headers";
import { getLocale, normalizeLang, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

async function getData() {
  try {
    const [products, categories, total, ads] = await Promise.all([
      prisma.product.findMany({
        where: { active: true },
        include: { category: true },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 8,
      }),
      prisma.category.findMany({
        orderBy: { order: "asc" },
        include: { _count: { select: { products: true } } },
      }),
      prisma.product.count({ where: { active: true } }),
      prisma.ad.findMany({ where: { active: true, placement: "ust" }, orderBy: { createdAt: "desc" }, take: 1 }),
    ]);
    return { products, categories, total, ads };
  } catch {
    return { products: [] as any[], categories: [] as any[], total: 0, ads: [] as any[] };
  }
}
export default async function HomePage() {
  const { products, categories, total, ads } = await getData();
  const settings = await getSettings();
  const cookieStore = await cookies();
  const lang = normalizeLang(cookieStore.get("lang")?.value || (settings as any).siteLanguage || "tr");
  const loc = getLocale(lang);

  const cargoList: Array<{name?:string; image?:string; bg?:string; imgWidth?:string; imgHeight?:string; imgScale?:string; imgShiftX?:string; imgShiftY?:string; url?:string}> = (() => {
    const defaults = [
      { name: "Aras Kargo", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", url: "" },
      { name: "Yurtiçi Kargo", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", url: "" },
      { name: "Sürat Kargo", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", url: "" },
      { name: "FedEx", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", url: "" },
      { name: "UPS", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", url: "" },
      { name: "DHL", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", url: "" }
    ];
    try {
      const v = JSON.parse(((settings as any).cargoBrands) || "[]");
      const arr = Array.isArray(v) ? v : [];
      const base = arr.length ? arr : defaults;
      return Array.from({ length: 6 }, (_, i) => {
        const x: any = base[i] || defaults[i] || {};
        return { name: String(x?.name || (defaults[i] as any)?.name || ""), image: String(x?.image || ""), bg: String(x?.bg || ""), imgWidth: String(x?.imgWidth || ""), imgHeight: String(x?.imgHeight || ""), imgScale: String(x?.imgScale || ""), imgShiftX: String(x?.imgShiftX || ""), imgShiftY: String(x?.imgShiftY || ""), url: String(x?.url || x?.href || "") };
      });
    } catch { return defaults as any; }
  })();

  const cargoLogoBg = ((settings as any).cargoLogoBg || "").trim();
  const showStock = (settings as any).showStock !== "0";
  const showPrice = (settings as any).showPrice !== "0";
  const showDiscountBadge = (settings as any).showDiscountBadge !== "0";
  const showCategoryBadge = (settings as any).showCategoryBadge !== "0";
  const showDiscountPercent = (settings as any).showDiscountPercent !== "0";
  const discountBadgeText = (settings as any).discountBadgeText || "Flaş İndirim";
  const productImageBg = (settings as any).productImageBg || "#FFFFFF";
  const productBodyBg = (settings as any).productBodyBg || "#FFFFFF";
  const productStripEnabled = ((settings as any).productStripEnabled ?? "0") === "1";
  const productStripHeight = Math.max(4, Math.min(80, parseInt((settings as any).productStripHeight || "24", 10) || 24));
  const productStripBg = (settings as any).productStripBg || "#0b2659";
  const productStripText = (settings as any).productStripText || "";
  const productStripTextColor = (settings as any).productStripTextColor || "#FFFFFF";
  const productStripFontSize = Math.max(10, Math.min(28, parseInt((settings as any).productStripFontSize || "13", 10) || 13));
  const productStripIcon = (settings as any).productStripIcon || "none";
  const productStripImage = (settings as any).productStripImage || "";
  const productStripLink = (settings as any).productStripLink || "";
  const productStripScroll = (settings as any).productStripScroll === "1";
  const productStripSpeed = Math.max(6, Math.min(60, parseInt((settings as any).productStripSpeed || "18", 10) || 18));
  const productStripDirection = (settings as any).productStripDirection === "right" ? "right" : "left";
  const productStripFontFamily = (settings as any).productStripFontFamily || "";
  let productStripOverrides: Record<string, any> = {};
  try { productStripOverrides = JSON.parse((settings as any).productStripOverrides || "{}") || {}; } catch {}

  return (
    <>
      <StoreTheme page="home" />
      <style>{`
        .home-products .product-card, .home-products .product-body, .home-products .product-media { background: #FFFFFF !important; }
        .home-products .product-name { color: #000000 !important; }
        .home-products .product-price { color: #000000 !important; }
        .cargo-section .sponsor-grid { justify-content: center; align-items: stretch; }
      `}</style>
      <a href="#icerik" className="skip-link">İçeriğe atla</a>
      <SiteHeader />
      <main id="icerik">
        <style>{`@media(min-width:901px){.hero-slider-section{margin-top:calc(-10px - 1.2cm) !important;}} @media(max-width:900px){.hero-slider-section{margin-top:0.3cm !important;padding-top:0 !important;overflow:clip;}}`}</style>
        <section className="hero hero--slider hero-slider-section" aria-label={t(loc,'home.heroTitle')} style={{ borderRadius: 16, overflow: 'hidden', background: ((settings as any).heroSliderBg || '#005099') }}>
          <HeroSlider bg={(settings as any).heroSliderBg || ""} titleColor={(settings as any).heroSlideTitleColor || ""} textColor={(settings as any).heroSlideTextColor || ""} eyebrowColor={(settings as any).heroSlideEyebrowColor || ""} slides={(() => { try { const v = JSON.parse((settings as any).heroSlides || "[]"); if (Array.isArray(v) && v.length) return v; } catch {} return undefined; })()} />
        </section>



        <div style={{ marginTop: "calc(12px + 0.5cm)", marginBottom: 12 }}>
          <NezihBroadcastDock />
        </div>

        <section className="machine-promo promo-yedek" aria-label="Yedek Par?a Tan?t?m" style={{ background: (settings as any).promoYedekSectionBg || "#FFFFFF" }}>
          <div className="container">
            <div className="machine-promo-grid">
              {[
                {
                  key: "shima",
                  href: "/urunler?grup=shima-yedek-parcalari",
                  img: (settings as any).promoYedekShimaImage || "/uploads/promo-shima-yedek.png",
                  scale: (settings as any).promoYedekShimaScale || "1",
                  x: (settings as any).promoYedekShimaX || "0",
                  y: (settings as any).promoYedekShimaY || "0",
                  rotate: (settings as any).promoYedekShimaRotate || "0",
                  bg: (settings as any).promoYedekShimaBg || "#FFFFFF",
                  text: (settings as any).promoYedekShimaBtnText || "YEDEK PARÇA LİSTESİ",
                  alt: "SHIMA Yedek Par?alar?",
                },
                {
                  key: "stoll",
                  href: "/urunler?grup=stoll-yedek-parcalari",
                  img: (settings as any).promoYedekStollImage || "/uploads/promo-stoll-yedek.png",
                  scale: (settings as any).promoYedekStollScale || "1",
                  x: (settings as any).promoYedekStollX || "0",
                  y: (settings as any).promoYedekStollY || "0",
                  rotate: (settings as any).promoYedekStollRotate || "0",
                  bg: (settings as any).promoYedekStollBg || "#FFFFFF",
                  text: (settings as any).promoYedekStollBtnText || "YEDEK PARÇA LİSTESİ",
                  alt: "STOLL Yedek Par?alar?",
                },
              ].map((c) => (
                <div key={c.key} className={"machine-promo-card" + (c.key === 'shima' ? " promo-yedek-shima-shift" : "") + (c.key === 'stoll' ? " promo-yedek-stoll-shift" : "")} style={{ background: c.bg }}>
                  <div className="machine-promo-media" style={{ background: c.bg }}>
                    <img
                      src={c.img}
                      alt={c.alt}
                      className="machine-promo-img"
                      loading="lazy"
                      style={{ transform: `translate(${c.x}px, ${c.y}px) scale(${c.scale}, ${(c as any).scaleY || c.scale}) rotate(${c.rotate}deg)`, transformOrigin: "center center" }}
                    />
                  </div>
                  <Link
                    href={c.href}
                    className="machine-promo-btn"
                    style={{ background: (settings as any).promoYedekBtnBg || "#0b2659", color: (settings as any).promoYedekBtnColor || "#FFFFFF", fontSize: `${(settings as any).promoYedekBtnFontSize || "17"}px` }}
                  >
                    {c.text}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        
        <section className="machine-promo" aria-label="Makina Tan?t?m" style={{ background: (settings as any).promoSectionBg || "#FFFFFF" }}>
          <div className="container">
            <div className="machine-promo-grid">
              {[
                {
                  key: "shima",
                  href: "/urunler?grup=shima-makinalari",
                  img: (settings as any).promoShimaImage || "/uploads/promo-shima.png",
                  scale: (settings as any).promoShimaScale || "1",
                  x: (settings as any).promoShimaX || "0",
                  y: (settings as any).promoShimaY || "0",
                  rotate: (settings as any).promoShimaRotate || "0",
                  bg: (settings as any).promoShimaBg || "#FFFFFF",
                  text: (settings as any).promoShimaBtnText || "İKİNCİ EL MAKİNA LİSTESİ",
                  alt: "SHIMA Makinalar?",
                },
                {
                  key: "stoll",
                  href: "/urunler?grup=stoll-makinalari",
                  img: (settings as any).promoStollImage || "/uploads/promo-stoll.png",
                  scale: (settings as any).promoStollScale || "1",
                  x: (settings as any).promoStollX || "0",
                  y: (settings as any).promoStollY || "0",
                  rotate: (settings as any).promoStollRotate || "0",
                  bg: (settings as any).promoStollBg || "#FFFFFF",
                  text: (settings as any).promoStollBtnText || "İKİNCİ EL MAKİNA LİSTESİ",
                  alt: "STOLL Makinalar?",
                },
              ].map((c) => (
                <div key={c.key} className={"machine-promo-card" + (c.key === 'shima' ? " promo-yedek-shima-shift" : "") + (c.key === 'stoll' ? " promo-yedek-stoll-shift" : "")} style={{ background: c.bg }}>
                  <div className="machine-promo-media" style={{ background: c.bg }}>
                    <img
                      src={c.img}
                      alt={c.alt}
                      className="machine-promo-img"
                      loading="lazy"
                      style={{ transform: `translate(${c.x}px, ${c.y}px) scale(${c.scale}, ${(c as any).scaleY || c.scale}) rotate(${c.rotate}deg)`, transformOrigin: "center center" }}
                    />
                  </div>
                  <Link
                    href={c.href}
                    className="machine-promo-btn"
                    style={{ background: (settings as any).promoBtnBg || "#0b2659", color: (settings as any).promoBtnColor || "#FFFFFF", fontSize: `${(settings as any).promoBtnFontSize || "16"}px` }}
                  >
                    {c.text}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="machine-promo" aria-label="Makina Tanıtım" style={{ background: (settings as any).promoSectionBg || "#FFFFFF" }}>
          <div className="container">
            <div className="machine-promo-grid">
              {[
                {
                  key: "shima",
                  href: "/urunler?grup=shima-makinalari",
                  img: "/uploads/home-promo-gemini-89c35b.png",
                  scale: "1.08", x: "0", y: "0", rotate: "0",
                  bg: "#FAF8F5",
                  text: "",
                  alt: "SHIMA Makinaları",
                },
                {
                  key: "stoll",
                  href: "/urunler?grup=stoll-makinalari",
                  img: "/uploads/home-promo-gemini-20f80d.png",
                  scale: "1", x: "0", y: "0", rotate: "0",
                  bg: "#FAF8F5",
                  text: "",
                  alt: "STOLL Makinaları",
                },
              ].map((c) => (
                <div key={c.key} className={"machine-promo-card" + (c.key === 'shima' ? " promo-yedek-shima-shift" : "") + (c.key === 'stoll' ? " promo-yedek-stoll-shift" : "")} style={{ background: c.bg, padding: (c.key === 'stoll' || (c as any).stripText) ? 0 : undefined, overflow: c.key === 'stoll' ? 'visible' : undefined }}>
                  <div className="machine-promo-media" style={{ background: c.bg, overflow: (c.key === 'stoll' || (c as any).stripText) ? 'hidden' : undefined, height: ((c.key === 'stoll' && ((c as any).overlayImg || (c as any).stripText))) ? 'auto' : undefined, position: ((c as any).overlayImg || (c as any).stripText) ? 'relative' : undefined, borderRadius: (c.key === 'shima' && (c as any).stripText) ? '12px' : undefined }}>
                    {c.img ? <img
                      src={c.img}
                      alt={c.alt}
                      className={"machine-promo-img" + (c.key === 'stoll' ? " promo-stoll-base-mobilefix" : "")}
                      loading="lazy"
                      style={{ width: '100%', height: (c.key === 'stoll' && (c as any).overlayImg) ? 'auto' : '100%', objectFit: (c.key === 'stoll' && (c as any).overlayImg) ? 'contain' : 'cover', objectPosition: 'center', display: 'block', transform: `translate(${c.x}px, ${c.y}px) scale(${c.scale}, ${(c as any).scaleY || c.scale}) rotate(${c.rotate}deg)`, transformOrigin: "center center" }}
                    /> : null}
                    {(c as any).stripText ? (
                      <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '12%', background: '#0b2659', zIndex: 1, pointerEvents: 'none', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: c.key === 'shima' ? 'clamp(3px, 0.48vw, 8px)' : 'clamp(2px, 0.45vw, 8px)', whiteSpace: 'nowrap', color: '#FFFFFF', fontSize: c.key === 'shima' ? 'clamp(6.5px, 0.84vw, 12.7px)' : 'clamp(9px, 0.86vw, 13px)', fontWeight: c.key === 'shima' ? 900 : 800, letterSpacing: c.key === 'shima' ? '0.03em' : '0.02em', textTransform: 'uppercase', lineHeight: 1 }}>
                          {(() => { const raw = String((c as any).stripText); const sep = raw.includes('|') ? '|' : '/'; return raw.split(sep).map((part, i, arr) => (
                            <span key={i} style={{ display: 'contents' }}>
                              <span>{part.trim()}</span>
                              {i < arr.length - 1 ? <span style={{opacity:0.7}}>{sep}</span> : null}
                            </span>
                          )); })()}
                        </div>
                      </div>
                    ) : null}

                  </div>
                  {c.text ? (
                    <Link
                      href={c.href}
                      className="machine-promo-btn"
                      style={{ background: (settings as any).promoBtnBg || "#0b2659", color: (settings as any).promoBtnColor || "#FFFFFF", fontSize: `${(settings as any).promoBtnFontSize || "16"}px` }}
                    >
                      {c.text}
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>


        {((settings as any).homeBannerImage !== '') && (
        <section className="section home-banner-section" aria-label="Tanıtım" style={{ padding: '24px 0', marginTop: '0.9cm', background: ((settings as any).homeBannerBg || '#FFFFFF') }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
            <img
              className="home-banner-img"
              src={String((settings as any).homeBannerImage || '/uploads/home-banner-gemini-ecd172.jpg')}
              alt="Nezih Makina tanıtım"
              loading="lazy"
              style={{ width: 'calc(100% + 46px)', minWidth: 'calc(100% + 46px)', maxWidth: '1261px', height: '659px', objectFit: 'cover', objectPosition: 'center', borderRadius: '12px', display: 'block', flexShrink: 0, transform: 'translateX(-11px)' }}
            />
          </div>
          <style>{`
            @media (max-width: 700px) {
              .home-banner-section { padding: 16px 0 !important; margin-top: 0.4cm !important; }
              .home-banner-section .container { padding-left: 12px; padding-right: 12px; }
              .home-banner-img {
                width: 100% !important;
                min-width: 0 !important;
                max-width: 100% !important;
                height: auto !important;
                max-height: none !important;
                min-height: 0 !important;
                transform: none !important;
                border-radius: 10px !important;
                object-fit: contain !important;
              }
            }
          `}</style>
        
        </section>
        )}

        <section className="section sponsor-section cargo-section" style={{ marginTop: '0.5cm' }} aria-label={lang==='tr' ? 'Kargo ve Para Transferi' : lang==='en' ? 'Cargo and Money Transfer' : lang==='ar' ? 'الشحن وتحويل الأموال' : 'Envio e Transferência'}>
          <div className="container">

            <style>{`
              .transfer-boxes-row{max-width:100%;margin-left:auto;margin-right:auto;}
              .transfer-box--left{transform:translateX(1cm);}
              .transfer-box--right{transform:translateX(-1cm);}
              .transfer-box{max-width:calc(50% - 12px) !important;box-sizing:border-box;}
              @media(max-width:1100px){.transfer-boxes-row{margin-top:-8px !important;gap:14px !important}.transfer-box{margin-left:0 !important;width:min(530px, calc(50% - 7px)) !important;}.transfer-box--left,.transfer-box--right{transform:none !important;}}
              @media(max-width:700px){.transfer-box{margin-left:0 !important;width:calc(50% - 6px) !important;max-width:100% !important;height:110px !important;align-items:center !important;padding:6px !important;}.transfer-box--left img{transform:none !important;max-width:none !important;max-height:none !important;width:100% !important;height:100% !important;object-fit:cover !important;object-position:center !important;} .transfer-box--right img{transform:none !important;max-width:100% !important;max-height:100% !important;width:100% !important;height:100% !important;object-fit:contain !important;object-position:center !important;} .transfer-boxes-row{gap:12px !important;margin-top:-60px !important;flex-wrap:nowrap !important;}}
              @media(max-width:420px){.transfer-box{width:calc(50% - 5px) !important;height:100px !important;padding:5px !important;}.transfer-box--left img{transform:none !important;max-width:none !important;max-height:none !important;width:100% !important;height:100% !important;object-fit:cover !important;object-position:center !important;} .transfer-box--right img{transform:none !important;max-width:100% !important;max-height:100% !important;width:100% !important;height:100% !important;object-fit:contain !important;object-position:center !important;} .transfer-boxes-row{gap:10px !important;margin-top:-60px !important;}}
            `}</style>
            <div className="transfer-boxes-row transfer-mobile-fix" style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '24px', marginTop: '-0.5cm' }}>
              {(() => {
                const b1 = {
                  bg: ((settings as any).transferBox1Bg || '#FFFFFF'),
                  w: Math.min(1200, Math.max(100, parseInt(String((settings as any).transferBox1Width || '510'),10) || 510)),
                  h: Math.min(600, Math.max(60, parseInt(String((settings as any).transferBox1Height || '128'),10) || 128)),
                  img: String((settings as any).transferBox1Image || ''),
                  off: parseInt(String((settings as any).transferBox1Offset || '0'),10) || 0,
                  imgW: parseInt(String((settings as any).transferBox1ImgWidth || ''),10) || 0,
                  imgH: parseInt(String((settings as any).transferBox1ImgHeight || ''),10) || 0,
                };
                const b2 = {
                  bg: ((settings as any).transferBox2Bg || '#FFFFFF'),
                  w: Math.min(1200, Math.max(100, parseInt(String((settings as any).transferBox2Width || '510'),10) || 510)),
                  h: Math.min(600, Math.max(60, parseInt(String((settings as any).transferBox2Height || '128'),10) || 128)),
                  img: String((settings as any).transferBox2Image || ''),
                  off: parseInt(String((settings as any).transferBox2Offset || '0'),10) || 0,
                  imgW: parseInt(String((settings as any).transferBox2ImgWidth || ''),10) || 0,
                  imgH: parseInt(String((settings as any).transferBox2ImgHeight || ''),10) || 0,
                };
                const Box = ({b, cls}:{b:any; cls?:string}) => (
                  <div className={("transfer-box " + (cls||"")).trim()} style={{ width: b.w + 'px', maxWidth: '100%', height: b.h + 'px', border: '1.5px solid #111111', borderRadius: '12px', background: b.bg, marginLeft: b.off + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '8px' }}>
                    {b.img ? <img src={b.img} alt="Para Transferi" style={{ width: b.imgW ? b.imgW + 'px' : 'auto', height: b.imgH ? b.imgH + 'px' : '100%', maxWidth: b.imgW ? undefined : '100%', maxHeight: b.imgH ? undefined : '100%', objectFit: 'contain', display: 'block' }} /> : null}
                  </div>
                );
                return <><Box b={b1} cls="transfer-box--left" /><Box b={b2} cls="transfer-box--right" /></>;
              })()}
            </div>
            <div className="sponsor-grid cargo-logo-grid" style={{ marginTop: '0cm' }}>
              {cargoList.map((s, i) => {
                const bg = (s.bg || "").trim() || cargoLogoBg || '#FFFFFF';
                const w = (s as any).imgWidth ? (String((s as any).imgWidth).match(/px|%$/) ? String((s as any).imgWidth) : String((s as any).imgWidth) + "px") : undefined;
                const h = (s as any).imgHeight ? (String((s as any).imgHeight).match(/px|%$/) ? String((s as any).imgHeight) : String((s as any).imgHeight) + "px") : undefined;
                const scRaw = (s as any).imgScale ? parseFloat(String((s as any).imgScale)) : NaN;
                const shiftX = (s as any).imgShiftX !== "" && (s as any).imgShiftX !== undefined ? (parseInt(String((s as any).imgShiftX),10) || 0) : 0;
                const shiftY = (s as any).imgShiftY !== "" && (s as any).imgShiftY !== undefined ? (parseInt(String((s as any).imgShiftY),10) || 0) : 0;
                const transforms = [];
                if (shiftX !== 0 || shiftY !== 0) transforms.push('translate(' + shiftX + 'px, ' + shiftY + 'px)');
                if (Number.isFinite(scRaw) && scRaw > 0 && scRaw !== 1) transforms.push('scale(' + scRaw + ')');
                const imgStyle: any = { maxWidth: w ? "none" : "100%", maxHeight: h ? "none" : "100%", width: w || "auto", height: h || "100%", objectFit: "contain", display: "block", transform: transforms.length ? transforms.join(' ') : undefined };
                const href = String((s as any).url || (s as any).href || "").trim();
                const CardTag: any = href ? 'a' : 'div';
                const cardProps: any = href ? { href, target: href.startsWith('http') ? '_blank' : undefined, rel: href.startsWith('http') ? 'noopener noreferrer' : undefined } : {};
                return (
                <CardTag key={(s.name || 'cargo') + '-' + i} className="sponsor-card cargo-logo-card cargo-logo-card-link" style={{ textDecoration: 'none', cursor: href ? 'pointer' : 'default' }} {...cardProps}>
                  <div className="sponsor-logo-wrap cargo-logo-wrap" style={{ background: bg }}>
                    {s.image ? <img src={s.image} alt={s.name || 'Kargo'} className="sponsor-logo cargo-logo-img" loading="lazy" style={imgStyle} /> : <span className="sponsor-empty" aria-hidden="true"></span>}
                  </div>
                </CardTag>
              );})}
            </div>
            <style>{`
              .cargo-logo-grid{display:grid !important;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;align-items:stretch;}
              .cargo-logo-card{background:#fff;border:1.5px solid #111111;border-radius:10px;overflow:hidden;box-shadow:0 1px 2px rgba(15,23,42,0.04);}
              .cargo-logo-wrap{height:96px;display:flex;align-items:center;justify-content:center;padding:10px 10px;background:#fff;}
              .cargo-logo-img{max-width:100%;max-height:100%;width:auto;height:100%;object-fit:contain;display:block;}
              .cargo-logo-card-link{transition:transform 150ms ease, box-shadow 150ms ease, border-color 150ms ease;}
              .cargo-logo-card-link:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(15,23,42,0.10);border-color:#111111;}
              @media (max-width: 1100px){.cargo-logo-grid{grid-template-columns:repeat(3,minmax(0,1fr));}}
              @media (max-width: 700px){.cargo-logo-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}.cargo-logo-wrap{height:76px;padding:8px 5px;}}
              @media (max-width: 420px){.cargo-logo-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.cargo-logo-wrap{height:72px;padding:8px 5px;}}
            `}</style>
          </div>
        </section>

        <section className="section seo-services-section" aria-label="Nezih Makina Hizmetleri" style={{ padding: '40px 0 8px' }}>
          <div className="container">
            <div className="section-head" style={{ textAlign: 'center', marginBottom: 24, alignItems: 'center', display: 'flex', flexDirection: 'column' }}>
              <p className="eyebrow" style={{ justifyContent: 'center', width: '100%', textAlign: 'center' }}>Nezih Makina</p>
              <h2 className="section-title" style={{ textAlign: 'center', width: '100%' }}>Yedek Parça, Makina ve Teknik Hizmet</h2>
              <p className="section-lead" style={{ textAlign: 'center', marginLeft: 'auto', marginRight: 'auto', maxWidth: 760, width: '100%' }}>
                Shıma Seıkı ve Stoll triko makineleri için yedek parça tedariği, makina satışı ve plaka yıkama-bakım hizmeti sunuyoruz.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              <div className="howto-card" style={{ color: 'inherit', display: 'block' }}>
                <div className="howto-top"><Wrench size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">Shıma Seıkı Yedek Parça</p>
                <p className="howto-card-text">Shıma Seıkı triko makineleri için uyumlu yedek parçaları inceleyin.</p>
              </div>
              <div className="howto-card" style={{ color: 'inherit', display: 'block' }}>
                <div className="howto-top"><Wrench size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">Stoll Yedek Parça</p>
                <p className="howto-card-text">Stoll triko makineleri için yedek parça ve makina çözümleri.</p>
              </div>
              <div className="howto-card" style={{ color: 'inherit', display: 'block' }}>
                <div className="howto-top"><Wrench size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">Kafa Bakımı ve Plaka Yıkama</p>
                <p className="howto-card-text">Shıma Seıkı ve Stoll triko makineleri için kafa bakımı ve plaka yıkama hizmeti.</p>
              </div>
              <div className="howto-card" style={{ color: 'inherit', display: 'block' }}>
                <div className="howto-top"><ShoppingCart size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">Tüm Yedek Parçalar</p>
                <p className="howto-card-text">Tüm ürün ve yedek parça kataloğumuzu keşfedin, hızlı teklif alın.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="section howto-section" aria-label={t(loc,'home.bannerTitle')}>
          <div className="container">
            <div className="howto-head" style={{ textAlign: 'center' }}>
              <h2 className="howto-title" style={{ textAlign: 'center' }}>{lang==='tr' ? 'Doğru Parça, Doğru Zamanda' : lang==='en' ? 'The Right Part, Right on Time' : lang==='ar' ? 'القطعة الصحيحة في الوقت المناسب' : 'A Peça Certa, na Hora Certa'}</h2>
              <p className="howto-lead" style={{ textAlign: 'center', marginLeft: 'auto', marginRight: 'auto' }}>{lang==='tr' ? '3 adımda ürününüzü bulun ve siparişinizi iletin.' : lang==='en' ? 'Find your product and place your order in 3 steps.' : lang==='ar' ? 'اعثر على منتجك واطلبه في 3 خطوات.' : 'Encontre seu produto e faça seu pedido em 3 passos.'}</p>
            </div>
            <div className="howto-grid">
              <div className="howto-card">
                <div className="howto-top"><Wrench size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">{lang==='tr' ? 'Ürünü bulun' : lang==='en' ? 'Find the product' : lang==='ar' ? 'اعثر على المنتج' : 'Encontre o produto'}</p>
                <p className="howto-card-text">{lang==='tr' ? 'Parça kodunu veya ürün adını arayın.' : lang==='en' ? 'Search by part code or product name.' : lang==='ar' ? 'ابحث برمز القطعة أو اسم المنتج.' : 'Pesquise pelo código da peça ou nome do produto.'}</p>
              </div>
              <div className="howto-card">
                <div className="howto-top"><ShoppingCart size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">{lang==='tr' ? 'Sepete ekleyin' : lang==='en' ? 'Add to cart' : lang==='ar' ? 'أضف إلى السلة' : 'Adicione ao carrinho'}</p>
                <p className="howto-card-text">{lang==='tr' ? 'İstediğiniz ürünleri sepete ekleyin.' : lang==='en' ? 'Add the products you want to the cart.' : lang==='ar' ? 'أضف المنتجات التي تريدها إلى السلة.' : 'Adicione os produtos desejados ao carrinho.'}</p>
              </div>
              <div className="howto-card">
                <div className="howto-top"><MessageCircle size={22} aria-hidden="true" /></div>
                <p className="howto-card-title">{lang==='tr' ? "WhatsApp'tan gönderin" : lang==='en' ? 'Send via WhatsApp' : lang==='ar' ? 'أرسل عبر واتساب' : 'Envie pelo WhatsApp'}</p>
                <p className="howto-card-text">{lang==='tr' ? 'Siparişinizi tek tıkla bize iletin.' : lang==='en' ? 'Send your order to us with one click.' : lang==='ar' ? 'أرسل طلبك إلينا بنقرة واحدة.' : 'Envie seu pedido para nós com um clique.'}</p>
              </div>
            </div>
            <style>{`
              .howto-section{padding:40px 0 48px;}
              .howto-head{margin-bottom:22px;}
              .howto-title{margin:6px 0 10px;font-size:clamp(30px,4vw,44px);line-height:1.15;color:#0f172a;font-weight:800;letter-spacing:-0.01em;}
              .howto-lead{margin:0;color:#475569;font-size:17px;line-height:1.7;max-width:720px;}
              .howto-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;}
              .howto-card{background:#fff;border:1px solid #D7DFE8;border-radius:14px;padding:20px 18px;box-shadow:0 1px 2px rgba(15,23,42,0.04);}
              .howto-top{width:44px;height:44px;border-radius:10px;background:#EEF5FF;color:#0B4F8A;display:flex;align-items:center;justify-content:center;margin-bottom:12px;}
              .howto-card-title{margin:0 0 6px;font-size:16px;font-weight:700;color:#0f172a;}
              .howto-card-text{margin:0;font-size:14px;line-height:1.6;color:#475569;}
              @media (max-width: 900px){.howto-grid{grid-template-columns:1fr;}.howto-card{text-align:center;}.howto-top{margin-left:auto;margin-right:auto;}.howto-head{text-align:center !important;}.howto-lead{margin-left:auto !important;margin-right:auto !important;}}
            `}</style>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
