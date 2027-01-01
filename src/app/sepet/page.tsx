"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Trash2, Minus, Plus, MessageCircle, Package } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCart, updateCartQty, removeFromCart, clearCart, type CartItem } from "@/lib/cart-store";
import { formatPrice as fmtPriceRaw, SITE, whatsappLink } from "@/lib/utils";
import { WA_ORDER_BLOCKS, buildMessage, defaultBlockState, parseBlockState } from "@/lib/wa-template";
import { useStoreSettings } from "@/lib/use-store-settings";
import { useLang } from "@/components/lang-provider";
import { LANG_META } from "@/lib/i18n";
import { localizeProductText } from "@/lib/product-names";
import { TR_CITIES, TR_PROVINCES } from "@/lib/tr-cities";

export default function SepetPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [note, setNote] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [waBlocks, setWaBlocks] = useState(defaultBlockState(WA_ORDER_BLOCKS));
  const [storeName, setStoreName] = useState("Nezih Makina");
  const [storePhone, setStorePhone] = useState(SITE.phone);
  const [usdRate, setUsdRate] = useState(0);
  const [eurRate, setEurRate] = useState(0);
  const { settings, texts } = useStoreSettings();
  const { lang, t } = useLang();
  const showPrice = settings?.showPrice !== "0";
  let prodVis: Record<string, { hidePrice?: boolean; hideStock?: boolean; showPrice?: boolean }> = {};
  try { prodVis = settings?.productVisibility ? JSON.parse(settings.productVisibility) : {}; } catch {}
  const isItemPriceVisible = (id: string) => {
    if (!showPrice) return false;
    const v = prodVis[id];
    if (v && (v.hidePrice === true || v.showPrice === false)) return false;
    return true;
  };
  const allPricesVisible = items.length > 0 && items.every((i) => isItemPriceVisible(i.id));
  const cartTitleText = lang === "tr" ? texts.cartTitle : t("cartTitle");
  const cartLeadText = lang === "tr" ? texts.cartLead : t("cartLead");
  const cartSubmitText = lang === "tr" ? texts.cartSubmit : t("cartSubmit");
  const formatPrice = (v: number) => fmtPriceRaw(v, LANG_META[lang].locale);

  const sync = () => setItems(getCart());
  useEffect(() => {
    sync();
    window.addEventListener("cart:changed", sync);
    return () => window.removeEventListener("cart:changed", sync);
  }, []);

  useEffect(() => {
    if (!settings) return;
    if (settings.waOrderBlocks) setWaBlocks(settings.waOrderBlocks);
    if (settings.storeName) setStoreName(settings.storeName);
    if (settings.storePhone) setStorePhone(settings.storePhone);
    if (settings.usdRate) setUsdRate(Number(settings.usdRate) || 0);
    if (settings.eurRate) setEurRate(Number(settings.eurRate) || 0);
  }, [settings]);

  useEffect(() => {
    let alive = true;
    const pull = async () => { try { const r = await fetch("/api/rates", { cache: "no-store" }); if (!r.ok) return; const d = await r.json(); if (!alive) return; if (d.usdTry) setUsdRate(Number(d.usdTry) || 0); if (d.eurTry) setEurRate(Number(d.eurTry) || 0); } catch {} };
    pull();
    const id = setInterval(pull, 2000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const subtotal = items.reduce((a, b) => a + b.price * b.quantity, 0);
  const total = Math.max(0, subtotal - discount);

  // revalidate coupon when subtotal changes
  useEffect(() => {
    if (!couponCode.trim() || discount <= 0) return;
    fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: couponCode, subtotal }) })
      .then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) setDiscount(Number(d.discount) || 0);
        else { setDiscount(0); setCouponMsg(d.error || t("couponExpired")); }
      }).catch(() => {});
  }, [subtotal]);

  const applyCoupon = async () => {
    setCouponMsg(null);
    if (!couponCode.trim()) { setDiscount(0); setCouponMsg(t("couponEnter")); return; }
    const res = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: couponCode, subtotal }) });
    const data = await res.json();
    if (!res.ok) { setDiscount(0); setCouponMsg(data.error || t("couponInvalid")); return; }
    setDiscount(Number(data.discount) || 0);
    const d = Number(data.discount) || 0; const label = data.type === 'percent' ? `%${data.value}` : formatPrice(Number(data.value)||0); setCouponMsg(t("couponApplied", { label, amount: formatPrice(d) }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (items.length === 0) { setErr(t("cartEmptyErr")); return; }
    if (!name.trim() || !phone.trim()) { setErr(t("namePhoneRequired")); return; }
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) { setErr(t("invalidEmail")); return; }
    const digits = phone.replace(/\D/g, "");
    const national = digits.startsWith("90") ? digits.slice(2) : digits.startsWith("0") ? digits.slice(1) : digits;
    if (!/^5\d{9}$/.test(national)) { setErr(t("invalidPhone")); return; }
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name, phone, email: cleanEmail || undefined, address, note, couponCode: couponCode || undefined,
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("orderCreateFailed"));

      const itemLines = items
        .map((i, idx) => `${idx + 1}. ${i.name} (${i.sku}) x${i.quantity} = ${formatPrice(i.price * i.quantity)}`)
        .join("\n");

      let message = buildMessage(parseBlockState(waBlocks, WA_ORDER_BLOCKS), WA_ORDER_BLOCKS, {
        storeName,
        orderNo: String(data.orderNo || ""),
        date: new Date().toLocaleString(LANG_META[lang].locale),
        customer: name,
        phone,
        address: address || "-",
        items: itemLines,
        subtotal: formatPrice(subtotal),
        discount: discount > 0 ? `-${formatPrice(discount)}` : "-",
        coupon: couponCode ? couponCode.toUpperCase() : "-",
        total: formatPrice(Number(data.total ?? total)),
        note: note || "-",
        trackUrl: typeof window !== "undefined" ? `${window.location.origin}/siparis-takip` : "/siparis-takip",
      });

      if (cleanEmail) message += `\n${t("emailLabel")}: ${cleanEmail}`;
      const wa = whatsappLink(storePhone, message);
      clearCart();
      setDone(data.orderNo);
      window.open(wa, "_blank");
    } catch (e: any) {
      setErr(e.message || t("genericError"));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="page-top" style={{ background: settings?.cartPageBg || "#EAE6DC", color: "#000000" }}>
        <style>{`
          .page-top, .page-top h1, .page-top h2, .page-top h3, .page-top p, .page-top span, .page-top li, .page-top a, .page-top td, .page-top th, .page-top label, .page-top div { color: #000000; }
          .page-top .btn-primary:not(.cart-submit) { background:#005099 !important; border-color:#005099 !important; color:#FFFFFF !important; }
          .page-top .btn-primary:not(.cart-submit), .page-top .btn-primary:not(.cart-submit) * { color: #FFFFFF !important; }
          .page-top .cart-submit, .page-top .cart-submit * { color: #FFFFFF !important; }
          .page-top .buy-add, .page-top .buy-add * { color: #000 !important; }
        `}</style>
        <div className="container">
          <div className="breadcrumb"><Link href="/">{t("home")}</Link><span className="sep">/</span><span>{t("cart")}</span></div>
          <div className="listing-head">
            <h1 className="section-title">{cartTitleText}</h1>
            <p className="section-lead">{cartLeadText}</p>
          </div>

          {done ? (
            <div className="empty-state" style={{ marginBottom: 72 }}>
              <h3>{t("orderCreatedTitle")}</h3>
              <p>{t("orderCreatedBefore")} <strong>{done}</strong>{t("orderCreatedAfter")}</p>
              <div style={{ marginTop: 20, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/urunler" className="btn btn-primary">{t("backToProducts")}</Link>
                <Link href="/" className="btn btn-outline">{t("home")}</Link>
              </div>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items">
                {items.length === 0 ? (
                  <div className="empty-state">
                    <h2>{t("emptyCartTitle")}</h2>
                    <p>{t("emptyCartText")}</p>
                    <div style={{ marginTop: 20 }}><Link href="/urunler" className="btn btn-primary">{t("browseProducts")}</Link></div>
                  </div>
                ) : items.map((i) => (
                  <div key={i.id} className="cart-item">
                    <div className="cart-media">
                      {i.imageUrl ? <Image src={i.imageUrl} alt={i.name} fill sizes="96px" style={{ objectFit: "cover" }} /> : <div className="cart-ph"><Package size={20} /></div>}
                    </div>
                    <div className="cart-info">
                      <p className="cart-sku">{i.sku}</p>
                      <Link href={`/urun/${i.slug}`} className="cart-name">{localizeProductText(i.name, lang)}</Link>
                      {isItemPriceVisible(i.id) && <p className="cart-price">{formatPrice(i.price)}</p>}
                    </div>
                    <div className="cart-qty">
                      <button type="button" className="p-qty-btn" aria-label={t("decrease")} onClick={() => updateCartQty(i.id, i.quantity - 1)}><Minus size={15} /></button>
                      <span className="cart-qty-val">{i.quantity}</span>
                      <button type="button" className="p-qty-btn" aria-label={t("increase")} onClick={() => updateCartQty(i.id, Math.min(i.quantity + 1, Math.max(i.stock, 99)))}><Plus size={15} /></button>
                    </div>
                    <p className="cart-line-total">{isItemPriceVisible(i.id) ? formatPrice(i.price * i.quantity) : ""}</p>
                    <button type="button" className="cart-remove" aria-label={t("removeItem", { name: i.name })} onClick={() => removeFromCart(i.id)}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>

              <div className="cart-side">
                <div className="cart-summary">
                  <p className="cart-summary-title">{t("summaryTitle")}</p>
                  {allPricesVisible ? (
                    <>
                      <div className="cart-sum-row"><span>{t("subtotal")}</span><span>{formatPrice(subtotal)}</span></div>
                      {discount > 0 && <div className="cart-sum-row"><span>{t("discountLabel")}</span><span style={{ color: "var(--accent-text, var(--accent))" }}>-{formatPrice(discount)}</span></div>}
                      <div className="cart-sum-row"><span>{t("shippingLabel")}</span><span className="muted">{t("shippingNote")}</span></div>
                      <div className="cart-sum-row total"><span>{t("totalLabel")}</span><span>{formatPrice(total)}</span></div>
                      {(usdRate > 0 || eurRate > 0) && (
                        <p className="fx-line">
                          {usdRate > 0 ? `≈ $${(total / usdRate).toFixed(2)}` : ""}
                          {usdRate > 0 && eurRate > 0 ? " · " : ""}
                          {eurRate > 0 ? `≈ €${(total / eurRate).toFixed(2)}` : ""}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="cart-sum-row"><span>Fiyat Bilgisi</span><span className="muted">WhatsApp ile teklif alın</span></div>
                  )}
                  {settings?.showCoupon !== "0" && (
                    <>
                      <div className="coupon-row">
                        <input className="field-input" placeholder={t("couponPlaceholder")} value={couponCode} onChange={(e)=>setCouponCode(e.target.value.toUpperCase())} onKeyDown={(e)=>{ if(e.key==="Enter"){ e.preventDefault(); applyCoupon(); } }} />
                        <button type="button" className="btn btn-outline btn-sm" onClick={applyCoupon}>{t("applyCoupon")}</button>
                      </div>
                      {couponMsg && <p className="coupon-msg">{couponMsg}</p>}
                    </>
                  )}
                </div>

                <div className="cart-form" style={{background:'#fff'}}>
                  <p className="cart-summary-title">Sipariş bilgisi</p>
                  <p style={{margin:0,fontSize:14,lineHeight:1.7,color:'#000'}}>Siparişinizi oluşturmak için bizimle iletişime geçin. Ürünleri sepete ekleyip listeyi paylaşabilirsiniz.</p>
                  <a className="btn btn-primary cart-submit" href={whatsappLink(storePhone, `Merhaba, sepetteki ürünler için sipariş vermek istiyorum.\n\n${items.map((i,idx)=>`${idx+1}. ${i.name} (${i.sku}) x${i.quantity}`).join("\n")}\n${allPricesVisible ? `\nToplam: ${formatPrice(total)}` : ""}`)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle size={16} aria-hidden="true" /> WhatsApp ile sipariş ver
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />

      <style>{`
        .cart-layout { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.7fr); gap: 40px; padding: 8px 0 72px; align-items: start; }
        .cart-items { display: flex; flex-direction: column; gap: 0; border-top: 1px solid var(--line); }
        .cart-item { display: grid; grid-template-columns: 84px minmax(0,1fr) auto auto auto; gap: 16px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--line); }
        .cart-media { position: relative; width: 84px; height: 84px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
        .cart-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--ink-3); }
        .cart-sku { margin: 0; font-family: var(--font-mono), monospace; font-size: 11px; color: var(--ink-3); letter-spacing: 0.04em; }
        .cart-name { display: block; margin: 4px 0 0; font-size: 15px; font-weight: 600; color: var(--ink); }
        .cart-price { margin: 6px 0 0; font-size: 14px; color: var(--ink-2); }
        .cart-qty { display: inline-flex; align-items: center; border: 1px solid var(--line-strong); border-radius: 4px; background: var(--surface); }
        .p-qty-btn { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; color: var(--ink-2); }
        .p-qty-btn:hover { color: var(--ink); background: color-mix(in srgb, var(--ink) 6%, transparent); }
        .cart-qty-val { min-width: 32px; text-align: center; font-size: 14px; font-family: var(--font-mono), monospace; }
        .cart-line-total { margin: 0; font-size: 15px; font-weight: 600; color: var(--ink); min-width: 90px; text-align: right; }
        .cart-remove { width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center; color: var(--ink-3); border-radius: 4px; }
        .cart-remove:hover { color: var(--danger); background: var(--danger-pale); }
        .cart-side { display: flex; flex-direction: column; gap: 20px; position: sticky; top: 88px; }
        .cart-summary, .cart-form { padding: 24px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); }
        .cart-summary-title { margin: 0 0 16px; font-size: 16px; font-weight: 600; color: var(--ink); }
        .cart-sum-row { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--line); font-size: 14px; color: var(--ink-2); }
        .cart-sum-row.total { border-bottom: none; padding-top: 14px; font-size: 17px; font-weight: 600; color: var(--ink); }
        .cart-sum-row .muted { color: var(--ink-3); font-size: 13px; }
        .cart-submit { width: 100%; justify-content: center; margin-top: 6px; }
        .coupon-row { display:flex; gap:8px; margin-top:16px; }
        .coupon-row .field-input { min-height:42px; }
        .coupon-msg { margin:10px 0 0; font-size:12px; color:var(--ink-2); line-height:1.6; }
        .fx-line { margin: 6px 0 0; font-size: 12px; color: var(--ink-3); font-family: var(--font-mono), monospace; text-align: right; }
        .cart-form-note { margin: 14px 0 0; font-size: 12px; line-height: 1.7; color: var(--ink-3); }
        .form-err { margin: 0 0 14px; font-size: 14px; color: var(--danger); }
        @media print { .site-header, .site-footer, .cart-form, .cart-qty, .cart-remove, .coupon-row, .wa-fab, .mobile-bottom-nav { display: none !important; } .cart-layout { grid-template-columns: 1fr; } body { background: #fff; } }
        @media (max-width: 980px) { .cart-layout { grid-template-columns: 1fr; } .cart-side { position: static; } }
        @media (max-width: 700px) {
          .cart-item { grid-template-columns: 72px minmax(0,1fr) auto; gap: 8px 12px; align-items: start; }
          .cart-media { grid-row: 1 / 3; width: 72px; height: 72px; }
          .cart-info { grid-column: 2; grid-row: 1; }
          .cart-remove { grid-column: 3; grid-row: 1; }
          .cart-qty { grid-column: 2; grid-row: 2; justify-self: start; }
          .cart-line-total { grid-column: 3; grid-row: 2; text-align: left; }
        }
      `}</style>
    </>
  );
}

