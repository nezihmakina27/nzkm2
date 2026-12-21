import Link from "next/link";
import { notFound } from "next/navigation";
import { Package, ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "@/components/product-card";
import { localizeProductText } from "@/lib/product-names";
import { getSiteLang } from "@/lib/i18n-server";
import { DICTS } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const settings = await getSettings();
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      children: { orderBy: [{ order: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } },
      parent: true,
    },
  });
  if (!category) notFound();

  const childIds = category.children.map((c) => c.id);
  const products = await prisma.product.findMany({
    where: { active: true, OR: [{ categoryId: category.id }, ...(childIds.length ? [{ categoryId: { in: childIds } }] : [])] },
    include: { category: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 60,
  });

  const showStock = settings.showStock !== "0";
  const showPrice = settings.showPrice !== "0";
  const showDiscountBadge = (settings as any).showDiscountBadge !== "0";
  const showCategoryBadge = (settings as any).showCategoryBadge !== "0";
  const showDiscountPercent = (settings as any).showDiscountPercent !== "0";
  const discountBadgeText = (settings as any).discountBadgeText || "Flaş İndirim";
  const title = localizeProductText(category.name, lang);
  const isMachine = /makina/i.test(category.name);

  return (
    <>
      <StoreTheme page="products" />
      <SiteHeader />
      <main className="page-top" style={{ background: "#EAE6DC", color: "#000" }}>
        <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
          <div className="breadcrumb">
            <Link href="/">{dict.home}</Link><span className="sep">/</span>
            <Link href="/urunler">{dict.products}</Link><span className="sep">/</span>
            <span>{title}</span>
          </div>

          <div style={{ margin: "18px 0 24px" }}>
            <p className="eyebrow" style={{ color: "#005099" }}>{isMachine ? "MAKİNALAR" : "YEDEK PARÇA"}</p>
            <h1 className="section-title" style={{ marginBottom: 8 }}>{title}</h1>
            <p style={{ margin: 0, color: "#333", fontSize: 16, lineHeight: 1.7, maxWidth: 760 }}>
              {isMachine
                ? `${title} için satışa sunulan makinaları bu sayfada bulabilirsiniz.`
                : `${title} için model seçin veya aşağıdaki ürünleri inceleyin.`}
            </p>
          </div>

          {category.children.length > 0 && (
            <section style={{ marginBottom: 28 }}>
              <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800, color: "#111" }}>
                {isMachine ? "Makina modelleri" : "Model / alt kategori seçin"}
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
                {category.children.map((c) => (
                  <Link key={c.id} href={`/urunler?kategori=${c.slug}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "14px 16px", background: "#fff", border: "1px solid #d9d9d4", borderRadius: 10, textDecoration: "none", color: "#111", fontWeight: 700, minHeight: 52 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}><Package size={18} color="#005099" />{localizeProductText(c.name, lang)}</span>
                    <ChevronRight size={16} color="#666" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#111" }}>Ürünler</h2>
              <span style={{ fontSize: 13, color: "#444", fontWeight: 600 }}>{products.length} ürün</span>
            </div>
            {products.length > 0 ? (
              <div className="product-grid">
                {products.map((p: any) => (
                  <ProductCard key={p.id} showStock={showStock} showPrice={showPrice} showCategoryBadge={showCategoryBadge} showDiscountBadge={showDiscountBadge} showDiscountPercent={showDiscountPercent} discountBadgeText={discountBadgeText} product={{
                    id: p.id, slug: p.slug, name: localizeProductText(p.name, lang), sku: p.sku, brand: p.brand, price: p.price, discountPercent: p.discountPercent,
                    imageUrl: p.imageUrl, stock: p.stock, categoryName: localizeProductText(p.category.name, lang), badgesJson: (p as any).badgesJson || "[]",
                  }} />
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ background: "#fff" }}>
                <h2 style={{ marginTop: 0 }}>Bu kategoride henüz ürün yok</h2>
                <p style={{ marginBottom: 0 }}>{category.children.length > 0 ? "Yukarıdan bir model seçebilir veya yönetim panelinden ürün ekleyebilirsiniz." : "Yönetim panelinden bu kategoriye alt model kategorileri ve ürünler ekleyebilirsiniz."}</p>
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
