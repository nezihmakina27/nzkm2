import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";
import { getSettings } from "@/lib/settings";
import { getSiteLang } from "@/lib/i18n-server";
import { DICTS } from "@/lib/i18n";
import { SITE, whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function IletisimPage() {
  const settings = await getSettings();
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];
  const phone = settings.storePhone || SITE.phone;
  const phoneDisplay = settings.storePhone || SITE.phoneDisplay;
  const email = settings.storeEmail || "";
  const address = settings.storeAddress || "";

  return (
    <>
      <StoreTheme page="support" />
      <SiteHeader />
      <main className="page-top">
        <div className="container" style={{ paddingBottom: 72, maxWidth: 900 }}>
          <div className="breadcrumb"><Link href="/">{dict.home}</Link><span className="sep">/</span><span>{dict.contactPageTitle}</span></div>
          <div className="listing-head">
            <h1 className="section-title">{dict.contactPageTitle}</h1>
            <p className="section-lead">{dict.contactPageText}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            <div className="side-block" style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 20, margin: 0 }}>
              <p className="side-title">{dict.whatsappOrder}</p>
              <p style={{ margin: "0 0 12px", color: "var(--ink-2)" }}>{phoneDisplay}</p>
              <a className="btn btn-primary btn-sm" href={whatsappLink(phone, dict.waPrefillSupport)} target="_blank" rel="noopener noreferrer">{dict.waWrite}</a>
            </div>
            <div className="side-block" style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 20, margin: 0 }}>
              <p className="side-title">{dict.phoneLabel}</p>
              <p style={{ margin: "0 0 12px", color: "var(--ink-2)" }}><a href={`tel:${phone}`}>{phoneDisplay}</a></p>
              <p className="side-title" style={{ marginTop: 16 }}>{dict.emailOptional.replace(/ \(.*\)$/, "")}</p>
              <p style={{ margin: 0, color: "var(--ink-2)" }}>{email ? <a href={`mailto:${email}`}>{email}</a> : "[E-POSTA BURAYA]"}</p>
            </div>
            <div className="side-block" style={{ border: "1px solid var(--line)", borderRadius: 16, padding: 20, margin: 0 }}>
              <p className="side-title">{dict.deliveryAddress.replace(/ \(.*\)$/, "")}</p>
              <p style={{ margin: "0 0 12px", color: "var(--ink-2)" }}>{address || "[ADRES BURAYA]"}</p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
