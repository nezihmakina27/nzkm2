"use client";

import { useEffect, useState } from "react";
import { Heart, MessageCircle, Minus, Plus, ShoppingCart } from "lucide-react";
import { addToCart, isFav, toggleFav } from "@/lib/cart-store";
import { SITE, whatsappLink } from "@/lib/utils";
import { WA_PRODUCT_BLOCKS, buildMessage, defaultBlockState, parseBlockState } from "@/lib/wa-template";
import { useStoreSettings } from "@/lib/use-store-settings";

type P = {
  id: string; slug: string; name: string; sku: string; price: number;
  imageUrl?: string | null; stock: number;
};

export function ProductActions({ product, showPrice = true }: { product: P; showPrice?: boolean }) {
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState(false);
  const [added, setAdded] = useState(false);
  const { settings, texts } = useStoreSettings();
  const waBlocks = settings?.waProductBlocks || defaultBlockState(WA_PRODUCT_BLOCKS);
  const storeName = settings?.storeName || "Nezih Makina";
  const storePhone = settings?.storePhone || SITE.phone;

  useEffect(() => { setFav(isFav(product.id)); }, [product.id]);

  const onAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const onFav = () => {
    const next = toggleFav({ id: product.id, slug: product.slug, name: product.name, price: product.price, imageUrl: product.imageUrl, sku: product.sku });
    setFav(next);
  };

  const waText = buildMessage(parseBlockState(waBlocks, WA_PRODUCT_BLOCKS), WA_PRODUCT_BLOCKS, {
    storeName,
    product: product.name,
    sku: product.sku,
    qty: String(qty),
  });

  return (
    <div className="p-actions">
      <div className="p-qty-row">
        <div className="p-qty">
          <button type="button" className="p-qty-btn" aria-label="Adedi azalt" onClick={() => setQty((v) => Math.max(1, v - 1))}><Minus size={16} /></button>
          <span className="p-qty-val" aria-live="polite">{qty}</span>
          <button type="button" className="p-qty-btn" aria-label="Adedi artır" onClick={() => setQty((v) => Math.min(Math.max(product.stock, 99), v + 1))}><Plus size={16} /></button>
        </div>
      </div>

      <div className="p-btns">
        <button type="button" className="btn btn-primary p-add" onClick={onAdd}>
          <ShoppingCart size={16} aria-hidden="true" />
          {added ? texts.detailAdded : texts.detailAdd}
        </button>
        <a href={whatsappLink(storePhone, `Merhaba, bu ürün için fiyat bilgisi almak istiyorum.\nÜrün: ${product.name}\nBarkod: ${product.sku}`)} target="_blank" rel="noopener noreferrer" className="btn p-ask-price">
          <MessageCircle size={16} aria-hidden="true" />
          Fiyat sor
        </a>
        <button type="button" className={`btn btn-outline p-fav ${fav ? "is-fav" : ""}`} onClick={onFav} aria-pressed={fav} aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"}>
          <Heart size={16} aria-hidden="true" fill={fav ? "currentColor" : "none"} />
          {fav ? texts.detailFavActive : texts.detailFav}
        </button>
      </div>

      <div style={{display:'flex',justifyContent:'center',marginTop:14}}>
        <a href={whatsappLink(storePhone, waText)} target="_blank" rel="noopener noreferrer" className="p-wa-link" style={{marginTop:0}}>
          <MessageCircle size={18} aria-hidden="true" />
          BU ÜRÜN İÇİN WHATSAPP&apos;TAN FİYAT AL
        </a>
      </div>

      <style>{`
        .p-actions { margin-top: 28px; }
        .p-qty-row { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 18px; }
        .p-qty-label { font-size: 14px; font-weight: 500; color: var(--ink); min-width: 40px; }
        .p-qty { display: inline-flex; align-items: center; justify-content: space-between; width: 240px; max-width: 100%; border: 1px solid var(--line-strong); border-radius: var(--radius-sm); background: var(--surface); }
        .p-qty-btn { width: 48px; height: 44px; display: inline-flex; align-items: center; justify-content: center; color: var(--ink-2); }
        .p-qty-btn:hover { color: var(--ink); background: color-mix(in srgb, var(--ink) 6%, transparent); }
        .p-qty-val { min-width: 40px; text-align: center; font-size: 15px; font-weight: 500; color: var(--ink); font-family: var(--font-mono), monospace; }
        .p-btns { display: flex; gap: 12px; flex-wrap: wrap; }
        .p-btns > * { flex: 1 1 0; min-width: 140px; justify-content: center; }
        .p-add { min-width: 0; justify-content: center; transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease; }
        .p-add:hover { background:#0B2659 !important; border-color:#0B2659 !important; color:#FFFFFF !important; transform: translateY(-2px); box-shadow: 0 6px 14px rgba(11,38,89,0.25); }
        .p-ask-price { min-width: 0; justify-content: center; background:#005099 !important; border-color:#005099 !important; color:#FFFFFF !important; text-decoration:none; transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease; }
        .p-ask-price:hover { background:#0B2659 !important; border-color:#0B2659 !important; color:#FFFFFF !important; transform: translateY(-2px); box-shadow: 0 6px 14px rgba(11,38,89,0.25); }
        .p-fav { background:#005099 !important; border-color:#005099 !important; color:#FFFFFF !important; }
        .p-fav:hover { background:#0B2659 !important; border-color:#0B2659 !important; color:#FFFFFF !important; }
        .p-fav.is-fav { color: #FFFFFF !important; border-color:#005099 !important; background: #005099 !important; }
        .p-wa-link { display: inline-flex; align-items: center; justify-content: center; gap: 10px; margin-top: 0; padding: 14px 26px; border-radius: 10px; background: #25D366 !important; border: 1px solid #20BD5A !important; color: #FFFFFF !important; font-size: 16px; font-weight: 800; letter-spacing: 0.03em; text-decoration: none; box-shadow: 0 4px 14px rgba(37, 211, 102, 0.32); transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease; }
        .p-wa-link, .p-wa-link * { color: #FFFFFF !important; }
        .p-wa-link:hover { background: #1EBE57 !important; border-color: #1AA94D !important; color: #FFFFFF !important; transform: translateY(-2px); box-shadow: 0 7px 18px rgba(37, 211, 102, 0.42); }
        @media (max-width: 560px) {
          .p-btns { flex-direction: column; }
          .p-btns > * { width: 100%; min-width: 0; }
        }
      `}</style>
    </div>
  );
}
