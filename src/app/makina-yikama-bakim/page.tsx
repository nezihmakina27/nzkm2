import type { Metadata } from "next";
import Link from "next/link";
import { Wrench, Droplets, ShieldCheck, Phone, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Kafa Bakımı ve Plaka Yıkama | Shıma Seıkı & Stoll | Nezih Makina" },
  description:
    "Nezih Makina: Shıma Seıkı ve Stoll triko makineleri için profesyonel kafa bakımı, plaka yıkama ve teknik servis hizmeti. Makinenizin performansını koruyun.",
  alternates: { canonical: "/makina-yikama-bakim" },
  keywords: [
    "triko makinası kafa bakımı",
    "Shıma Seıkı kafa bakımı",
    "Stoll kafa bakımı",
    "plaka yıkama",
    "triko makinası plaka yıkama",
    "Shıma Seıkı plaka yıkama",
    "Stoll plaka yıkama",
    "triko makinası bakım",
    "örme makinası teknik servis",
    "Nezih Makina",
  ],
  openGraph: {
    title: "Kafa Bakımı ve Plaka Yıkama | Nezih Makina",
    description:
      "Shıma Seıkı ve Stoll triko makineleri için kafa bakımı, plaka yıkama ve teknik servis hizmeti.",
    url: "/makina-yikama-bakim",
  },
};

const services = [
  {
    icon: Wrench,
    title: "Kafa Bakımı",
    text: "Shıma Seıkı ve Stoll triko makinelerinizin kafa bakımı titizlikle yapılır. Düzenli kafa bakımı ile makinenizin performansı korunur ve arıza riskleri azaltılır.",
  },
  {
    icon: Droplets,
    title: "Plaka Yıkama",
    text: "Triko/örme makinelerinizin plaka yıkama işlemi profesyonel şekilde yapılır. Biriken yağ, toz ve iplik kalıntıları temizlenerek düzgün örgü kalitesi desteklenir.",
  },
  {
    icon: ShieldCheck,
    title: "Teknik Servis & Yedek Parça",
    text: "Makinenizin genel kontrolü, ayarları ve gerekli yedek parça değişimleri uzman ekibimiz tarafından yapılır. Shıma Seıkı ve Stoll için uyumlu yedek parça desteği sağlanır.",
  },
];

export default function KafaBakimDosYikamaPage() {
  return (
    <>
      <StoreTheme page="home" />
      <SiteHeader />
      <main className="page-top">
        <section className="section" style={{ paddingTop: 28, paddingBottom: 24 }}>
          <div className="container" style={{ maxWidth: 980 }}>
            <div className="breadcrumb">
              <Link href="/">Ana Sayfa</Link>
              <span className="sep">/</span>
              <span>Kafa Bakımı ve Plaka Yıkama</span>
            </div>
            <p className="eyebrow" style={{ marginTop: 8 }}>Nezih Makina Teknik Hizmet</p>
            <h1 className="section-title" style={{ marginTop: 8 }}>
              Kafa Bakımı ve Plaka Yıkama
            </h1>
            <p className="section-lead" style={{ maxWidth: 760 }}>
              Nezih Makina olarak <strong>Shıma Seıkı</strong> ve <strong>Stoll</strong> düz örme triko
              makineleri için profesyonel <strong>kafa bakımı</strong>, <strong>plaka yıkama</strong> ve
              teknik servis hizmeti sunuyoruz. Düzenli bakım, makinenizin ömrünü uzatır ve kesintisiz üretim sağlar.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 18,
                marginTop: 28,
              }}
            >
              {services.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.title}
                    className="side-block"
                    style={{ border: "1px solid var(--line)", borderRadius: 14, padding: 22, margin: 0, background: "#fff" }}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: "#EEF5FF", color: "#0B4F8A", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                      <Icon size={22} />
                    </div>
                    <h2 style={{ margin: "0 0 8px", fontSize: 18, color: "var(--ink)" }}>{s.title}</h2>
                    <p style={{ margin: 0, color: "var(--ink-2)", lineHeight: 1.7, fontSize: 14 }}>{s.text}</p>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 32, padding: 24, border: "1px solid var(--line)", borderRadius: 14, background: "#F8FAFC" }}>
              <h2 style={{ margin: "0 0 10px", fontSize: 20, color: "var(--ink)" }}>Hangi Makinalara Hizmet Veriyoruz?</h2>
              <p style={{ margin: 0, color: "var(--ink-2)", lineHeight: 1.75 }}>
                <strong>Shıma Seıkı</strong> ve <strong>Stoll</strong> marka düz örme / triko tekstil makineleri için
                kafa bakımı, plaka yıkama ve yedek parça desteği sağlıyoruz. Makina modelinizi ve ihtiyacınızı bize iletin,
                size en uygun çözümü sunalım.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 18 }}>
                <Link href="/shima" className="btn btn-outline btn-sm">Shıma Seıkı Yedek Parça</Link>
                <Link href="/stoll" className="btn btn-outline btn-sm">Stoll Yedek Parça</Link>
                <Link href="/urunler" className="btn btn-outline btn-sm">Tüm Ürünler</Link>
              </div>
            </div>

            <div style={{ marginTop: 24, padding: 24, border: "1px solid #D7DFE8", borderRadius: 14, background: "#fff" }}>
              <h2 style={{ margin: "0 0 10px", fontSize: 20, color: "var(--ink)" }}>Kafa Bakımı ve Plaka Yıkama İçin İletişime Geçin</h2>
              <p style={{ margin: "0 0 16px", color: "var(--ink-2)", lineHeight: 1.75 }}>
                Kafa bakımı, plaka yıkama veya yedek parça talebiniz için bize ulaşın. Uzman ekibimiz hızlıca dönüş yapar.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <a href="tel:+905326861143" className="btn btn-primary btn-sm" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <Phone size={16} /> 0532 686 11 43
                </a>
                <a href="https://wa.me/905326861143" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <MessageCircle size={16} /> WhatsApp
                </a>
                <Link href="/iletisim" className="btn btn-ghost btn-sm">İletişim Sayfası</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
