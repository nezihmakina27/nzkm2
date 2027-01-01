"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Trash2, Minus, Plus, ShoppingBag, ArrowRight, MessageCircle, Check } from "lucide-react";
import { getCart, getCartCount, updateCartQty, removeFromCart, type CartItem } from "@/lib/cart-store";
import { formatPrice, SITE, whatsappLink } from "@/lib/utils";

export function MiniCart() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [phone, setPhone] = useState(SITE.phone);
  const [toastCount, setToastCount] = useState<number | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const sync = () => setItems(getCart());
    sync();
    const onOpen = () => { sync(); setOpen(true); };
    const onAdded = () => {
      sync();
      setOpen(true);
      setToastCount(getCartCount());
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToastCount(null), 3600);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("cart:open", onOpen);
    window.addEventListener("cart:added", onAdded);
    window.addEventListener("cart:changed", sync);
    window.addEventListener("keydown", onKey);
    fetch("/api/public-settings").then((r) => r.json()).then((s) => { if (s.storePhone) setPhone(s.storePhone); }).catch(() => {});
    return () => {
      window.removeEventListener("cart:open", onOpen);
      window.removeEventListener("cart:added", onAdded);
      window.removeEventListener("cart:changed", sync);
      window.removeEventListener("keydown", onKey);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const [mounted, setMounted] = useState(false);
  const [showPrice, setShowPrice] = useState(true);
  const [prodVis, setProdVis] = useState<Record<string, { hidePrice?: boolean; hideStock?: boolean; showPrice?: boolean }>>({});
  const [cartDrawerBg, setCartDrawerBg] = useState("#EAE6DC");
  const refreshSettings = () => {
    fetch("/api/public-settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d) return;
        if (d.storePhone) setPhone(d.storePhone);
        setShowPrice(d.showPrice !== "0");
        if (d.cartDrawerBg) setCartDrawerBg(String(d.cartDrawerBg));
        try {
          setProdVis(d.productVisibility ? JSON.parse(d.productVisibility) : {});
        } catch {
          setProdVis({});
        }
      })
      .catch(() => {});
  };
  useEffect(() => {
    setMounted(true);
    refreshSettings();
  }, []);
  useEffect(() => {
    if (open) refreshSettings();
  }, [open]);

  const isItemPriceVisible = (id: string) => {
    if (!showPrice) return false;
    const v = prodVis[id];
    if (v && (v.hidePrice === true || v.showPrice === false)) return false;
    return true;
  };
  const allPricesVisible = items.length > 0 && items.every((i) => isItemPriceVisible(i.id));
  const total = items.reduce((a, b) => a + (isItemPriceVisible(b.id) ? b.price * b.quantity : 0), 0);
  const count = items.reduce((a, b) => a + b.quantity, 0);

  const waText = items.length
    ? [
        "Merhaba, sepetim hakkında bilgi almak istiyorum.",
        "",
        ...items.map((i) => `- ${i.name} (${i.sku}) x${i.quantity}`),
        ...(allPricesVisible ? ["", `Toplam: ${formatPrice(total)}`] : []),
      ].join("\n")
    : "";

  const overlayUi = (
    <>
      <div className={`mc-root ${open ? "open" : ""}`}>
        <div className="mc-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
        <aside className="mc-drawer" aria-label="Sepet önizleme" aria-hidden={!open} style={{ background: cartDrawerBg }}>
        <div className="mc-head">
          <div className="mc-head-left">
            <ShoppingBag size={18} aria-hidden="true" />
            <p className="mc-title">Sepet <span className="mc-count">{count}</span></p>
          </div>
          <button type="button" className="mc-close" onClick={() => setOpen(false)} aria-label="Sepeti kapat"><X size={18} /></button>
        </div>

        <div className="mc-body" style={{ background: cartDrawerBg }}>
          {items.length === 0 ? (
            <div className="mc-empty">
              <ShoppingBag size={28} aria-hidden="true" />
              <p className="mc-empty-title">Sepetiniz boş</p>
              <p className="mc-empty-text">Ürün kartlarındaki “Sepete ekle” ile parça ekleyin.</p>
              <Link href="/urunler" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Ürünlere göz at</Link>
            </div>
          ) : items.map((i) => (
            <div key={i.id} className="mc-item">
              <div className="mc-item-info">
                <p className="mc-item-sku">{i.sku}</p>
                <Link href={`/urun/${i.slug}`} className="mc-item-name" onClick={() => setOpen(false)}>{i.name}</Link>
                {isItemPriceVisible(i.id) && <p className="mc-item-price">{formatPrice(i.price)}</p>}
              </div>
              <div className="mc-item-side">
                <div className="mc-qty">
                  <button type="button" className="mc-qty-btn" aria-label="Azalt" onClick={() => updateCartQty(i.id, i.quantity - 1)}><Minus size={12} /></button>
                  <span className="mc-qty-val">{i.quantity}</span>
                  <button type="button" className="mc-qty-btn" aria-label="Artır" onClick={() => updateCartQty(i.id, Math.min(i.quantity + 1, Math.max(i.stock, 1)))}><Plus size={12} /></button>
                </div>
                <button type="button" className="mc-remove" aria-label={`${i.name} kaldır`} onClick={() => removeFromCart(i.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="mc-foot">
            {allPricesVisible && <div className="mc-total"><span>Toplam</span><span>{formatPrice(total)}</span></div>}
            <p className="mc-note">{allPricesVisible ? "Kargo ve kesin tutar sipariş mesajında netleşir." : "Fiyat bilgisi ve kesin tutar WhatsApp üzerinden paylaşılır."}</p>
            <Link href="/sepet" className="btn btn-primary mc-btn" onClick={() => setOpen(false)}>Siparişi tamamla <ArrowRight size={15} /></Link>
            <a href={whatsappLink(phone, waText)} target="_blank" rel="noopener noreferrer" className="btn btn-outline mc-btn"><MessageCircle size={15} /> WhatsApp ile sor</a>
          </div>
        )}
      </aside>
      </div>

      {toastCount !== null && (
        <div className="mc-toast" role="status">
          <span className="mc-toast-ic" aria-hidden="true"><Check size={14} /></span>
          <div className="mc-toast-text">
            <p className="mc-toast-title">Sepete eklendi</p>
            <p className="mc-toast-sub">{toastCount} ürün sepette</p>
          </div>
          <button type="button" className="mc-toast-link" onClick={() => { setToastCount(null); setOpen(true); }}>Sepeti gör</button>
          <button type="button" className="mc-toast-close" aria-label="Bildirimi kapat" onClick={() => setToastCount(null)}><X size={13} /></button>
        </div>
      )}

      <style jsx>{`
        .mc-root { position: fixed; inset: 0; z-index: 90; overflow: clip; pointer-events: none; }
        .mc-overlay { position: absolute; inset: 0; background: rgba(24,25,24,0.34); opacity: 0; pointer-events: none; transition: opacity 220ms ease; }
        .mc-root.open .mc-overlay { opacity: 1; pointer-events: auto; }
        .mc-drawer { position: absolute; top: 0; right: 0; height: 100dvh; width: min(390px, 92vw); background: #EAE6DC; border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); transition: transform 240ms cubic-bezier(0.2, 0, 0, 1); box-shadow: -12px 0 40px rgba(24,25,24,0.12); pointer-events: none; color: #000; }
        .mc-root.open .mc-drawer { transform: translateX(0); pointer-events: auto; }
        .mc-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 20px; border-bottom: 1px solid var(--line); background: #FFFFFF; color: #000; }
        .mc-head-left { display: flex; align-items: center; gap: 10px; color: #000; }
        .mc-title { margin: 0; font-size: 16px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
        .mc-count { font-family: var(--font-mono), monospace; font-size: 11px; background: var(--accent); color: var(--btn-ink, #fff); border-radius: 999px; padding: 2px 8px; }
        .mc-close { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; border-radius: 6px; color: var(--ink-2); }
        .mc-close:hover { background: rgba(24,25,24,0.06); color: var(--ink); }
        .mc-body { flex: 1; overflow-y: auto; background: #EAE6DC; color: #000; }
        .mc-empty { padding: 48px 24px; text-align: center; color: var(--ink-3); display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .mc-empty-title { margin: 8px 0 0; font-size: 16px; font-weight: 600; color: var(--ink); }
        .mc-empty-text { margin: 0 0 12px; font-size: 13px; line-height: 1.6; }
        .mc-item { display: flex; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid var(--line); }
        .mc-item-info { min-width: 0; }
        .mc-item-sku { margin: 0; font-family: var(--font-mono), monospace; font-size: 11px; color: var(--ink-3); letter-spacing: 0.04em; }
        .mc-item-name { display: block; margin-top: 4px; font-size: 14px; font-weight: 500; color: var(--ink); line-height: 1.4; }
        .mc-item-name:hover { text-decoration: underline; }
        .mc-item-price { margin: 6px 0 0; font-size: 13px; color: var(--ink-2); }
        .mc-item-side { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
        .mc-qty { display: inline-flex; align-items: center; border: 1px solid var(--line-strong); border-radius: 5px; background: #FFFFFF; color: #000; }
        .mc-qty-btn { width: 26px; height: 28px; display: flex; align-items: center; justify-content: center; color: #000; }
        .mc-qty-btn:hover { background: rgba(24,25,24,0.05); color: var(--ink); }
        .mc-qty-val { min-width: 22px; text-align: center; font-size: 12px; font-family: var(--font-mono), monospace; color: #000; }
        .mc-remove { color: var(--ink-3); width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; border-radius: 4px; }
        .mc-remove:hover { color: var(--danger); background: var(--danger-pale); }
        .mc-foot { border-top: 1px solid var(--line); padding: 18px 20px 22px; background: #FFFFFF; color: #000; }
        .mc-total { display: flex; justify-content: space-between; font-size: 16px; font-weight: 600; color: var(--ink); }
        .mc-note { margin: 6px 0 14px; font-size: 12px; color: var(--ink-3); }
        .mc-btn { width: 100%; justify-content: center; margin-bottom: 8px; }
        .mc-toast {
          position: fixed; right: 20px; bottom: 20px; z-index: 95;
          display: flex; align-items: center; gap: 11px;
          padding: 12px 14px; max-width: min(360px, calc(100vw - 40px));
          background: #181918; color: #F6F5F1;
          border-radius: 10px; box-shadow: 0 12px 32px rgba(24,25,24,0.28);
          animation: mc-toast-in 220ms cubic-bezier(0.2, 0, 0, 1);
        }
        @keyframes mc-toast-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .mc-toast-ic { width: 26px; height: 26px; border-radius: 50%; background: rgba(46,139,94,0.22); color: #8FD3AE; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .mc-toast-text { min-width: 0; }
        .mc-toast-title { margin: 0; font-size: 13px; font-weight: 600; }
        .mc-toast-sub { margin: 2px 0 0; font-size: 11.5px; color: #B8BAB5; font-family: var(--font-mono), monospace; }
        .mc-toast-link { margin-left: 6px; padding: 6px 10px; border-radius: 5px; background: rgba(255,255,255,0.10); color: #F6F5F1; font-size: 12px; font-weight: 500; white-space: nowrap; }
        .mc-toast-link:hover { background: rgba(255,255,255,0.18); }
        .mc-toast-close { width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; border-radius: 4px; color: #8C8F89; flex-shrink: 0; }
        .mc-toast-close:hover { color: #F6F5F1; background: rgba(255,255,255,0.08); }
        @media (prefers-reduced-motion: reduce) { .mc-drawer, .mc-overlay { transition: none; } .mc-toast { animation: none; } }
      `}</style>
    </>
  );

  return mounted ? createPortal(overlayUi, document.body) : null;
}
