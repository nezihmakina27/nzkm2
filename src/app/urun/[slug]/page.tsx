import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/utils";
import { ProductActions } from "@/components/product-actions";
import { ProductGallery } from "@/components/product-gallery";
import { ReviewSection } from "@/components/review-section";
import { QaSection } from "@/components/qa-section";
import { ProductPrice } from "@/components/product-price";
import { DICTS, fillTpl } from "@/lib/i18n";
import { localizeProductText } from "@/lib/product-names";
import { CopyCode } from "@/components/copy-code";
import { ProductCard } from "@/components/product-card";
import { getSiteLang } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://nezihmakina27.com").replace(/\/$/, "");
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: { category: { select: { name: true } } },
    });
    if (!product) return { title: "Ürün Bulunamadı" };
    const title = `${product.name} (${product.sku})`;
    const desc = (product.description || `${product.name} - ${product.category?.name || "Yedek Parça"} | Barkod: ${product.sku}. Nezih Makina stoktan hızlı teslimat.`).slice(0, 160);
    const imgUrl = product.imageUrl ? (product.imageUrl.startsWith("http") ? product.imageUrl : `${siteUrl}${product.imageUrl}`) : `${siteUrl}/uploads/brands-banner-user.jpeg`;
    return {
      title,
      description: desc,
      alternates: { canonical: `/urun/${product.slug}` },
      openGraph: {
        type: "website",
        title: `${title} | Nezih Makina`,
        description: desc,
        url: `/urun/${product.slug}`,
        images: [{ url: imgUrl, alt: product.name }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Nezih Makina`,
        description: desc,
        images: [imgUrl],
      },
    };
  } catch {
    return { title: "Ürün Detayı" };
  }
}

export default async function UrunDetayPage({ params }: Props) {
  const { slug } = await params;
  let product: any = null;
  try {
    product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { include: { parent: true } },
        reviews: { where: { approved: true }, orderBy: { createdAt: "desc" } },
      },
    });
  } catch {}
  if (!product) notFound();

  const settings = await getSettings();
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];
  const visMap: Record<string, { hidePrice?: boolean; hideStock?: boolean }> = (() => {
    try { return JSON.parse(settings.productVisibility || "{}") || {}; } catch { return {}; }
  })();
  const prodVis = visMap[product.id] || visMap[product.sku] || {};
  const showStock = settings.showStock !== "0" && !prodVis.hideStock;
  const showPrice = settings.showPrice !== "0" && !prodVis.hidePrice;
  const showReviews = settings.showReviews !== "0";
  const detailTextSize = settings.detailTextSize || "md";
  const showFxRate = settings.showFxRate !== "0";
  const usdRate = Number(settings.usdRate) || 0;
  const eurRate = Number(settings.eurRate) || 0;
  const inStock = product.stock > 0;
  const hasDiscount = (product.discountPercent || 0) > 0;
  const finalPrice = hasDiscount ? product.price * (1 - product.discountPercent / 100) : product.price;
  const extraImages: string[] = (() => {
    try {
      const arr = JSON.parse(product.images || "[]");
      return Array.isArray(arr) ? arr.filter((u: unknown) => typeof u === "string" && u) : [];
    } catch {
      return [];
    }
  })();
  const gallery = [product.imageUrl, ...extraImages].filter(Boolean) as string[];
  const reviewList = (product.reviews || []).filter((r: any) => r.type !== "soru");
  const questionList = (product.reviews || []).filter((r: any) => r.type === "soru");
  const isTeknik = String(settings.siteTemplate || "ana-sayfa") === "teknik";
  const displayName = localizeProductText(product.name, lang);
  const displayCategory = localizeProductText(product.category.name, lang);
  let similarProducts: any[] = [];
  if (isTeknik) {
    try {
      similarProducts = await prisma.product.findMany({
        where: { active: true, categoryId: product.categoryId, id: { not: product.id } },
        include: { category: true },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 4,
      });
    } catch {}
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://nezihmakina27.com").replace(/\/$/, "");
  const cur = String((product as any).currency || "TRY").toUpperCase();
  const offerCurrency = cur === "USD" || cur === "EUR" ? cur : "TRY";
  const origPrice = Number((product as any).priceOriginal || 0);
  const rawOfferPrice = (offerCurrency === "USD" || offerCurrency === "EUR") && origPrice > 0 ? origPrice : product.price;
  const offerPrice = hasDiscount ? Number((rawOfferPrice * (1 - product.discountPercent / 100)).toFixed(2)) : Number(rawOfferPrice.toFixed(2));
  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        sku: product.sku,
        description: product.description || `${product.name} - ${product.category?.name || ""}`,
        image: gallery.map((g) => (g.startsWith("http") ? g : `${siteUrl}${g}`)),
        brand: { "@type": "Brand", name: product.brand || "Nezih Makina" },
        category: product.category?.name || undefined,
        offers: {
          "@type": "Offer",
          url: `${siteUrl}/urun/${product.slug}`,
          priceCurrency: offerCurrency,
          price: showPrice ? offerPrice : undefined,
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          seller: { "@type": "Organization", name: "Nezih Makina" },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Ürünler", item: `${siteUrl}/urunler` },
          { "@type": "ListItem", position: 3, name: product.category.name, item: `${siteUrl}/urunler?kategori=${encodeURIComponent(product.category.slug)}` },
          { "@type": "ListItem", position: 4, name: product.name, item: `${siteUrl}/urun/${product.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <StoreTheme page="detail" />
      <SiteHeader />
      <main className="page-top" style={{ background: "#EAE6DC", color: "#000000" }}>
        <style>{`
          .page-top, .page-top h1, .page-top h2, .page-top h3, .page-top p, .page-top span, .page-top li, .page-top a, .page-top td, .page-top th, .page-top label, .page-top div { color: #000000; }
          .page-top .btn-primary, .page-top .btn-primary * { color: #fff; }
          .page-top .buy-add, .page-top .buy-add * { color: #fff; }
        `}</style>
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">{dict.home}</Link><span className="sep">/</span>
            <Link href="/urunler">{dict.products}</Link><span className="sep">/</span>
            <Link href={`/urunler?kategori=${product.category.slug}`}>{displayCategory}</Link><span className="sep">/</span>
            <span>{displayName}</span>
          </div>

          <div className="detail-grid">
            <div className="detail-media">
              <ProductGallery images={gallery} name={displayName} badgesJson={product.badgesJson || "[]"} />
            </div>

            <div className={`detail-info detail-size-${detailTextSize}`}>
              <h1 className="detail-title">{displayName}</h1>
              <div className="detail-meta">
                <span className="badge" style={{ background: '#FFFFFF', color: '#005099', border: '1px solid #d9d9d4', fontWeight: 700, minWidth: 0, justifyContent: 'center', textAlign: 'center' }}>
                  {/stoll/i.test(product.category?.slug || '') || /stoll/i.test(product.category?.name || '') || /stoll/i.test(product.category?.parent?.slug || '') || /stoll/i.test(product.category?.parent?.name || '') ? 'STOLL' : 'SHIMA SEIKI'}
                </span>
                <span className="detail-sku badge" style={{ minWidth: 0, justifyContent: 'center', textAlign: 'center' }}>{displayCategory}</span>
                {showStock && (
                  <span className={`badge ${inStock ? "badge-green" : "badge-red"}`} style={{ minWidth: 0, justifyContent: 'center', textAlign: 'center' }}>
                    {inStock ? fillTpl(dict.detailInStock, { n: product.stock }) : dict.stockAsk}
                  </span>
                )}
              </div>

              <div className="detail-price-wrap">
                <ProductPrice
                  priceTl={finalPrice}
                  oldPriceTl={product.price}
                  usdRate={usdRate}
                  eurRate={eurRate}
                  showPrice={showPrice}
                  discountPercent={hasDiscount ? (product.discountPercent || 0) : 0}
                  productCurrency={(product as any).currency || "TL"}
                  productPriceOriginal={Number((product as any).priceOriginal || 0)}
                />
              </div>
              <p className="detail-desc">{product.description}</p>

              <div className="detail-specs">
                <div className="spec-row"><span className="spec-k">{dict.specBarcode}</span><span className="spec-v mono-val">{product.sku}</span></div>
                <div className="spec-row"><span className="spec-k">{dict.categoryTitle}</span><span className="spec-v">{displayCategory}</span></div>
                {product.brand && <div className="spec-row"><span className="spec-k">{isTeknik ? dict.compatibleModels : dict.specBrand}</span><span className="spec-v">{product.brand}</span></div>}
                {showStock && <div className="spec-row"><span className="spec-k">{dict.specStock}</span><span className="spec-v">{inStock ? fillTpl(dict.stockAvailable, { n: product.stock }) : dict.askInfo}</span></div>}
                {showPrice && hasDiscount && <div className="spec-row"><span className="spec-k">{dict.specDiscount}</span><span className="spec-v">%{product.discountPercent}</span></div>}
                <div className="spec-row"><span className="spec-k">{lang === "tr" ? "Görsel sayısı" : dict.productImages}</span><span className="spec-v">{fillTpl(dict.specImageCount, { n: gallery.length })}</span></div>
              </div>

              <ProductActions showPrice={showPrice} product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                price: finalPrice,
                imageUrl: product.imageUrl,
                stock: product.stock,
              }} />

              <div className="detail-note">
                <p className="detail-note-title">{dict.orderInfoTitle}</p>
                <p className="detail-note-text">{dict.orderInfoText}</p>
              </div>
            </div>
          </div>

          {isTeknik && similarProducts.length > 0 && (
            <section aria-label={dict.similarProducts} style={{ paddingBottom: 8 }}>
              <h2 className="section-title" style={{ marginBottom: 20 }}>{dict.similarProducts}</h2>
              <div className="similar-grid">
                {similarProducts.map((p: any) => {
                  const sv = visMap[p.id] || visMap[p.sku] || {};
                  return (
                  <ProductCard key={p.id} showStock={settings.showStock !== "0" && !sv.hideStock} showPrice={settings.showPrice !== "0" && !sv.hidePrice} product={{
                    id: p.id, slug: p.slug, name: localizeProductText(p.name, lang), sku: p.sku, brand: p.brand, price: p.price, discountPercent: p.discountPercent,
                    imageUrl: p.imageUrl, stock: p.stock, categoryName: localizeProductText(p.category.name, lang), badgesJson: (p as any).badgesJson || "[]",
                  }} />
                  );
                })}
              </div>
            </section>
          )}

          {showReviews && (
            <ReviewSection productId={product.id} initialReviews={reviewList.map((r: any) => ({
              id: r.id, name: r.name, rating: r.rating, comment: r.comment, createdAt: r.createdAt.toISOString(),
            }))} />
          )}
          {showReviews && (
            <QaSection productId={product.id} initial={questionList.map((r: any) => ({
              id: r.id, name: r.name, comment: r.comment, answer: r.answer || null, createdAt: r.createdAt.toISOString(),
            }))} />
          )}
        </div>
      </main>
      <style>{`
        .detail-fx-row { margin: 8px 0 0; padding: 10px 12px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: 10px; color: var(--detail-fx-color, var(--ink)); line-height: 1.6; }
        .detail-fx-main { font-weight: 700; color: var(--detail-fx-color, var(--ink)); }
        .detail-fx-rate { color: var(--detail-fx-color, var(--ink-2)); opacity: 0.82; }
        .detail-size-sm .detail-fx-main, .detail-size-sm.detail-fx-row { font-size: 13px; }
        .detail-size-md .detail-fx-main, .detail-size-md.detail-fx-row { font-size: 15px; }
        .detail-size-lg .detail-fx-main, .detail-size-lg.detail-fx-row { font-size: 18px; }
        .detail-size-sm .detail-fx-rate { font-size: 12px; }
        .detail-size-md .detail-fx-rate { font-size: 13px; }
        .detail-size-lg .detail-fx-rate { font-size: 15px; }
        .detail-size-sm .detail-price { font-size: 26px; }
        .detail-size-md .detail-price { font-size: 32px; }
        .detail-size-lg .detail-price { font-size: 40px; }
        .detail-size-sm .detail-desc, .detail-size-sm .spec-row, .detail-size-sm .detail-note-text { font-size: 13px; }
        .detail-size-md .detail-desc, .detail-size-md .spec-row, .detail-size-md .detail-note-text { font-size: 15px; }
        .detail-size-lg .detail-desc, .detail-size-lg .spec-row, .detail-size-lg .detail-note-text { font-size: 18px; }
      `}</style>
      <SiteFooter />

      <style>{`
        .detail-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 40px; padding: 8px 0 56px; align-items: start; }
        .detail-media-main { position: relative; aspect-ratio: 4 / 3.8; background: var(--bg-alt); border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; }
        .detail-img { object-fit: cover; }
        .detail-placeholder { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: var(--ink-3); background: var(--bg-alt); }
        .detail-media-note { margin: 12px 0 0; font-size: 12px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .detail-info { padding-top: 8px; }
        .detail-title { margin: 14px 0 0; font-size: clamp(30px, 4vw, 44px); line-height: 1.12; font-weight: 600; letter-spacing: -0.02em; color: var(--ink); }
        .detail-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 16px; min-width: 0; }
        .detail-sku { font-family: inherit !important; font-size: 14px !important; font-weight: 700 !important; color: #000 !important; background:#fff !important; border:1px solid #d9d9d4 !important; letter-spacing: 0 !important; padding: 10px 12px !important; text-transform: none !important; max-width: 100%; overflow-wrap: anywhere; }
        .detail-meta .badge { font-size: 14px !important; font-weight: 700 !important; padding: 10px 12px !important; letter-spacing: 0 !important; text-transform: none !important; white-space: normal; flex: 1 1 140px; display: inline-flex; align-items: center; justify-content: center; min-width: 0; max-width: 100%; }
        .detail-price-wrap { margin: 24px 0 0; display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
        .detail-price { margin: 0; font-size: 32px; font-weight: 600; color: var(--ink); letter-spacing: -0.02em; }
        .detail-old-price { margin:0; font-size:18px; color:var(--ink-3); text-decoration: line-through; }
        .detail-fx { margin: 8px 0 0; font-size: 13px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .detail-fx span { color: #A0A39D; }
        .detail-desc { margin: 18px 0 0; font-size: 17.6px; line-height: 1.8; color: var(--ink-2); max-width: 560px; }
        .detail-specs { margin-top: 28px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .mono-val { font-family: var(--font-mono), monospace; font-size: 13px; }
        .spec-row { display: flex; justify-content: space-between; gap: 24px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
        .spec-row:last-child { border-bottom: none; }
        .spec-k { color: var(--ink-3); }
        .spec-v { color: var(--ink); font-weight: 500; text-align: right; }
        .detail-note { margin-top: 24px; padding: 18px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: var(--radius); }
        .detail-note-title { margin: 0 0 6px; font-size: 14px; font-weight: 600; color: var(--ink); }
        .detail-note-text { margin: 0; font-size: 13px; line-height: 1.75; color: var(--ink-2); }
        .similar-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
        @media (max-width: 980px) { .detail-grid { grid-template-columns: 1fr; gap: 24px; } .similar-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 560px) { .similar-grid { grid-template-columns: 1fr; } .detail-meta .badge { flex: 1 1 100%; white-space: normal; } .detail-sku { width: 100%; } }
      `}</style>
    </>
  );
}
