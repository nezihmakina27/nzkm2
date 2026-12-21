"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Trash2, Minus, Plus, MessageCircle, Package } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCart, updateCartQty, removeFromCart, clearCart, type CartItem } from "@/lib/cart-store";
import { formatPrice, SITE, whatsappLink } from "@/lib/utils";
import { WA_ORDER_BLOCKS, buildMessage, defaultBlockState, parseBlockState } from "@/lib/wa-template";
import { useStoreSettings } from "@/lib/use-store-settings";

export default function SepetPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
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

  const subtotal = items.reduce((a, b) => a + b.price * b.quantity, 0);
  const total = Math.max(0, subtotal - discount);

  // revalidate coupon when subtotal changes
  useEffect(() => {
    if (!couponCode.trim() || discount <= 0) return;
    fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: couponCode, subtotal }) })
      .then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) setDiscount(Number(d.discount) || 0);
        else { setDiscount(0); setCouponMsg(d.error || "Kupon artık geçerli değil."); }
      }).catch(() => {});
  }, [subtotal]);

  const applyCoupon = async () => {
    setCouponMsg(null);
    if (!couponCode.trim()) { setDiscount(0); setCouponMsg("Kupon kodu girin."); return; }
    const res = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: couponCode, subtotal }) });
    const data = await res.json();
    if (!res.ok) { setDiscount(0); setCouponMsg(data.error || "Kupon uygulanamadı."); return; }
    setDiscount(Number(data.discount) || 0);
    const d = Number(data.discount) || 0; const label = data.type === 'percent' ? `%${data.value}` : formatPrice(Number(data.value)||0); setCouponMsg(`Kupon uygulandı (${label}): -${formatPrice(d)}`);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (items.length === 0) { setErr("Sepetiniz boş."); return; }
    if (!name.trim() || !phone.trim()) { setErr("Ad soyad ve telefon gerekli."); return; }
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name, phone, address, note, couponCode: couponCode || undefined,
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sipariş oluşturulamadı.");

      const itemLines = items
        .map((i, idx) => `${idx + 1}. ${i.name} (${i.sku}) x${i.quantity} = ${formatPrice(i.price * i.quantity)}`)
        .join("\n");

      const message = buildMessage(parseBlockState(waBlocks, WA_ORDER_BLOCKS), WA_ORDER_BLOCKS, {
        storeName,
        orderNo: String(data.orderNo || ""),
        date: new Date().toLocaleString("tr-TR"),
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

      const wa = whatsappLink(storePhone, message);
      clearCart();
      setDone(data.orderNo);
      window.open(wa, "_blank");
    } catch (e: any) {
      setErr(e.message || "Bir hata oluştu.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="page-top">
        <div className="container">
          <div className="breadcrumb"><Link href="/">Ana sayfa</Link><span className="sep">/</span><span>Sepet</span></div>
          <div className="listing-head">
            <h1 className="section-title">{texts.cartTitle}</h1>
            <p className="section-lead">{texts.cartLead}</p>
          </div>

          {done ? (
            <div className="empty-state" style={{ marginBottom: 72 }}>
              <h3>Sipariş kaydı oluşturuldu</h3>
              <p>Sipariş numaranız <strong>{done}</strong>. WhatsApp mesajı açıldı. Mesajı göndererek siparişi iletebilirsiniz.</p>
              <div style={{ marginTop: 20, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/urunler" className="btn btn-primary">Ürünlere dön</Link>
                <Link href="/" className="btn btn-outline">Ana sayfa</Link>
              </div>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items">
                {items.length === 0 ? (
                  <div className="empty-state">
                    <h2>Sepetiniz boş</h2>
                    <p>Parça eklemek için ürün kataloğuna göz atın.</p>
                    <div style={{ marginTop: 20 }}><Link href="/urunler" className="btn btn-primary">Ürünleri incele</Link></div>
                  </div>
                ) : items.map((i) => (
                  <div key={i.id} className="cart-item">
                    <div className="cart-media">
                      {i.imageUrl ? <Image src={i.imageUrl} alt={i.name} fill sizes="96px" style={{ objectFit: "cover" }} /> : <div className="cart-ph"><Package size={20} /></div>}
                    </div>
                    <div className="cart-info">
                      <p className="cart-sku">{i.sku}</p>
                      <Link href={`/urun/${i.slug}`} className="cart-name">{i.name}</Link>
                      <p className="cart-price">{formatPrice(i.price)}</p>
                    </div>
                    <div className="cart-qty">
                      <button type="button" className="p-qty-btn" aria-label="Azalt" onClick={() => updateCartQty(i.id, i.quantity - 1)}><Minus size={15} /></button>
                      <span className="cart-qty-val">{i.quantity}</span>
                      <button type="button" className="p-qty-btn" aria-label="Artır" onClick={() => updateCartQty(i.id, Math.min(i.quantity + 1, Math.max(i.stock, 99)))}><Plus size={15} /></button>
                    </div>
                    <p className="cart-line-total">{formatPrice(i.price * i.quantity)}</p>
                    <button type="button" className="cart-remove" aria-label={`${i.name} kaldır`} onClick={() => removeFromCart(i.id)}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>

              <div className="cart-side">
                <div className="cart-summary">
                  <p className="cart-summary-title">Sipariş özeti</p>
                  <div className="cart-sum-row"><span>Ara toplam</span><span>{formatPrice(subtotal)}</span></div>
                  {discount > 0 && <div className="cart-sum-row"><span>İndirim</span><span style={{ color: "var(--accent-text, var(--accent))" }}>-{formatPrice(discount)}</span></div>}
                  <div className="cart-sum-row"><span>Kargo / teslimat</span><span className="muted">WhatsApp&apos;ta netleşir</span></div>
                  <div className="cart-sum-row total"><span>Toplam</span><span>{formatPrice(total)}</span></div>
                  {(usdRate > 0 || eurRate > 0) && (
                    <p className="fx-line">
                      {usdRate > 0 ? `≈ $${(total / usdRate).toFixed(2)}` : ""}
                      {usdRate > 0 && eurRate > 0 ? " · " : ""}
                      {eurRate > 0 ? `≈ €${(total / eurRate).toFixed(2)}` : ""}
                    </p>
                  )}
                  <div className="coupon-row">
                    <input className="field-input" placeholder="Kupon kodu" value={couponCode} onChange={(e)=>setCouponCode(e.target.value.toUpperCase())} onKeyDown={(e)=>{ if(e.key==="Enter"){ e.preventDefault(); applyCoupon(); } }} />
                    <button type="button" className="btn btn-outline btn-sm" onClick={applyCoupon}>Uygula</button>
                  </div>
                  {couponMsg && <p className="coupon-msg">{couponMsg}</p>}
                </div>

                <form className="cart-form" onSubmit={submit}>
                  <p className="cart-summary-title">İletişim bilgileri</p>
                  <div className="field">
                    <label className="field-label" htmlFor="c-name">Ad soyad</label>
                    <input id="c-name" className="field-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Adınız Soyadınız" />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="c-phone">Telefon</label>
                    <input id="c-phone" className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="05XX XXX XX XX" />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="c-addr">Teslimat adresi (istee bal)</label>
                    <textarea id="c-addr" className="field-textarea" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Adres / şehir" style={{ minHeight: 80 }} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="c-note">Sipariş notu (opsiyonel)</label>
                    <textarea id="c-note" className="field-textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Parça uyumu, aciliyet vb." style={{ minHeight: 80 }} />
                  </div>
                  {err && <p className="form-err" role="alert">{err}</p>}
                  <button type="submit" className="btn btn-primary cart-submit" disabled={sending || items.length === 0}>
                    <MessageCircle size={16} aria-hidden="true" />
                    {sending ? "Hazırlanıyor..." : texts.cartSubmit}
                  </button>
                  <p className="cart-form-note">Sipariş kaydı panele düşer ve WhatsApp mesajı hazırlanır.</p>
                </form>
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

