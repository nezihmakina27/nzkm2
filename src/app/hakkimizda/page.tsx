import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { getSettings } from "@/lib/settings";
import { getSiteLang } from "@/lib/i18n-server";
import { DICTS } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HakkimizdaPage() {
  const settings = await getSettings();
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];

  return (
    <>
      <StoreTheme page="home" />
      <SiteHeader />
      <main className="page-top">
        <div className="container" style={{ paddingBottom: 72, maxWidth: 860 }}>
          <div className="breadcrumb"><Link href="/">{dict.home}</Link><span className="sep">/</span><span>{dict.aboutTitle}</span></div>
          <div className="listing-head">
            <h1 className="section-title">{dict.aboutTitle}</h1>
            <p className="section-lead">{dict.aboutText}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            <div className="side-block" style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 20, margin: 0 }}>
              <p className="side-title">{dict.brandsTitle}</p>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>{lang==='tr' ? 'Çalışılan markalar ve ürün grupları.' : lang==='en' ? 'Brands and product groups we work with.' : lang==='ar' ? 'العلامات التجارية ومجموعات المنتجات التي نتعامل معها.' : 'Marcas e grupos de produtos com os quais trabalhamos.'}</p>
            </div>
            <div className="side-block" style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 20, margin: 0 }}>
              <p className="side-title">{dict.workingHoursTitle}</p>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>{dict.workingHoursText}</p>
            </div>
            <div className="side-block" style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 20, margin: 0 }}>
              <p className="side-title">{dict.contactPageTitle}</p>
              <p style={{ margin: 0, color: "var(--ink-2)" }}><Link href="/iletisim">{dict.contactPageText}</Link></p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
