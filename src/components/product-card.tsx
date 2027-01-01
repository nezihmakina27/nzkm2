"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { CheckCircle2, MessageCircle, Minus, Package, Plus, ShoppingCart, XCircle } from "lucide-react";
import { addToCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/components/lang-provider";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  brand?: string | null;
  price: number;
  discountPercent: number;
  imageUrl: string | null;
  stock: number;
  categoryName: string;
  badgesJson?: string | null;
  currency?: string | null;
  priceOriginal?: number | null;
};

export function ProductCard({ product, showStock = true, showPrice = true, showCategoryBadge = true, showDiscountBadge = true, showDiscountPercent = true, discountBadgeText, imageBg = "#FFFFFF", bodyBg = "#FFFFFF", stripEnabled = true, stripHeight = 24, stripBg = "#0b2659", stripText = "", stripTextColor = "#FFFFFF", stripFontSize = 13, stripIcon = "none", stripImage = "", stripLink = "", stripScroll = false, stripSpeed = 18, stripDirection = "left", stripFontFamily = "" }: { product: ProductCardData; showStock?: boolean; showPrice?: boolean; showCategoryBadge?: boolean; showDiscountBadge?: boolean; showDiscountPercent?: boolean; discountBadgeText?: string; imageBg?: string; bodyBg?: string; stripEnabled?: boolean; stripHeight?: number; stripBg?: string; stripText?: string; stripTextColor?: string; stripFontSize?: number; stripIcon?: string; stripImage?: string; stripLink?: string; stripScroll?: boolean; stripSpeed?: number; stripDirection?: string; stripFontFamily?: string }) {
  const { lang } = useLang();
  const L = {
    tr: { add: "Sepete ekle", added: "Eklendi", out: "Stok yok", ask: "WhatsApp Fiyat Sor", askPrice: "Fiyat için sorunuz", inStock: "Stokta", outStock: "Stok sorunuz", imageSoon: "Görsel ekleniyor", dec: "Adedi azalt", inc: "Adedi artır", qty: "Adet seç", wa: `Merhaba, "${product.name}" (${product.sku}) ürünü için fiyat bilgisi almak istiyorum.` },
    en: { add: "Add to cart", added: "Added", out: "Out of stock", ask: "WhatsApp Ask Price", askPrice: "Ask for price", inStock: "In stock", outStock: "Ask for stock", imageSoon: "Image coming soon", dec: "Decrease quantity", inc: "Increase quantity", qty: "Select quantity", wa: `Hello, I would like to get price information for "${product.name}" (${product.sku}).` },
    ar: { add: "أضف إلى السلة", added: "تمت الإضافة", out: "غير متوفر", ask: "واتساب اسأل عن السعر", askPrice: "اسأل عن السعر", inStock: "متوفر", outStock: "اسأل عن التوفر", imageSoon: "سيتم إضافة الصورة", dec: "تقليل الكمية", inc: "زيادة الكمية", qty: "اختر الكمية", wa: `مرحباً، أود الحصول على معلومات السعر للمنتج "${product.name}" (${product.sku}).` },
    pt: { add: "Adicionar ao carrinho", added: "Adicionado", out: "Sem estoque", ask: "WhatsApp Preço", askPrice: "Consultar preço", inStock: "Em estoque", outStock: "Consultar estoque", imageSoon: "Imagem em breve", dec: "Diminuir quantidade", inc: "Aumentar quantidade", qty: "Selecionar quantidade", wa: `Olá, gostaria de informações de preço para "${product.name}" (${product.sku}).` },
  }[lang] || ({} as any);
  const inStock = product.stock > 0;
  const hasDiscount = (product.discountPercent || 0) > 0;
  const cur = (product.currency || "TL").toUpperCase();
  const orig = Number(product.priceOriginal || 0);
  const useOriginal = (cur === "USD" || cur === "EUR") && orig > 0;
  const basePrice = useOriginal ? orig : product.price;
  const finalPrice = hasDiscount ? basePrice * (1 - (product.discountPercent || 0) / 100) : basePrice;
  const fmtMoney = (amount: number) => {
    if (useOriginal) return new Intl.NumberFormat("tr-TR", { style: "currency", currency: cur, maximumFractionDigits: 2 }).format(amount);
    return formatPrice(amount);
  };
  const maxQty = Math.max(product.stock, 1);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    if (!inStock) return;
    addToCart({ id: product.id, slug: product.slug, name: product.name, sku: product.sku, price: finalPrice, imageUrl: product.imageUrl, stock: product.stock }, qty);
    setAdded(true);
    window.dispatchEvent(new Event("cart:added"));
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="product-card">
      <Link href={`/urun/${product.slug}`} className="product-media" aria-label={product.name} style={{ background: imageBg }}>
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 25vw"
            className="product-img"
            style={{ background: imageBg }}
          />
        ) : (
          <div className="product-placeholder" aria-hidden="true">
            <Package size={32} />
            <span>{L.imageSoon}</span>
          </div>
        )}
      </Link>
      {stripEnabled ? (() => {
        const content = (
          <span className="pc-image-strip-content" style={{ color: stripTextColor }}>
            {stripImage ? <img src={stripImage} alt="" className="pc-image-strip-logo" /> : null}
            {stripIcon !== "none" ? <span className="pc-image-strip-icon" aria-hidden="true" style={{ color: stripTextColor }}>{stripIcon === "star" ? "★" : stripIcon === "fire" ? "🔥" : stripIcon === "bolt" ? "⚡" : stripIcon === "tag" ? "🏷" : "•"}</span> : null}
            {stripText ? <span className="pc-image-strip-text" style={{ color: stripTextColor }}>{stripText}</span> : null}
          </span>
        );
        const inner = stripScroll ? (
          <span className="pc-image-strip-marquee" style={{ animationDuration: `${Math.max(6, stripSpeed)}s`, animationDirection: stripDirection === "right" ? "reverse" : "normal" }}>
            {content}{content}{content}
          </span>
        ) : content;
        const style = { height: stripHeight, background: stripBg, color: stripTextColor, fontSize: stripFontSize, fontFamily: stripFontFamily ? "'" + stripFontFamily.replace(/'/g, "") + "', sans-serif" : undefined } as React.CSSProperties;
        return stripLink ? (
          <a className="pc-image-strip pc-image-strip-link" href={stripLink} style={style} aria-label={stripText || "Şerit linki"}>
            {inner}
          </a>
        ) : (
          <div className="pc-image-strip" aria-hidden={!stripText && !stripImage} style={style}>
            {inner}
          </div>
        );
      })() : null}
      <div className="product-body" style={{ paddingTop: 14, background: bodyBg, borderTop: "1px solid #d1d5db" }}>
        {product.categoryName && <p className="product-machine" style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800, color: '#222', letterSpacing: '0.2px' }}>{product.categoryName}</p>}
        <p className="product-sku" style={{ marginTop: 2 }}>Barkod - {product.sku}</p>
        <Link href={`/urun/${product.slug}`} className="product-name" style={{ marginTop: 2 }}>{product.name}</Link>
        {product.brand && <p className="product-brand">{product.brand}</p>}
        <div className="product-meta">
          <div className="product-price-wrap">
            {showPrice ? (
              <>
                <p className="product-price">{fmtMoney(finalPrice)}</p>
                {hasDiscount && <p className="product-old-price">{fmtMoney(basePrice)}</p>}
              </>
            ) : (
              <p className="product-price product-price-ask">{L.askPrice}</p>
            )}
          </div>
          {showStock && (
            <span className={`product-stock ${inStock ? "in" : "out"}`}>
              {inStock ? <CheckCircle2 size={13} aria-hidden="true" /> : <XCircle size={13} aria-hidden="true" />}
              {inStock ? `${L.inStock} (${product.stock})` : L.outStock}
            </span>
          )}
        </div>

        <div className="product-buy">
          <div className="buy-qty" aria-label={L.qty}>
            <button type="button" className="buy-qty-btn" aria-label={L.dec} onClick={() => setQty((v) => Math.max(1, v - 1))} disabled={qty <= 1}><Minus size={13} /></button>
            <span className="buy-qty-val" aria-live="polite">{qty}</span>
            <button type="button" className="buy-qty-btn" aria-label={L.inc} onClick={() => setQty((v) => Math.min(maxQty, v + 1))} disabled={qty >= maxQty}><Plus size={13} /></button>
          </div>
          <button type="button" className="buy-add" onClick={onAdd} disabled={!inStock}>
            <ShoppingCart size={14} aria-hidden="true" />
            {added ? L.added : inStock ? L.add : L.out}
          </button>
        </div>
        <a className="buy-ask" href={`https://wa.me/905326861143?text=${encodeURIComponent(L.wa)}`} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={15} aria-hidden="true" />
          {L.ask}
        </a>
      </div>

      <style>{`
        .product-card {
          display: flex; flex-direction: column; background: #FFFFFF;
          border: 1px solid var(--line); border-radius: var(--radius);
          overflow: hidden; color: inherit;
          transition: border-color 180ms ease, transform 180ms ease;
        }
        .product-card:hover { border-color: var(--line-strong); transform: translateY(-2px); }
        .product-media {
          position: relative; display: block; aspect-ratio: 4 / 3.4; overflow: hidden; color: inherit; background: #FFFFFF;
        }
        .product-img { object-fit: contain; padding: 14px; transition: transform 220ms ease; background: #FFFFFF; }
        .product-media:hover .product-img { transform: scale(1.04); }
        .product-placeholder {
          position: absolute; inset: 0; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 10px;
          color: var(--ink-3); font-size: 13px;
          background: linear-gradient(180deg, var(--bg-alt) 0%, var(--bg) 100%);
        }
        .product-badges { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 2px; min-height: 28px; }
        .badge-flash { background: #F27A1A; color: #fff; border: 0; padding: 5px 9px; font-size: 11px; font-weight: 700; letter-spacing: 0.01em; border-radius: 999px; }
        .badge-sale { background: #FFF1F0; color: #D92D20; border: 1px solid #F5D2CF; padding: 5px 9px; font-size: 11px; font-weight: 700; border-radius: 999px; }
        .badge-cat { background: var(--bg-alt); color: var(--ink-2); border: 1px solid var(--line); padding: 5px 9px; font-size: 11px; font-weight: 500; border-radius: 999px; }
        .product-body { padding: 16px; display: flex; flex-direction: column; gap: 7px; flex: 1; background: #FFFFFF; }
        .product-sku { margin: 0; font-family: var(--font-mono), monospace; font-size: 11px; color: var(--ink-3); letter-spacing: 0.04em; text-transform: uppercase; }
        .product-name { margin: 0; font-size: 16px; line-height: 1.35; font-weight: 600; color: #000000; letter-spacing: -0.01em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: calc(1.35em * 2); }
        .product-name:hover { text-decoration: underline; text-underline-offset: 3px; }
        .product-brand { margin: -2px 0 0; font-size: 12px; color: var(--ink-3); line-height: 1.4; }
        .pc-image-strip { width: 100%; height: 24px; background: #0b2659; display:flex; align-items:center; justify-content:center; gap:8px; padding:0 10px; font-weight:700; letter-spacing:0.01em; overflow:hidden; text-decoration:none; }
        .pc-image-strip-link { cursor:pointer; }
        .pc-image-strip-content { display:inline-flex; align-items:center; gap:8px; white-space:nowrap; }
        .pc-image-strip-marquee { display:inline-flex; align-items:center; gap:28px; min-width:max-content; animation: pcStripMarquee linear infinite; padding-left:100%; }
        .pc-image-strip:hover .pc-image-strip-marquee { animation-play-state: paused; }
        @keyframes pcStripMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }
        .pc-image-strip-icon { line-height:1; display:inline-flex; align-items:center; }
        .pc-image-strip-text { line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .pc-image-strip-logo { height: calc(100% - 8px); width: auto; max-width: 120px; object-fit: contain; display:block; }
        .product-meta { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 4px; min-height: 42px; }
        .product-price-wrap { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
        .product-price { margin: 0; font-size: 18px; font-weight: 600; color: #000000; }
        .product-old-price { margin: 0; font-size: 13px; color: var(--ink-3); text-decoration: line-through; }
        .product-stock { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #0B2659; }
        .product-stock.in { color: #0B2659; }
        .product-buy { display: flex; gap: 8px; margin-top: auto; padding-top: 12px; align-items: stretch; }
        .buy-qty { display: inline-flex; align-items: center; justify-content: space-between; min-height: 38px; border: 1px solid var(--line-strong); border-radius: 6px; background: #FFFFFF; color: #000000; flex-shrink: 0; }
        .buy-qty-btn { width: 30px; height: 36px; display: inline-flex; align-items: center; justify-content: center; color: #000000; flex-shrink: 0; }
        .buy-qty-btn:hover:not(:disabled) { color: #000000; background: color-mix(in srgb, #000 6%, transparent); }
        .buy-qty-btn:disabled { opacity: 0.35; cursor: default; }
        .buy-qty-val { min-width: 24px; text-align: center; font-size: 13px; font-weight: 600; font-family: var(--font-mono), monospace; color: #000000; }
        .buy-add { flex: 1; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 38px; padding: 0 10px; border-radius: var(--btn-radius, 6px); background: #005099 !important; color: #FFFFFF !important; border: 1px solid #005099 !important; font-size: clamp(11.5px, 2.8vw, 13px); font-weight: 700; text-align: center; line-height: 1.2; transition: background-color 160ms ease, border-color 160ms ease; white-space: nowrap; }
        .buy-add svg, .buy-ask svg { flex-shrink: 0; display: block; }
        .buy-add, .buy-add * { color: #FFFFFF !important; }
        .buy-add:hover:not(:disabled) { background: #0B2659 !important; border-color: #0B2659 !important; }
        .buy-add:disabled { background: color-mix(in srgb, var(--ink) 14%, var(--surface)) !important; color: var(--ink-3) !important; border-color: transparent !important; cursor: not-allowed; }
        .buy-ask { width: 100%; display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 40px; padding: 8px 10px; border-radius: var(--btn-radius, 6px); background: #25D366 !important; color: #FFFFFF !important; border: 1px solid #20BD5A !important; font-size: clamp(11.5px, 2.8vw, 13.5px); font-weight: 700; text-align: center; line-height: 1.2; white-space: nowrap; text-decoration: none; box-shadow: 0 3px 10px rgba(37, 211, 102, 0.25); transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease; margin-top: 8px; box-sizing: border-box; }
        .buy-ask, .buy-ask * { color: #FFFFFF !important; }
        .buy-ask:hover { background: #1EBE57 !important; border-color: #1AA94D !important; color: #FFFFFF !important; transform: translateY(-1px); }
        .buy-add:focus-visible, .buy-qty-btn:focus-visible, .buy-ask:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
        @media (max-width: 560px) {
          .product-body { padding: 12px; }
          .product-buy { flex-direction: column; align-items: stretch; gap: 7px; }
          .buy-qty { justify-content: space-between; width: 100%; padding: 0 4px; }
          .buy-add { width: 100%; min-height: 38px; padding: 0 8px; }
          .buy-ask { width: 100%; min-height: 38px; padding: 6px 8px; margin-top: 7px; }
        }
        @media (prefers-reduced-motion: reduce) { .product-card:hover { transform: none; } }
      `}</style>
    </div>
  );
}


