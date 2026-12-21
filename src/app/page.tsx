import Link from "next/link";
import { ArrowRight, Search, MessageCircle, Wrench, ShoppingCart, Banknote } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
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

  const workBrandList: Array<{name?:string; image?:string; bg?:string; imgWidth?:string; imgHeight?:string; imgScale?:string; imgShiftX?:string; imgShiftY?:string; imgColor?:string; url?:string}> = (() => {
    const defaults = Array.from({ length: 18 }, () => ({ name: "", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", imgColor: "", url: "" }));
    try {
      const v = JSON.parse(((settings as any).workBrands) || "[]");
      const arr = Array.isArray(v) ? v : [];
      const base = arr.length ? arr : defaults;
      return Array.from({ length: 18 }, (_, i) => {
        const x: any = base[i] || defaults[i] || {};
        return { name: String(x?.name || x?.main || ""), image: String(x?.image || ""), bg: String(x?.bg || ""), imgWidth: String(x?.imgWidth || ""), imgHeight: String(x?.imgHeight || ""), imgScale: String(x?.imgScale || ""), imgShiftX: String(x?.imgShiftX || ""), imgShiftY: String(x?.imgShiftY || ""), imgColor: String(x?.imgColor || ""), url: String(x?.url || "") };
      });
    } catch { return defaults; }
  })();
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

  const brandLogoBg = ((settings as any).brandLogoBg || "").trim();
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
        <style>{`@media(min-width:901px){.hero-slider-section{margin-top:calc(-10px - 2cm) !important;}} @media(max-width:900px){.hero-slider-section{margin-top:0 !important;padding-top:0 !important;overflow:clip;}}`}</style>
        <section className="hero hero--slider hero-slider-section" aria-label={t(loc,'home.heroTitle')}>
          <HeroSlider bg={(settings as any).heroSliderBg || ""} slides={(() => { try { const v = JSON.parse((settings as any).heroSlides || "[]"); if (Array.isArray(v) && v.length) return v; } catch {} return undefined; })()} />
        </section>

        <section className="hero-search" aria-label="Ürün arama">
          <div className="container">
            <MarketRatesLive />
            <div className="hero-brand-links" style={{ marginTop: '16px' }}>
              <HeroBrandCards
                mediaBg={(settings as any).heroBrandCardsBg || ""}
                bodyBg={(settings as any).heroBrandCardsBodyBg || ""}
                cfg={{
                  shimaImage: (settings as any).heroCardShimaImage || "",
                  shimaBg: (settings as any).heroCardShimaBg ?? "",
                  shimaScale: (settings as any).heroCardShimaScale || "2.3",
                  shimaOffsetX: (settings as any).heroCardShimaOffsetX || "0",
                  shimaOffsetY: (settings as any).heroCardShimaOffsetY || "0",
                  shimaFilter: (settings as any).heroCardShimaFilter || "none",
                  shimaBtnText: (settings as any).heroCardShimaBtnText || "",
                  shimaBtnColor: (settings as any).heroCardShimaBtnColor || "#111827",
                  shimaBtnBg: (settings as any).heroCardShimaBtnBg ?? "#FFFFFF",
                  shimaBodyBg: (settings as any).heroCardShimaBodyBg ?? "#005099",
                  stollImage: (settings as any).heroCardStollImage || "",
                  stollBg: (settings as any).heroCardStollBg ?? "",
                  stollScale: (settings as any).heroCardStollScale || "2",
                  stollOffsetX: (settings as any).heroCardStollOffsetX || "0",
                  stollOffsetY: (settings as any).heroCardStollOffsetY || "4",
                  stollFilter: (settings as any).heroCardStollFilter || "none",
                  stollBtnText: (settings as any).heroCardStollBtnText || "",
                  stollBtnColor: (settings as any).heroCardStollBtnColor || "#111827",
                  stollBtnBg: (settings as any).heroCardStollBtnBg ?? "#FFFFFF",
                  stollBodyBg: (settings as any).heroCardStollBodyBg ?? "#005099",
                }}
              />
            </div>
          </div>
        </section>
        <div className="container" style={{ marginTop: 16 }}>
          <div className="brand-note-box" role="note" aria-label="Teknik Destek" style={(settings as any).brandNoteBoxBg ? { background: (settings as any).brandNoteBoxBg, borderColor: (settings as any).brandNoteBoxBg } : undefined}>
            <Link href="/urunler?grup=shima-makinalari" className="brand-note-btn" style={((settings as any).brandNoteBtnBg || (settings as any).brandNoteBtnColor) ? { background: (settings as any).brandNoteBtnBg || undefined, color: (settings as any).brandNoteBtnColor || undefined, borderColor: (settings as any).brandNoteBtnBg || undefined } : undefined}>SHIMA Makineleri Gör</Link>
            <p className="brand-note-text">
              <span className="brand-note-line">TÜM SHIMA SEIKI VE STOLL DÜZ ÖRGÜ TRİKO MAKİNALARININ</span>
              <span className="brand-note-line">İKİNCİ EL ALIM SATIMI VE YEDEK PARÇALARI STOKLARIMIZDA MEVCUTTUR...</span>
            </p>
            <Link href="/urunler?grup=stoll-makinalari" className="brand-note-btn" style={((settings as any).brandNoteBtnBg || (settings as any).brandNoteBtnColor) ? { background: (settings as any).brandNoteBtnBg || undefined, color: (settings as any).brandNoteBtnColor || undefined, borderColor: (settings as any).brandNoteBtnBg || undefined } : undefined}>STOLL Makineleri Gör</Link>
          </div>
        </div>
        <section style={{ background: "#FFFFFF" }} className="section sponsor-section brands-section" aria-label="Markalarımız">
          <div className="container">
            <div className="section-head sponsor-head brands-head" style={{ textAlign: 'center', justifyContent: 'center' }}>
              <div style={{ width: '100%' }}>
                <h2 className="section-title section-title-lg brands-title-centered" style={{ textAlign: 'center', width: '100%', whiteSpace: 'nowrap' }}>{lang === "tr" ? "Çalıştığımız markalar" : lang === "en" ? "Brands we work with" : lang === "ar" ? "العلامات التي نعمل معها" : "Marcas com as quais trabalhamos"}</h2>
              </div>
            </div>
            <div className="brand-logo-grid" id="brand-logo-grid">
              {workBrandList.map((b, i) => {
                const bg = (b.bg || "").trim() || brandLogoBg || "#FFFFFF";
                const extraScale: Record<number, number> = { 0: 1.55, 1: 1.35, 4: 1.35 };
                const defaultShift: Record<number, { x: number; y: number }> = { 7: { x: 0, y: -4 } };
                const s = extraScale[i] ?? 1;
                const shiftX = b.imgShiftX !== "" && b.imgShiftX !== undefined ? (parseInt(String(b.imgShiftX), 10) || 0) : (defaultShift[i]?.x ?? 0);
                const shiftY = b.imgShiftY !== "" && b.imgShiftY !== undefined ? (parseInt(String(b.imgShiftY), 10) || 0) : (defaultShift[i]?.y ?? 0);
                const customW = b.imgWidth ? (parseInt(String(b.imgWidth), 10) || undefined) : undefined;
                const customH = b.imgHeight ? (parseInt(String(b.imgHeight), 10) || undefined) : undefined;
                const customScale = b.imgScale ? (parseFloat(String(b.imgScale)) || undefined) : undefined;
                const imgColor = String((b as any).imgColor || "").trim();
                const hasCustomSize = !!(customW || customH);
                const finalScale = (customScale ?? (1.18 * s));
                const transforms = [
                  (shiftX !== 0 || shiftY !== 0) ? `translate(${shiftX}px, ${shiftY}px)` : "",
                  finalScale !== 1 ? `scale(${finalScale})` : "",
                ].filter(Boolean).join(" ");
                const common: any = {
                  width: customW ?? (hasCustomSize ? "auto" : "100%"),
                  height: customH ?? (hasCustomSize ? "auto" : "100%"),
                  maxWidth: hasCustomSize ? "none" : "100%",
                  maxHeight: hasCustomSize ? "none" : "100%",
                  transform: transforms || undefined,
                };
                const href = b.name ? `/urunler?marka=${encodeURIComponent(b.name)}` : (b.url || "");
                const CardTag: any = href ? Link : "div";
                const cardProps: any = href ? { href } : {};
                return (
                  <CardTag key={i} className="brand-logo-card brand-logo-card-link" style={{ background: bg, textDecoration: "none" }} {...cardProps}>
                    {b.image ? (
                      imgColor ? (
                        <div aria-label={b.name || "Marka"} role="img" className="brand-logo-card__img" style={{ ...common, backgroundColor: imgColor, WebkitMaskImage: `url(${b.image})`, WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", WebkitMaskSize: "contain", maskImage: `url(${b.image})`, maskRepeat: "no-repeat", maskPosition: "center", maskSize: "contain" } as any} />
                      ) : (
                        <img
                          src={b.image}
                          alt={b.name || "Marka"}
                          className="brand-logo-card__img"
                          style={{ ...common, objectFit: "contain", objectPosition: "center" }}
                          loading="lazy"
                        />
                      )
                    ) : null}
                  </CardTag>
                );
              })}
            </div>
            <style>{`
              .brand-logo-grid{display:flex;flex-wrap:wrap;gap:14px;margin-top:20px;align-items:stretch;justify-content:center}
              .brands-title-centered{padding-left:0;}
              @media (min-width: 1100px){.brands-title-centered{padding-left:30%;}}
              .brand-logo-card{width:176px;height:76px;border:1.5px solid #111111;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:10px 14px;box-shadow:0 1px 2px rgba(15,23,42,0.04)}
              .brand-logo-card-link{cursor:pointer;transition:transform 150ms ease, box-shadow 150ms ease, border-color 150ms ease;}
              .brand-logo-card-link:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(15,23,42,0.10);border-color:#111111;}
              .brand-logo-card__img{display:block;width:100%;height:100%;object-fit:contain;object-position:center;transform:scale(1.18);transform-origin:center}
              .brand-logo-card--media{padding:0}
              .brand-logo-card--media .brand-logo-card__img{width:100%;height:100%;object-fit:cover}
              @media (max-width: 700px){.brand-logo-grid{gap:10px;justify-content:center}.brand-logo-card{width:calc(50% - 5px);height:72px;padding:12px 14px}.brands-title-centered{padding-left:0 !important;white-space:normal !important;}}
            `}</style>
          </div>
        </section>
        <section className="section sponsor-section cargo-section" style={{ marginTop: '1cm' }} aria-label={lang==='tr' ? 'Kargo ve Para Transferi' : lang==='en' ? 'Cargo and Money Transfer' : lang==='ar' ? 'الشحن وتحويل الأموال' : 'Envio e Transferência'}>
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
            <div className="transfer-boxes-row transfer-mobile-fix" style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '24px', marginTop: '-2.8cm' }}>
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
              .howto-title{margin:6px 0 8px;font-size:clamp(24px,3vw,34px);line-height:1.2;color:#0f172a;font-weight:800;}
              .howto-lead{margin:0;color:#475569;font-size:15px;line-height:1.6;max-width:680px;}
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
