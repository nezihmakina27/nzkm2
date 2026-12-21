import Link from "next/link";
import { Package, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { uiTexts } from "@/lib/theme";
import { DICTS, fillTpl } from "@/lib/i18n";
import { getSiteLang } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "@/components/product-card";
import { localizeProductText } from "@/lib/product-names";
import { SITE, whatsappLink } from "@/lib/utils";

const LEAD: Record<string, { stoll: string; shima: string; empty: string; ask: string }> = {
  tr: {
    stoll: "Stoll makineleri için yedek parçalar ve aşınan öğeler. Parça kodunu yazın, size uygun olanı bulalım.",
    shima: "Shıma Seıkı makineleri için yedek parçalar ve aşınan öğeler. Parça kodunu yazın, size uygun olanı bulalım.",
    empty: "Bu markaya ait ürünler yakında burada listelenecek. Parça kodunuzu yazın, size uygun olanı bulalım.",
    ask: "Parçayı sor",
  },
  en: {
    stoll: "Spare parts and wear items for Stoll machines. Write your part code and we will find the right one.",
    shima: "Spare parts and wear items for Shıma Seıkı machines. Write your part code and we will find the right one.",
    empty: "Products for this brand will be listed here soon. Write your part code and we will find the right one.",
    ask: "Ask about this part",
  },
  ar: {
    stoll: "قطع غيار وعناصر استهلاك لماكينات Stoll. اكتب رمز القطعة وسنجد المناسبة لك.",
    shima: "قطع غيار وعناصر استهلاك لماكينات Shıma Seıkı. اكتب رمز القطعة وسنجد المناسبة لك.",
    empty: "سيتم إدراج منتجات هذه العلامة هنا قريباً. اكتب رمز القطعة وسنجد المناسبة لك.",
    ask: "اسأل عن هذه القطعة",
  },
  pt: {
    stoll: "Peças sobresselentes e itens de desgaste para máquinas Stoll. Escreva o código da peça e encontramos a certa.",
    shima: "Peças sobresselentes e itens de desgaste para máquinas Shıma Seıkı. Escreva o código da peça e encontramos a certa.",
    empty: "Os produtos desta marca serão listados aqui em breve. Escreva o código da peça e encontramos a certa.",
    ask: "Perguntar sobre esta peça",
  },
};

export async function BrandCatalog({ brandKey, sp }: { brandKey: "stoll" | "shima"; sp?: Record<string, string | string[] | undefined> }) {
  const q = String(sp?.q || "").trim();
  const kategori = String(sp?.kategori || "").trim();
  const stokta = String(sp?.stokta || "").trim();
  const settings = await getSettings();
  const txt = uiTexts(settings);
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];
  const tx = (k: string) => (lang === "tr" ? (txt as Record<string, string>)[k] : ((dict as Record<string, string>)[k] || (txt as Record<string, string>)[k]));
  const showStock = settings.showStock !== "0";
  const showPrice = settings.showPrice !== "0";
  const showDiscountBadge = settings.showDiscountBadge !== "0";
  const showCategoryBadge = settings.showCategoryBadge !== "0";
  const showDiscountPercent = settings.showDiscountPercent !== "0";
  const discountBadgeText = settings.discountBadgeText || "Flaş İndirim";
  const token = brandKey;
  const brandName = brandKey === "stoll" ? "Stoll" : "Shıma Seıkı";
  const title = (tx(brandKey === "stoll" ? "brandStollButton" : "brandShimaButton") || brandName).replace(/\s*→\s*$/, "").trim() || brandName;
  const lead = LEAD[lang]?.[brandKey] || LEAD.tr[brandKey];
  const emptyText = LEAD[lang]?.empty || LEAD.tr.empty;
  const askText = LEAD[lang]?.ask || LEAD.tr.ask;
  const phone = settings.storePhone || SITE.phone;

  let products: any[] = [];
  let brandCategories: { id: string; name: string; slug: string }[] = [];
  try {
    const tokenProducts = await prisma.product.findMany({
      where: {
        active: true,
        OR: [
          { name: { contains: token } },
          { sku: { contains: token } },
          { description: { contains: token } },
          { brand: { contains: token } },
        ],
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    const catMap = new Map<string, { id: string; name: string; slug: string }>();
    tokenProducts.forEach((p) => { if (p.category) catMap.set(p.category.id, { id: p.category.id, name: p.category.name, slug: p.category.slug }); });
    brandCategories = [...catMap.values()];
    products = tokenProducts.filter((p) => {
      if (kategori && p.category?.slug !== kategori) return false;
      if (stokta === "1" && !(p.stock > 0)) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.description || ""} ${p.brand || ""}`.toLocaleLowerCase("tr");
        if (!hay.includes(q.toLocaleLowerCase("tr"))) return false;
      }
      return true;
    });
  } catch {}

  return (
    <>
      <StoreTheme page="products" />
      <SiteHeader />
      <main className="page-top">
        <section className="brand-hero">
          <div className="container">
            <div className="breadcrumb">
              <Link href="/">{dict.home}</Link><span className="sep">/</span>
              <Link href="/urunler">{dict.products}</Link><span className="sep">/</span>
              <span>{brandName}</span>
            </div>
            <h1 className="brand-hero-title">{title}</h1>
            <p className="brand-hero-lead">{lead}</p>
            <p className="brand-hero-count">{fillTpl(dict.listingCount, { count: products.length })}</p>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 8 }}>
          <div className="container">
            <form className="brand-filters" method="get" action={`/${brandKey}`}>
              <input name="q" defaultValue={q} placeholder={dict.productSearch} aria-label={dict.productSearch} />
              <select name="kategori" defaultValue={kategori} aria-label={dict.categoriesTitle}>
                <option value="">{dict.categoriesTitle}</option>
                {brandCategories.map((c) => (<option key={c.id} value={c.slug}>{localizeProductText(c.name, lang)}</option>))}
              </select>
              <label className="brand-stock">
                <input type="checkbox" name="stokta" value="1" defaultChecked={stokta === "1"} /> {dict.filterStockOnly}
              </label>
              <button type="submit" className="btn btn-primary btn-sm">{dict.applyFilters}</button>
              <Link className="btn btn-ghost btn-sm" href={`/${brandKey}`}>{dict.clearFilters}</Link>
            </form>
            {products.length > 0 ? (
              <div className="brand-grid">
                {products.map((p: any) => (
                  <ProductCard key={p.id} showStock={showStock} showPrice={showPrice} showCategoryBadge={showCategoryBadge} showDiscountBadge={showDiscountBadge} showDiscountPercent={showDiscountPercent} discountBadgeText={discountBadgeText} product={{
                    id: p.id, slug: p.slug, name: localizeProductText(p.name, lang), sku: p.sku, brand: p.brand, price: p.price, discountPercent: p.discountPercent,
                    imageUrl: p.imageUrl, stock: p.stock, categoryName: localizeProductText(p.category.name, lang), badgesJson: (p as any).badgesJson || "[]",
                  }} />
                ))}
              </div>
            ) : (
              <div className="brand-empty">
                <Package size={44} aria-hidden="true" />
                <p>{emptyText}</p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                  <a className="btn btn-primary" href={whatsappLink(phone, dict.waPrefillSupport)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> {askText}</a>
                  <Link className="btn btn-outline" href="/urunler">{dict.allProducts}</Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
      <style>{`
        .brand-hero { padding: 56px 0 8px; text-align: center; }
        .brand-hero .breadcrumb { justify-content: center; }
        .brand-hero-title { margin: 18px 0 0; font-size: clamp(32px, 4.5vw, 52px); line-height: 1.12; font-weight: 700; color: var(--ink); overflow-wrap: break-word; }
        .brand-hero-lead { margin: 16px auto 0; max-width: 640px; font-size: 18px; line-height: 1.7; color: var(--ink-2); }
        .brand-hero-count { margin: 14px 0 0; font-family: var(--font-mono), monospace; font-size: 13px; color: var(--ink-3); }
        .brand-empty { text-align: center; padding: 56px 20px; border: 1px dashed var(--line-strong); border-radius: var(--radius-lg); background: var(--surface); color: var(--ink-2); }
        .brand-empty svg { color: var(--ink-3); display: block; margin: 0 auto; }
        .brand-empty p { max-width: 520px; margin: 14px auto 20px; line-height: 1.7; }
        .brand-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px; }
        .brand-grid .product-card { flex-direction: column; }
        .brand-grid .product-media { width: 100%; }
        .brand-filters { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 24px; }
        .brand-filters input[name="q"] { flex: 1; min-width: 200px; min-height: 44px; padding: 0 14px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); color: var(--ink); }
        .brand-filters select { min-height: 44px; padding: 0 12px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--surface); color: var(--ink); }
        .brand-stock { display: inline-flex; gap: 7px; align-items: center; min-height: 44px; color: var(--ink-2); font-size: 14px; font-weight: 600; }
      `}</style>
    </>
  );
}
