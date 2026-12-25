import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Sık Sorulan Sorular (SSS) | Nezih Makina Yedek Parça" },
  description:
    "Nezih Makina hakkında sık sorulan sorular: Shıma Seıkı ve Stoll yedek parça, kafa bakımı plaka yıkama, sipariş, kargo ve iletişim bilgileri.",
  alternates: { canonical: "/sss" },
  openGraph: {
    title: "Sık Sorulan Sorular | Nezih Makina",
    description:
      "Shıma Seıkı ve Stoll yedek parça, kafa bakımı plaka yıkama, sipariş ve kargo hakkında sık sorulan sorular.",
    url: "/sss",
  },
};

const faqs = [
  {
    q: "Hangi marka makineler için yedek parça sağlıyorsunuz?",
    a: "Ağırlıklı olarak Shıma Seıkı ve Stoll düz örme triko makineleri için yedek parça tedarik ediyoruz. Aradığınız parçayı ürün kodu veya fotoğrafıyla bize iletebilirsiniz.",
  },
  {
    q: "Aradığım yedek parçayı sitede bulamazsam ne yapmalıyım?",
    a: "Parça kodunu, makinanızın modelini veya parçanın fotoğrafını WhatsApp ya da telefon ile bize gönderin. Uygun parçayı hızlıca kontrol edip size dönüş yapalım.",
  },
  {
    q: "Kafa bakımı ve plaka yıkama hizmeti veriyor musunuz?",
    a: "Evet. Shıma Seıkı ve Stoll triko makineleri için kafa bakımı, plaka yıkama ve teknik servis hizmeti sunuyoruz. Detaylar için hizmet sayfamızı inceleyebilir veya bize ulaşabilirsiniz.",
  },
  {
    q: "Siparişimi nasıl verebilirim?",
    a: "Ürünü sepete ekleyip WhatsApp üzerinden sipariş mesajı oluşturabilir veya doğrudan telefon/WhatsApp ile bize ulaşabilirsiniz.",
  },
  {
    q: "Kargo ile gönderim yapıyor musunuz?",
    a: "Evet, Türkiye geneline kargo ile gönderim yapıyoruz. Kargo firması ve teslimat detayları sipariş sırasında netleştirilir.",
  },
  {
    q: "Stok durumu ve fiyat bilgisi nasıl öğrenebilirim?",
    a: "Ürün sayfasındaki bilgiler dışında güncel stok ve fiyat için bizimle iletişime geçebilirsiniz. Hızlı bilgi için WhatsApp hattımızı kullanabilirsiniz.",
  },
  {
    q: "Hangi bölgelere hizmet veriyorsunuz?",
    a: "Gaziantep merkezliyiz; yedek parça gönderimini Türkiye geneline yapıyoruz. Makina bakım/yıkama hizmeti için lütfen bizimle iletişime geçin.",
  },
  {
    q: "Size nasıl ulaşabilirim?",
    a: "Telefon: +90 532 686 11 43 / +90 537 597 87 51. WhatsApp hattımız ve İletişim sayfamız üzerinden de bize ulaşabilirsiniz.",
  },
];

export default function SSSPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <StoreTheme page="home" />
      <SiteHeader />
      <main className="page-top">
        <section className="section" style={{ paddingTop: 28, paddingBottom: 48 }}>
          <div className="container" style={{ maxWidth: 920 }}>
            <div className="breadcrumb">
              <Link href="/">Ana Sayfa</Link>
              <span className="sep">/</span>
              <span>Sık Sorulan Sorular</span>
            </div>
            <p className="eyebrow" style={{ marginTop: 8 }}>Nezih Makina</p>
            <h1 className="section-title" style={{ marginTop: 8 }}>Sık Sorulan Sorular</h1>
            <p className="section-lead" style={{ maxWidth: 760 }}>
              Shıma Seıkı ve Stoll yedek parça, kafa bakımı, plaka yıkama ve sipariş süreci hakkında merak edilenler.
            </p>

            <div style={{ display: "grid", gap: 14, marginTop: 24 }}>
              {faqs.map((f, i) => (
                <details
                  key={i}
                  style={{
                    border: "1px solid #D7DFE8",
                    borderRadius: 12,
                    background: "#fff",
                    padding: "0 18px",
                  }}
                >
                  <summary
                    style={{
                      cursor: "pointer",
                      padding: "16px 0",
                      fontWeight: 700,
                      color: "#0f172a",
                      fontSize: 16,
                      lineHeight: 1.5,
                      listStyle: "none",
                    }}
                  >
                    {f.q}
                  </summary>
                  <div style={{ padding: "0 0 18px", color: "#475569", lineHeight: 1.75, fontSize: 15 }}>
                    {f.a}
                    {f.q.includes("bakım") ? (
                      <>
                        {" "}
                        <Link href="/makina-yikama-bakim" style={{ color: "#0B4F8A", fontWeight: 600 }}>
                          Kafa Bakımı ve Plaka Yıkama →
                        </Link>
                      </>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>

            <div style={{ marginTop: 28, padding: 22, border: "1px solid #D7DFE8", borderRadius: 14, background: "#F8FAFC" }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 20, color: "#0f172a" }}>Sorunuz mu var?</h2>
              <p style={{ margin: "0 0 14px", color: "#475569", lineHeight: 1.7 }}>
                Aradığınız cevabı bulamadıysanız bize ulaşın, yardımcı olalım.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href="https://wa.me/905326861143" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">WhatsApp ile Sor</a>
                <Link href="/iletisim" className="btn btn-outline btn-sm">İletişim</Link>
                <Link href="/urunler" className="btn btn-ghost btn-sm">Ürünleri İncele</Link>
              </div>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
