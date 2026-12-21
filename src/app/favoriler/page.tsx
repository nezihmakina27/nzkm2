"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Package, ShoppingCart, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getFavs, toggleFav, addToCart, type FavItem } from "@/lib/cart-store";
import { formatPrice as fmtPriceRaw } from "@/lib/utils";
import { LANG_META } from "@/lib/i18n";
import { localizeProductText } from "@/lib/product-names";
import { useStoreSettings } from "@/lib/use-store-settings";
import { useLang } from "@/components/lang-provider";

export default function FavorilerPage() {
  const { settings, texts } = useStoreSettings();
  const { lang, t } = useLang();
  const favTitleText = lang === "tr" ? texts.favTitle : t("favTitle");
  const favLeadText = lang === "tr" ? texts.favLead : t("favLead");
  const formatPrice = (v: number) => fmtPriceRaw(v, LANG_META[lang].locale);
  const [items, setItems] = useState<FavItem[]>([]);
  const sync = () => setItems(getFavs());
  useEffect(() => { sync(); window.addEventListener("cart:changed", sync); return () => window.removeEventListener("cart:changed", sync); }, []);

  return (
    <>
      <SiteHeader />
      <main className="page-top" style={{ background: settings?.favoritesPageBg || "#EAE6DC", color: "#000000" }}>
        <style>{`
          .page-top, .page-top h1, .page-top h2, .page-top h3, .page-top p, .page-top span, .page-top li, .page-top a, .page-top td, .page-top th, .page-top label, .page-top div { color: #000000; }
          .page-top .btn-primary, .page-top .btn-primary * { color: #fff; }
        `}</style>
        <div className="container" style={{ paddingBottom: 72 }}>
          <div className="breadcrumb"><Link href="/">{t("home")}</Link><span className="sep">/</span><span>{t("favorites")}</span></div>
          <div className="listing-head">
            <h1 className="section-title">{favTitleText}</h1>
            <p className="section-lead">{favLeadText}</p>
          </div>

          {items.length === 0 ? (
            <div className="empty-state">
              <h2>{t("favEmptyTitle")}</h2>
              <p>{t("favEmptyText")}</p>
              <div style={{ marginTop: 20 }}><Link href="/urunler" className="btn btn-primary">{t("browseProducts")}</Link></div>
            </div>
          ) : (
            <div className="fav-grid">
              {items.map((i) => (
                <div key={i.id} className="fav-card">
                  <Link href={`/urun/${i.slug}`} className="fav-media">
                    {i.imageUrl ? <Image src={i.imageUrl} alt={i.name} fill sizes="200px" style={{ objectFit: "cover" }} /> : <div className="fav-ph"><Package size={24} /></div>}
                  </Link>
                  <div className="fav-body">
                    <p className="fav-sku">{i.sku}</p>
                    <Link href={`/urun/${i.slug}`} className="fav-name">{localizeProductText(i.name, lang)}</Link>
                    <p className="fav-price">{formatPrice(i.price)}</p>
                    <div className="fav-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => addToCart({ id: i.id, slug: i.slug, name: i.name, sku: i.sku, price: i.price, imageUrl: i.imageUrl, stock: 99 }, 1)}>
                        <ShoppingCart size={14} aria-hidden="true" /> {t("addToCart")}
                      </button>
                      <button className="icon-btn fav-remove" aria-label={t("removeFav")} onClick={() => { toggleFav(i); sync(); }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
      <style>{`
        .fav-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
        .fav-card { display: flex; gap: 16px; padding: 16px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); }
        .fav-media { position: relative; width: 120px; min-height: 120px; background: var(--bg-alt); border: 1px solid var(--line); border-radius: 6px; overflow: hidden; flex-shrink: 0; }
        .fav-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--ink-3); }
        .fav-body { min-width: 0; display: flex; flex-direction: column; }
        .fav-sku { margin: 0; font-family: var(--font-mono), monospace; font-size: 11px; color: var(--ink-3); letter-spacing: 0.04em; }
        .fav-name { margin: 6px 0 0; font-size: 16px; font-weight: 600; color: var(--ink); }
        .fav-price { margin: 8px 0 0; font-size: 16px; color: var(--ink); }
        .fav-actions { margin-top: auto; padding-top: 14px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        .fav-remove { color: var(--ink-3); }
        .fav-remove:hover { color: var(--danger); background: var(--danger-pale); }
        @media (max-width: 800px) { .fav-grid { grid-template-columns: 1fr; } }
        @media (max-width: 480px) { .fav-card { flex-direction: column; } .fav-media { width: 100%; aspect-ratio: 4/3; } }
      `}</style>
    </>
  );
}

