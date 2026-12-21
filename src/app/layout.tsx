import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono, Montserrat } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { storeVars, THEMES, type ThemeKey, googleFontHref } from "@/lib/theme";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { SiteLoader } from "@/components/site-loader";
import { MaintenanceScreen } from "@/components/maintenance-screen";
import { cookies, headers } from "next/headers";
import { LangProvider } from "@/components/lang-provider";
import { normalizeLang, LANG_META } from "@/lib/i18n";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nezih Makina | Endüstriyel Yedek Parça",
    template: "%s | Nezih Makina",
  },
  description:
    "Tekstil makineleri için rulman, kayış, hidrolik ve elektrik yedek parçalar. Stoktan hızlı teslimat, faturalı satış.",
  icons: {
    icon: "/icon.svg",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
  const vars = storeVars(settings as Record<string, string>, null);
  const themeKey = ((settings as any).theme || "paper") as ThemeKey;
  const themeUi = (THEMES[themeKey] || THEMES.paper).ui || "";
  const fontHref = googleFontHref(settings as Record<string, string>);
  const cookieStore = await cookies();
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "";
  const lang = normalizeLang(cookieStore.get("site-lang")?.value) || normalizeLang(cookieStore.get("lang")?.value) || "tr";
  const dir = LANG_META[lang].dir;
  const maintenanceEnabled = settings.maintenanceEnabled === "1";
  const maintenanceUntil = settings.maintenanceUntil || "";
  const maintenanceUntilTs = maintenanceUntil ? new Date(maintenanceUntil).getTime() : NaN;
  const maintenanceActive = maintenanceEnabled && (Number.isFinite(maintenanceUntilTs) ? maintenanceUntilTs > Date.now() : true);
  const hasAdminSession = Boolean(cookieStore.get("nm_admin")?.value);
  const isAdminPath = pathname.startsWith("/webnezihadmin") || pathname.startsWith("/admin");
  const baseVarCss = `:root{${Object.entries(vars).map(([k, v]) => `${k}:${v};`).join("")}}`;
  return (
    <html lang={lang} dir={dir} className={`${plexSans.variable} ${plexMono.variable} ${montserrat.variable}`} data-theme={themeKey} data-scroll-behavior="smooth">
      <head>
        {fontHref ? <link rel="stylesheet" href={fontHref} /> : null}
        <style id="store-theme-base">{baseVarCss}</style>
      </head>
      <body>
        {maintenanceActive && !hasAdminSession && !isAdminPath ? (
          <MaintenanceScreen message={settings.maintenanceMessage || ""} until={settings.maintenanceUntil || ""} />
        ) : (
          <LangProvider initialLang={lang}>
            {themeUi ? <style dangerouslySetInnerHTML={{ __html: themeUi }} /> : null}
            <SiteLoader />
            {children}
            <WhatsAppFab />
            <AnalyticsTracker />
          </LangProvider>
        )}
      </body>
    </html>
  );
}
