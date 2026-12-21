import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
// (formatPrice kullanılmıyor)
import { ProductActions } from "@/components/product-actions";
import { ProductGallery } from "@/components/product-gallery";
import { ReviewSection } from "@/components/review-section";
import { QaSection } from "@/components/qa-section";
import { ProductPrice } from "@/components/product-price";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export default async function UrunDetayPage({ params }: Props) {
  let product: any = null;
  try {
    product = await prisma.product.findUnique({
      where: { slug: params.slug },
      include: {
        category: true,
        reviews: { where: { approved: true }, orderBy: { createdAt: "desc" } },
      },
    });
  } catch {}
  if (!product) notFound();

  const settings = await getSettings();
  const showStock = settings.showStock !== "0";
  const showPrice = settings.showPrice !== "0";
  const showReviews = settings.showReviews !== "0";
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

  return (
    <>
      <StoreTheme page="detail" />
      <SiteHeader />
      <main className="page-top">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Ana sayfa</Link><span className="sep">/</span>
            <Link href="/urunler">Ürünler</Link><span className="sep">/</span>
            <Link href={`/urunlerkategori=${product.category.slug}`}>{product.category.name}</Link><span className="sep">/</span>
            <span>{product.name}</span>
          </div>

          <div className="detail-grid">
            <div className="detail-media">
              <ProductGallery images={gallery} name={product.name} badgesJson={(product as any).badgesJson || "[]"} />
            </div>

            <div className="detail-info">
              <h1 className="detail-title">{product.name}</h1>
              <div className="detail-meta">
                <span className="detail-sku">Barkod: {product.sku}</span>
                {showStock && (
                  <span className={`badge ${inStock ? "badge-green" : "badge-red"}`}>
                    {inStock ? `Stokta ? ${product.stock} adet` : "Stok sorunuz"}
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
                />
              </div>
              <p className="detail-desc">{product.description}</p>

              <div className="detail-specs">
                <div className="spec-row"><span className="spec-k">Barkod / parça kodu</span><span className="spec-v mono-val">{product.sku}</span></div>
                <div className="spec-row"><span className="spec-k">Kategori</span><span className="spec-v">{product.category.name}</span></div>
                {product.brand && <div className="spec-row"><span className="spec-k">Marka / uyum</span><span className="spec-v">{product.brand}</span></div>}
                {showStock && <div className="spec-row"><span className="spec-k">Stok durumu</span><span className="spec-v">{inStock ? `${product.stock} adet mevcut` : "Bilgi alın"}</span></div>}
                {showPrice && hasDiscount && <div className="spec-row"><span className="spec-k">İndirim</span><span className="spec-v">%{product.discountPercent}</span></div>}
                <div className="spec-row"><span className="spec-k">Görsel sayısı</span><span className="spec-v">{gallery.length} fotoğraf</span></div>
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
                <p className="detail-note-title">Sipariş bilgisi</p>
                <p className="detail-note-text">Sepete eklediğiniz ürünler WhatsApp sipariş mesajına otomatik eklenir. Fiyat ve stok için son teyit mesaj üzerinden verilir.</p>
              </div>
            </div>
          </div>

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
        .detail-sku { font-family: var(--font-mono), monospace; font-size: 12px; color: var(--ink-3); letter-spacing: 0.04em; max-width: 100%; overflow-wrap: anywhere; }
        .detail-price-wrap { margin: 24px 0 0; display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
        .detail-price { margin: 0; font-size: 32px; font-weight: 600; color: var(--ink); letter-spacing: -0.02em; }
        .detail-old-price { margin:0; font-size:18px; color:var(--ink-3); text-decoration: line-through; }
        .detail-fx { margin: 8px 0 0; font-size: 13px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .detail-fx span { color: #A0A39D; }
        .detail-desc { margin: 18px 0 0; font-size: 16px; line-height: 1.8; color: var(--ink-2); max-width: 560px; }
        .detail-specs { margin-top: 28px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .mono-val { font-family: var(--font-mono), monospace; font-size: 13px; }
        .spec-row { display: flex; justify-content: space-between; gap: 24px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
        .spec-row:last-child { border-bottom: none; }
        .spec-k { color: var(--ink-3); }
        .spec-v { color: var(--ink); font-weight: 500; text-align: right; }
        .detail-note { margin-top: 24px; padding: 18px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: var(--radius); }
        .detail-note-title { margin: 0 0 6px; font-size: 14px; font-weight: 600; color: var(--ink); }
        .detail-note-text { margin: 0; font-size: 13px; line-height: 1.75; color: var(--ink-2); }
        @media (max-width: 980px) { .detail-grid { grid-template-columns: 1fr; gap: 24px; } }
        @media (max-width: 560px) { .detail-meta .badge { flex: 1 1 100%; white-space: normal; } .detail-sku { width: 100%; } }
      `}</style>
    </>
  );
}
