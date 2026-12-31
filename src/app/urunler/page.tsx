import Link from "next/link";
import { Package, Search } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { uiTexts } from "@/lib/theme";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { getSiteLang } from "@/lib/i18n-server";
import { DICTS, t as tt, getLocale } from "@/lib/i18n";
import { ProductCard } from "@/components/product-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yedek Parçalar | Shıma Seıkı & Stoll Triko Makina Parçaları",
  description: "Nezih Makina yedek parça kataloğu: Shıma Seıkı ve Stoll triko makineleri için yedek parçaları inceleyin. Stoktan hızlı teslimat, güvenilir tedarik.",
  alternates: { canonical: "/urunler" },
  openGraph: {
    title: "Nezih Makina Yedek Parçalar | Shıma Seıkı & Stoll",
    description: "Shıma Seıkı ve Stoll triko makineleri için yedek parçalar. Nezih Makina güvencesiyle stoktan hızlı teslimat.",
    url: "/urunler",
  },
};

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string; kategori?: string; grup?: string; marka?: string }> };

export default async function UrunlerPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const kategori = (sp.kategori || "").trim();
  const grup = (sp.grup || "").trim();
  const marka = (sp.marka || "").trim();

  let categories: { id: string; name: string; slug: string; icon: string | null; image?: string | null; parentId?: string | null }[] = [];
  let products: any[] = [];
  let activeCategory: string | null = null;
  let groupCategory: { id: string; name: string; slug: string } | null = null;
  let groupChildren: { id: string; name: string; slug: string; icon: string | null; image?: string | null }[] = [];
  let allCats: any[] = [];
  const settings = await getSettings();
  const txt = uiTexts(settings);
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];
  const loc = getLocale(lang);
  const showStock = settings.showStock !== "0";
  const showPrice = settings.showPrice !== "0";
  const showDiscountBadge = (settings as any).showDiscountBadge !== "0";
  const showCategoryBadge = (settings as any).showCategoryBadge !== "0";
  const showDiscountPercent = (settings as any).showDiscountPercent !== "0";
  const discountBadgeText = (settings as any).discountBadgeText || "Flaş İndirim";

  try {
    allCats = await prisma.category.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true, icon: true, image: true, parentId: true },
    });
    categories = allCats.filter((c) => !c.parentId);
    if (grup) {
      groupCategory = allCats.find((c) => c.slug === grup) || null;
      groupChildren = groupCategory ? allCats.filter((c) => c.parentId === groupCategory!.id) : [];
    }
    activeCategory = kategori ? (allCats.find((c) => c.slug === kategori)?.name || null) : (groupCategory?.name || null);

    const shouldListProducts = grup ? !!kategori : true;
    if (shouldListProducts) {
      products = await prisma.product.findMany({
        where: {
          active: true,
          ...(kategori ? { category: { slug: kategori } } : {}),
          ...(marka ? { brand: { equals: marka } } : {}),
          ...(q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }, { description: { contains: q } }] } : {}),
        },
        include: { category: true },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      });
    }
  } catch {
    // db not ready
  }

  const isShima = /shima/i.test(groupCategory?.name || grup);
  const isStoll = /stoll/i.test(groupCategory?.name || grup);
  const sideTitle = groupCategory ? (lang==='tr'?'Makina adları':lang==='en'?'Machine names':lang==='ar'?'أسماء الماكينات':'Nomes das máquinas') : (lang==='tr'?'Kataloglar':lang==='en'?'Catalogs':lang==='ar'?'الكتالوجات':'Catálogos');
  const allLabel = groupCategory ? (isShima ? "SHIMA SEIKI" : isStoll ? "STOLL" : (lang==='tr'?'Tüm modeller':lang==='en'?'All models':lang==='ar'?'كل الموديلات':'Todos os modelos')) : (lang==='tr'?'Kategori seç':lang==='en'?'Select category':lang==='ar'?'اختر الفئة':'Selecionar categoria');
  const sideItems = groupCategory ? groupChildren : categories;
  const baseParams = new URLSearchParams();
  if (grup) baseParams.set("grup", grup);
  if (q) baseParams.set("q", q);
  if (marka) baseParams.set("marka", marka);
  const baseHref = `/urunler${baseParams.toString() ? `?${baseParams.toString()}` : ""}`;
  const listingBg = settings.listingBg || "#e6e4df";
  const productImageBg = settings.productImageBg || "#FFFFFF";
  const productBodyBg = settings.productBodyBg || "#FFFFFF";
  const productStripEnabled = (settings.productStripEnabled ?? "0") === "1";
  const productStripHeight = Math.max(4, Math.min(80, parseInt(settings.productStripHeight || "24", 10) || 24));
  const productStripBg = settings.productStripBg || "#0b2659";
  const productStripText = settings.productStripText || "";
  const productStripTextColor = settings.productStripTextColor || "#FFFFFF";
  const productStripFontSize = Math.max(10, Math.min(28, parseInt(settings.productStripFontSize || "13", 10) || 13));
  const productStripIcon = settings.productStripIcon || "none";
  const productStripImage = settings.productStripImage || "";
  const productStripLink = settings.productStripLink || "";
  const productStripScroll = settings.productStripScroll === "1";
  const productStripSpeed = Math.max(6, Math.min(60, parseInt(settings.productStripSpeed || "18", 10) || 18));
  const productStripDirection = settings.productStripDirection === "right" ? "right" : "left";
  const productStripFontFamily = settings.productStripFontFamily || "";
  let productStripOverrides: Record<string, any> = {};
  try { productStripOverrides = JSON.parse(settings.productStripOverrides || "{}") || {}; } catch {}
  let productVisibilityMap: Record<string, { hidePrice?: boolean; hideStock?: boolean }> = {};
  try { productVisibilityMap = JSON.parse(settings.productVisibility || "{}") || {}; } catch {}

  return (
    <>
      <StoreTheme page="products" />
      <SiteHeader />
      <main className="page-top" style={{ background: listingBg, color: "#000000" }}>
        <style>{`
          .page-top, .page-top h1, .page-top h2, .page-top h3, .page-top p, .page-top span, .page-top li, .page-top a, .page-top label, .page-top div, .page-top td, .page-top th { color: #000000; }
          .page-top .btn-primary, .page-top .btn-primary * { color: #FFFFFF !important; }
          .page-top .buy-add, .page-top .buy-add * { color: #FFFFFF !important; }
          .page-top .side-link.active, .page-top .side-link.active * { color: #FFFFFF !important; }
        `}</style>
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Ana sayfa</Link><span className="sep">/</span>
            <Link href="/urunler">Ürünler</Link>
            {groupCategory && <><span className="sep">/</span><span>{groupCategory.name}</span></>}
            {kategori && activeCategory && activeCategory !== groupCategory?.name && <><span className="sep">/</span><span>{activeCategory}</span></>}
          </div>

          <div className="listing-head">
            <div>
              <h1 className="section-title">{marka ? marka : (groupCategory ? groupCategory.name : txt.productsTitle)}</h1>
              <p className="section-lead">{marka ? `${marka} markasına ait ürünler.` : (groupCategory ? (/makina/i.test(groupCategory.name) ? "Model seçin, ilgili makinaları görüntüleyin." : "Makina modelini seçin, uygun yedek parçaları görüntüleyin.") : txt.productsLead)}</p>
            </div>
          </div>

          <div className="listing-layout">
            <aside className="listing-side">
              <div className="side-block">
                <p className="side-title">Arama</p>
                <form action="/urunler" method="get" className="side-search">
                  {grup && <input type="hidden" name="grup" value={grup} />}
                  {kategori && <input type="hidden" name="kategori" value={kategori} />}
                  {marka && <input type="hidden" name="marka" value={marka} />}
                  <label className="sr-only" htmlFor="q">Ara</label>
                  <input id="q" name="q" defaultValue={q} className="field-input" placeholder="Parça adı ve barkod no" />
                  <button type="submit" className="btn btn-primary btn-sm side-search-btn"><Search size={15} aria-hidden="true" />Ara</button>
                </form>
                <div className="side-links" style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #E5E7EB" }}>
                  <Link href={baseHref} className={`side-link side-link-all ${!kategori ? "active" : ""}`}>{allLabel}</Link>
                  {sideItems.map((c) => {
                    const p = new URLSearchParams();
                    if (grup) {
                      p.set("grup", grup);
                      p.set("kategori", c.slug);
                      if (q) p.set("q", q);
                    } else {
                      p.set("grup", c.slug);
                    }
                    return (
                      <Link key={c.id} href={`/urunler?${p.toString()}`} className={`side-link ${(!grup && kategori===c.slug) || (grup && kategori===c.slug) ? "active" : ""}`}>
                        {c.name}
                      </Link>
                    );
                  })}
                  {groupCategory && sideItems.length === 0 && (
                    <p style={{ margin: "8px 0 0", fontSize: 13, color: "#444", lineHeight: 1.6 }}>Henüz model eklenmedi. Admin &gt; Katalog ve Kategoriler&apos;den bu grubun altına model ekleyin.</p>
                  )}
                </div>
              </div>

              <div className="side-block side-note">
                <p className="side-note-title">Sipariş notu</p>
                <p className="side-note-text">Ürünü sepete ekleyip WhatsApp&apos;tan sipariş mesajı oluşturabilirsiniz.</p>
              </div>
            </aside>

            <div className="listing-main">
              <div className="listing-bar">
                <p className="listing-count">{grup && !kategori ? `${sideItems.length} model` : `${products.length} ürün`}</p>
                {(q || kategori || grup || marka) && <Link href="/urunler" className="btn btn-ghost btn-sm">Filtreleri temizle</Link>}
              </div>

              {grup && !kategori ? (
                <div className="empty-state">
                  <h3>Model seçin</h3>
                  <p>Soldaki listeden makina modelini seçin. Seçtiğiniz modele uygun ürünler burada listelenecek.</p>
                </div>
              ) : products.length > 0 ? (
                <div className="listing-grid">
                  {products.map((p) => {
                    const ov = (productStripOverrides as any)[p.id] || {};
                    const se = ov.enabled === "1" ? true : ov.enabled === "0" ? false : productStripEnabled;
                    const pv = productVisibilityMap[p.id] || productVisibilityMap[p.sku] || {};
                    const itemShowStock = showStock && !pv.hideStock;
                    const itemShowPrice = showPrice && !pv.hidePrice;
                    return (
                      <ProductCard key={p.id} showStock={itemShowStock} showPrice={itemShowPrice} showCategoryBadge={showCategoryBadge} showDiscountBadge={showDiscountBadge} showDiscountPercent={showDiscountPercent} discountBadgeText={discountBadgeText} imageBg={productImageBg} bodyBg={productBodyBg} stripEnabled={se} stripHeight={Math.max(4, Math.min(80, parseInt(ov.height || "", 10) || productStripHeight))} stripBg={ov.bg || productStripBg} stripText={(ov.text ?? productStripText)} stripTextColor={ov.textColor || productStripTextColor} stripFontSize={Math.max(10, Math.min(28, parseInt(ov.fontSize || "", 10) || productStripFontSize))} stripIcon={ov.icon || productStripIcon} stripImage={(ov.image ?? productStripImage)} stripLink={(ov.link ?? productStripLink)} stripScroll={ov.scroll === "1" ? true : ov.scroll === "0" ? false : productStripScroll} stripSpeed={Math.max(6, Math.min(60, parseInt(ov.speed || "", 10) || productStripSpeed))} stripDirection={(ov.direction === "right" ? "right" : ov.direction === "left" ? "left" : productStripDirection)} stripFontFamily={(ov.fontFamily ?? productStripFontFamily)} product={{
                        id: p.id, slug: p.slug, name: p.name, sku: p.sku, brand: p.brand, price: p.price, discountPercent: (p as any).discountPercent || 0,
                        imageUrl: p.imageUrl, stock: p.stock, categoryName: p.category.name,
                        currency: (p as any).currency || "TL", priceOriginal: Number((p as any).priceOriginal || 0),
                      }} />
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>Ürün bulunamadı</h3>
                  <p>{q || kategori ? "Arama veya filtreye uygun ürün yok. Filtreleri temizleyip tekrar deneyin." : "Henüz ürün eklenmemiş. Yönetim panelinden ürün ekleyebilirsiniz."}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />

      <style>{`
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,1px,1px,0); white-space: nowrap; border: 0; }
        .listing-head { margin-bottom: 28px; padding-bottom: 28px; border-bottom: 1px solid var(--line); }
        .listing-layout { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 32px; padding: 32px 0 72px; align-items: start; }
        .listing-side { position: sticky; top: 88px; display: flex; flex-direction: column; gap: 0; }
        .side-block { padding: 20px 12px; margin: 0 0 12px; border: 1px solid #000000; border-radius: 10px; background: #FFFFFF; }
        .side-block:first-child { padding-top: 20px; }
        .side-title { margin: 0 0 14px; font-size: 13px; font-weight: 600; color: var(--ink); }
        .side-search { display: flex; flex-direction: column; gap: 10px; }
        .side-search-btn { align-self: center; min-width: 140px; min-height: 44px; justify-content: center; margin-top: 6px; }
        .side-links { display: flex; flex-direction: column; gap: 2px; }
        .side-link { padding: 10px 10px; margin: 0 -10px; font-size: 15px; color: var(--ink-2); border-radius: 6px; display: flex; align-items: center; gap: 10px; font-weight: 600; }
        .side-link svg { flex-shrink: 0; color: #000; }
        .side-link:hover { color: var(--ink); background: color-mix(in srgb, var(--ink) 5%, transparent); }
        .side-link.active:not(.side-link-all) { color: #000 !important; background: transparent; font-weight: 600; }
        .side-link.active:not(.side-link-all) svg { color: #000 !important; }
        .side-link.active:not(.side-link-all):hover { color:#FFFFFF !important; background:#0B2659 !important; }
        .side-link.active:not(.side-link-all):hover * { color:#FFFFFF !important; }
        .side-note { background: #FFFFFF; padding: 18px; border: 1px solid var(--line); border-radius: var(--radius); margin-top: 20px; }
        .side-link-all { font-size: 20px !important; font-weight: 900 !important; padding: 14px 12px !important; letter-spacing: 0.3px; justify-content: center !important; text-align: center; margin-bottom: 10px !important; border-bottom: 2px solid #d9d9d4 !important; border-radius: 8px !important; background: #005099 !important; color: #FFFFFF !important; }
        .side-link-all * , .side-link-all svg { color: #FFFFFF !important; }
        .side-link-all svg { width: 20px; height: 20px; }
        .side-note-title { margin: 0 0 6px; font-size: 14px; font-weight: 600; color: var(--ink); }
        .side-note-text { margin: 0; font-size: 13px; line-height: 1.7; color: var(--ink-2); }
        .listing-bar { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 20px; }
        .listing-count { margin: 0; font-size: 14px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .listing-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        @media (max-width: 1100px) { .listing-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 860px) {
          .listing-layout { grid-template-columns: 1fr; gap: 8px; }
          .listing-side { position: static; }
        }
        @media (max-width: 560px) { .listing-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } }
      `}</style>
    </>
  );
}
