import Link from "next/link";
import { Package, Search } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { uiTexts } from "@/lib/theme";
import { CategoryIcon } from "@/components/category-icon";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

type Props = { searchParams: { q: string; kategori: string } };

export default async function UrunlerPage({ searchParams }: Props) {
  const q = (searchParams.q || "").trim();
  const kategori = (searchParams.kategori || "").trim();

  let categories: { id: string; name: string; slug: string; icon: string | null }[] = [];
  let products: any[] = [];
  let activeCategory: string | null = null;
  const settings = await getSettings();
  const txt = uiTexts(settings);
  const showStock = settings.showStock !== "0";
  const showPrice = settings.showPrice !== "0";
  const showDiscountBadge = (settings as any).showDiscountBadge !== "0";
  const showCategoryBadge = (settings as any).showCategoryBadge !== "0";
  const showDiscountPercent = (settings as any).showDiscountPercent !== "0";
  const discountBadgeText = (settings as any).discountBadgeText || "Flaş İndirim";

  try {
    categories = await prisma.category.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true, slug: true, icon: true } });
    activeCategory = kategori ? (categories.find((c) => c.slug === kategori)?.name || null) : null;
    products = await prisma.product.findMany({
      where: {
        active: true,
        ...(kategori ? { category: { slug: kategori } } : {}),
        ...(q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }, { description: { contains: q } }] } : {}),
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
  } catch {
    // db not ready
  }

  return (
    <>
      <StoreTheme page="products" />
      <SiteHeader />
      <main className="page-top">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Ana sayfa</Link><span className="sep">/</span>
            <span>Ürünler</span>
            {activeCategory && <><span className="sep">/</span><span>{activeCategory}</span></>}
          </div>

          <div className="listing-head">
            <div>
            <h1 className="section-title">{txt.productsTitle}</h1>
              <p className="section-lead">{txt.productsLead}</p>
            </div>
          </div>

          <div className="listing-layout">
            <aside className="listing-side">
              <div className="side-block">
                <p className="side-title">Arama</p>
                <form action="/urunler" method="get" className="side-search">
                  {kategori && <input type="hidden" name="kategori" value={kategori} />}
                  <label className="sr-only" htmlFor="q">Ara</label>
                  <input id="q" name="q" defaultValue={q} className="field-input" placeholder="Parça adı veya SKU" />
                  <button type="submit" className="btn btn-primary btn-sm side-search-btn"><Search size={15} aria-hidden="true" />Ara</button>
                </form>
              </div>

              <div className="side-block">
                <p className="side-title">Kategori</p>
                <div className="side-links">
                  <Link href={`/urunler${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={`side-link ${!kategori ? "active" : ""}`}><Package size={16} aria-hidden="true" />Tüm ürünler</Link>
                  {categories.map((c) => (
                    <Link key={c.id} href={`/urunler?kategori=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`side-link ${kategori === c.slug ? "active" : ""}`}>
                      <span className="side-cat-icon">{(c as any).image ? <img src={(c as any).image} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} /> : <CategoryIcon slug={c.slug} icon={(c as any).icon} size={18} />}</span>
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="side-block side-note">
                <p className="side-note-title">Sipariş notu</p>
                <p className="side-note-text">Ürünü sepete ekleyip WhatsApp’tan sipariş mesajı oluşturabilirsiniz.</p>
              </div>
            </aside>

            <div className="listing-main">
              <div className="listing-bar">
                <p className="listing-count">{products.length} ürün</p>
                {(q || kategori) && <Link href="/urunler" className="btn btn-ghost btn-sm">Filtreleri temizle</Link>}
              </div>

              {products.length > 0 ? (
                <div className="listing-grid">
                  {products.map((p) => (
                    <ProductCard key={p.id} showStock={showStock} showPrice={showPrice} showCategoryBadge={showCategoryBadge} showDiscountBadge={showDiscountBadge} showDiscountPercent={showDiscountPercent} discountBadgeText={discountBadgeText} product={{
                      id: p.id, slug: p.slug, name: p.name, sku: p.sku, brand: p.brand, price: p.price, discountPercent: p.discountPercent,
                      imageUrl: p.imageUrl, stock: p.stock, categoryName: p.category.name,
                        currency: (p as any).currency || "TL", priceOriginal: Number((p as any).priceOriginal || 0), badgesJson: (p as any).badgesJson || "[]",
                    }} />
                  ))}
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
        .side-block { padding: 20px 8px; margin: 0 -8px; border-bottom: 1px solid var(--line); }
        .side-block:first-child { padding-top: 0; }
        .side-title { margin: 0 0 14px; font-size: 13px; font-weight: 600; color: var(--ink); }
        .side-search { display: flex; flex-direction: column; gap: 10px; }
        .side-search-btn { align-self: flex-start; }
        .side-links { display: flex; flex-direction: column; gap: 2px; }
        .side-link { padding: 9px 10px; margin: 0 -10px; font-size: 14px; color: var(--ink-2); border-radius: 4px; display: flex; align-items: center; gap: 10px; }
        .side-link svg { flex-shrink: 0; color: var(--ink-3); }
        .side-cat-icon { width: 28px; height: 28px; border-radius: 7px; background: color-mix(in srgb, var(--accent) 10%, transparent); color: var(--accent-text, var(--accent)); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
        .side-link:hover { color: var(--ink); background: color-mix(in srgb, var(--ink) 5%, transparent); }
        .side-link.active { color: var(--accent-text, var(--accent)); background: var(--accent-pale); font-weight: 500; }
        .side-link.active svg { color: var(--accent-text, var(--accent)); }
        .side-note { background: #FFFFFF; padding: 18px; border: 1px solid var(--line); border-radius: var(--radius); margin-top: 20px; }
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
        @media (max-width: 560px) { .listing-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
