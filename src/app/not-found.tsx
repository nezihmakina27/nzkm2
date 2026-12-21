import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getSettings } from "@/lib/settings";
import { getSiteLang } from "@/lib/i18n-server";
import { DICTS } from "@/lib/i18n";

export default async function NotFound() {
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
  const lang = await getSiteLang(settings.siteLanguage);
  const dict = DICTS[lang];
  return (
    <>
      <SiteHeader />
      <main className="page-top">
        <div className="container" style={{ textAlign: "center", padding: "72px 20px 96px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <h1 className="section-title" style={{ textAlign: "center", width: "100%" }}>{dict.notFoundTitle}</h1>
          <p className="section-lead" style={{ textAlign: "center", width: "100%", marginLeft: "auto", marginRight: "auto" }}>{dict.notFoundText}</p>
          <div style={{ marginTop: 24, display: "flex", justifyContent: "center", width: "100%" }}>
            <Link href="/" className="btn btn-primary">{dict.home}</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
