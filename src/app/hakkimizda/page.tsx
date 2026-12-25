import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StoreTheme } from "@/components/store-theme";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Hakkımızda | Nezih Makina - 20 Yıllık Tecrübe" },
  description:
    "Nezih Makina, 20 yılı aşkın tecrübesiyle Shıma Seıkı ve Stoll triko makineleri için yedek parça, kafa bakımı, plaka yıkama ve teknik destek sunar.",
  alternates: { canonical: "/hakkimizda" },
};

export default function HakkimizdaPage() {
  return (
    <>
      <StoreTheme page="home" />
      <SiteHeader />
      <main className="page-top">
        <section className="section" style={{ paddingTop: 28, paddingBottom: 48 }}>
          <div className="container" style={{ maxWidth: 920 }}>
            <div className="breadcrumb"><Link href="/">Ana Sayfa</Link><span className="sep">/</span><span>Hakkımızda</span></div>
            <p className="eyebrow" style={{ marginTop: 8 }}>Nezih Makina</p>
            <h1 className="section-title" style={{ marginTop: 8 }}>Hakkımızda</h1>
            <p className="section-lead" style={{ maxWidth: 820 }}>
              Nezih Makina olarak 20 yılı aşkın sektör tecrübemizle, triko tekstil üreticilerinin yanındayız.
              Amacımız; makinelerinizin kesintisiz çalışması için doğru parçayı, doğru hizmeti ve güvenilir desteği zamanında sunmaktır.
            </p>

            <div style={{ display: "grid", gap: 18, marginTop: 24 }}>
              <div style={{ border: "1px solid #D7DFE8", borderRadius: 14, background: "#fff", padding: 24 }}>
                <h2 style={{ margin: "0 0 10px", fontSize: 22, color: "#0f172a" }}>20 Yıllık Tecrübe, Profesyonel Hizmet</h2>
                <p style={{ margin: 0, color: "#475569", lineHeight: 1.85, fontSize: 15 }}>
                  20 yıldır triko makinaları sektöründe hizmet veren Nezih Makina; <strong>Shıma Seıkı</strong> ve <strong>Stoll</strong>
                  {" "}düz örme triko makineleri üzerine uzmanlaşmıştır. Yıllar içinde edindiğimiz bilgi birikimi ve sahadaki tecrübemizle,
                  müşterilerimize sadece ürün değil, gerçek bir çözüm ortağı sunuyoruz. İhtiyacınız olan yedek parçayı doğru şekilde belirler,
                  hızlı tedarik eder ve üretiminizin aksamaması için yanınızda oluruz.
                </p>
              </div>

              <div style={{ border: "1px solid #D7DFE8", borderRadius: 14, background: "#fff", padding: 24 }}>
                <h2 style={{ margin: "0 0 10px", fontSize: 22, color: "#0f172a" }}>Neler Yapıyoruz?</h2>
                <p style={{ margin: "0 0 12px", color: "#475569", lineHeight: 1.85, fontSize: 15 }}>
                  Nezih Makina olarak triko makinaları için kapsamlı hizmet sunuyoruz:
                </p>
                <ul style={{ margin: 0, paddingLeft: 20, color: "#475569", lineHeight: 1.9, fontSize: 15 }}>
                  <li><strong>Shıma Seıkı yedek parça</strong> tedariği</li>
                  <li><strong>Stoll yedek parça</strong> tedariği</li>
                  <li><strong>Triko makinası kafa bakımı</strong></li>
                  <li><strong>Plaka yıkama</strong> hizmeti</li>
                  <li>Makina teknik destek ve danışmanlık</li>
                  <li>Uygun fiyatlı, güvenilir ve hızlı tedarik</li>
                </ul>
              </div>

              <div style={{ border: "1px solid #D7DFE8", borderRadius: 14, background: "#fff", padding: 24 }}>
                <h2 style={{ margin: "0 0 10px", fontSize: 22, color: "#0f172a" }}>Neden Nezih Makina?</h2>
                <p style={{ margin: 0, color: "#475569", lineHeight: 1.85, fontSize: 15 }}>
                  Sektörde 20 yıllık geçmişimiz, bizi müşterilerimizin güvenilir iş ortağı haline getirmiştir. Parça kodunu veya makine modelini
                  bizimle paylaştığınızda, doğru ürünü en kısa sürede bulmanız için destek oluruz. Stoktan hızlı teslimat, dürüst fiyatlandırma
                  ve satış sonrası destek anlayışımızla çalışırız. Gaziantep merkezli firmamız, Türkiye genelinde müşterilerine yedek parça
                  gönderimi yapmaktadır.
                </p>
              </div>

              <div style={{ border: "1px solid #D7DFE8", borderRadius: 14, background: "#F8FAFC", padding: 24 }}>
                <h2 style={{ margin: "0 0 10px", fontSize: 22, color: "#0f172a" }}>Bizimle İletişime Geçin</h2>
                <p style={{ margin: "0 0 14px", color: "#475569", lineHeight: 1.85, fontSize: 15 }}>
                  Shıma Seıkı veya Stoll makinanız için yedek parça, kafa bakımı ya da plaka yıkama ihtiyacınız varsa bize ulaşın.
                  Uzman ekibimiz size en uygun çözümü sunmak için hazır.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link href="/iletisim" className="btn btn-primary btn-sm">İletişim</Link>
                  <Link href="/urunler" className="btn btn-outline btn-sm">Ürünleri İncele</Link>
                  <Link href="/makina-yikama-bakim" className="btn btn-ghost btn-sm">Kafa Bakımı & Plaka Yıkama</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
