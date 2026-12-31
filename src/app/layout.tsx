import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono, Montserrat } from "next/font/google";
import "./globals.css";
import { getSettings, pickPublicSettings } from "@/lib/settings";
import { storeVars, THEMES, type ThemeKey, googleFontHref } from "@/lib/theme";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { SiteLoader } from "@/components/site-loader";
import { MaintenanceScreen } from "@/components/maintenance-screen";
import { CookieConsent } from "@/components/cookie-consent";
import { ImageGuard } from "@/components/image-guard";
import { StyledJsxRegistry } from "@/components/styled-jsx-registry";
import { StoreSettingsProvider } from "@/lib/use-store-settings";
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

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://nezihmakina27.com").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nezih Makina Yedek Parça | Shıma Seıkı & Stoll Triko Makina Parçaları",
    template: "%s | Nezih Makina Yedek Parça",
  },
  description:
    "Nezih Makina yedek parça: Shıma Seıkı ve Stoll triko makineleri için orijinal uyumlu yedek parça, makina ve teknik destek. Stoktan hızlı teslimat, güvenilir tedarik. nezihmakina27.com",
  applicationName: "Nezih Makina",
  keywords: [
    "nezih makina yedek parça",
    "Nezih Makina",
    "nezihmakina27",
    "nezihmakina27.com",
    "triko makinası yedek parça",
    "Shıma Seıkı yedek parça",
    "Stoll yedek parça",
    "Shıma yedek parça",
    "Stoll yedek parçaları",
    "örme makinası yedek parça",
    "triko makinası yıkama",
    "kafa bakımı plaka yıkama",
    "triko makinası bakım",
    "Shıma Seıkı bakım",
    "Stoll bakım",
    "endüstriyel yedek parça",
    "tekstil makinası yedek parça",
    "triko tekstil",
    "Gaziantep triko makinası yedek parça",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "Nezih Makina Yedek Parça",
    title: "Nezih Makina Yedek Parça | Shıma Seıkı & Stoll Triko Makina Parçaları",
    description:
      "Nezih Makina yedek parça: Shıma Seıkı ve Stoll triko makineleri için yedek parça, makina ve teknik destek. Stoktan hızlı teslimat.",
    images: [{ url: "/uploads/brands-banner-user.jpeg", width: 1200, height: 630, alt: "Nezih Makina Yedek Parça" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nezih Makina Yedek Parça | Shıma Seıkı & Stoll",
    description: "Shıma Seıkı ve Stoll triko makineleri için yedek parça, makina ve teknik destek. nezihmakina27.com",
    images: ["/uploads/brands-banner-user.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  verification: {
    google: "Fw1kQjgXs0gmuJBmHuLgeAEafE5RHU7HdAP8NqGZO1A",
  },
  category: "industrial",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b2659",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
  const publicSettings = pickPublicSettings(settings as Record<string, string>);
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
  // "Bak?m modu a??k" ise s?re dolsa bile bak?m ekran? g?sterilir (admin kapatana kadar).
  const maintenanceActive = maintenanceEnabled;
  const hasAdminSession = Boolean(cookieStore.get("nm_admin")?.value);
  const isAdminPath = pathname.startsWith("/webnezihadmin") || pathname.startsWith("/admin");
  const isPublicGamePath = pathname.startsWith("/oyunlar");
  const baseVarCss = `:root{${Object.entries(vars).map(([k, v]) => `${k}:${v};`).join("")}}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Nezih Makina",
        url: siteUrl,
        logo: `${siteUrl}/icon.svg`,
        image: `${siteUrl}/uploads/brands-banner-user.jpeg`,
        email: "nezihmakina2727@gmail.com",
        telephone: "+90 532 686 11 43",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Tekstil Kent Mahallesi 1. Sanayi Caddesi No: 124",
          addressLocality: "Şahinbey",
          addressRegion: "Gaziantep",
          addressCountry: "TR",
        },
        sameAs: [
          "https://www.instagram.com/nezihmakina2727/",
          "https://www.facebook.com/nezihmakinaa/",
          "https://www.youtube.com/@NezihMakina",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Nezih Makina Yedek Parça",
        alternateName: ["Nezih Makina", "nezihmakina27"],
        publisher: { "@id": `${siteUrl}/#organization` },
        inLanguage: "tr-TR",
      },
      {
        "@type": "Store",
        "@id": `${siteUrl}/#store`,
        name: "Nezih Makina Yedek Parça",
        url: siteUrl,
        image: `${siteUrl}/uploads/brands-banner-user.jpeg`,
        description:
          "Shıma Seıkı ve Stoll triko makineleri için yedek parça, makina ve teknik destek. Stoktan hızlı teslimat.",
        telephone: "+90 532 686 11 43",
        email: "nezihmakina2727@gmail.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Tekstil Kent Mahallesi 1. Sanayi Caddesi No: 124",
          addressLocality: "Şahinbey",
          addressRegion: "Gaziantep",
          addressCountry: "TR",
        },
        areaServed: "TR",
        knowsAbout: [
          "Shıma Seıkı yedek parça",
          "Stoll yedek parça",
          "triko makinası yedek parça",
          "örme makinası yedek parça",
        ],
      },
    ],
  };
  return (
    <html lang={lang} dir={dir} suppressHydrationWarning className={`${plexSans.variable} ${plexMono.variable} ${montserrat.variable}`} data-theme={themeKey} data-scroll-behavior="smooth">
      <head>
        {fontHref ? <link rel="stylesheet" href={fontHref} /> : null}
        <style id="store-theme-base">{baseVarCss}</style>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <style dangerouslySetInnerHTML={{ __html: `.nm-preloader{position:fixed;inset:0;z-index:99999;overflow:hidden;background:#F1F5F9}` }} />
      </head>
      <body>
        <StyledJsxRegistry>
          {maintenanceActive && !hasAdminSession && !isAdminPath && !isPublicGamePath ? (
            <MaintenanceScreen
              message={settings.maintenanceMessage || ""}
              until={settings.maintenanceUntil || ""}
              phoneDisplay={settings.maintenancePhoneDisplay || ""}
              phoneLink={settings.maintenancePhoneLink || ""}
              email={settings.maintenanceEmail || ""}
              whatsapp={settings.maintenanceWhatsapp || ""}
              catalog={settings.maintenanceCatalog || ""}
              showCountdown={settings.maintenanceShowCountdown || "1"}
              progress={settings.maintenanceProgress || "82"}
            />
          ) : (
            <StoreSettingsProvider initialSettings={publicSettings}>
              <LangProvider initialLang={lang}>
                {themeUi ? <style dangerouslySetInnerHTML={{ __html: themeUi }} /> : null}
                {!isAdminPath ? <SiteLoader imageUrl={String((settings as any).loadingImage || (settings as any).logoUrl || (settings as any).headerLogo || "")} topText={String((settings as any).loaderTopText || "NEZİH MAKİNA • SİSTEM YÜKLENİYOR")} subtitleText={String((settings as any).loaderSubtitleText || "DÜZ ÖRME MAKİNELERİ VE ORİJİNAL YEDEK PARÇALAR • SHIMA SEIKI & STOLL YETKİLİ TEKNİK SERVİS VE TEDARİK")} /> : null}
                {children}
                <WhatsAppFab />
                <AnalyticsTracker />
                <CookieConsent />
                {!isAdminPath ? <ImageGuard /> : null}
              </LangProvider>
            </StoreSettingsProvider>
          )}
        </StyledJsxRegistry>
      </body>
    </html>
  );
}
