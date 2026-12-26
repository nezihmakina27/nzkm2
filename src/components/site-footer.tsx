"use client";

import { SITE } from "@/lib/utils";
import { useStoreSettings } from "@/lib/use-store-settings";
import { useLang } from "@/components/lang-provider";

const IconPhone = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" fill="#22C55E"/>
    <path d="M16.5 14.8c-.2-.1-1.1-.5-1.3-.6-.2-.1-.3-.1-.4.1l-.5.6c-.1.1-.2.1-.4 0-.2-.1-.8-.3-1.4-.9-.5-.5-.9-1.1-1-1.3-.1-.2 0-.3.1-.4l.3-.3.2-.3c.1-.1.1-.2.1-.3l-.5-1.3c-.1-.3-.3-.3-.4-.3h-.4c-.1 0-.3 0-.5.2-.2.2-.7.7-.7 1.7s.7 1.9.8 2.1c.1.1 1.4 2.2 3.4 3 .5.2.8.3 1.1.4.5.1.9.1 1.2.1.4-.1 1.1-.4 1.2-.9.2-.4.2-.8.1-.9-.1-.1-.2-.1-.4-.2Z" fill="#FFFFFF"/>
  </svg>
);
const IconPin = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7Z" fill="#EF4444"/>
    <circle cx="12" cy="9" r="2.8" fill="#FFFFFF"/>
  </svg>
);
const IconMail = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <rect x="2.5" y="5" width="19" height="14" rx="3" fill="#3B82F6"/>
    <path d="m4.5 7 7.5 5.2L19.5 7" fill="none" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const T = {
  tr: { address: "Adres", phone: "Telefon", email: "E-posta", social: "Sosyal Medya", catalog: "Katalog", whatsappCatalog: "WhatsApp Katalog", mapLabel: "Adresi Google Haritalar'da aç", openMap: "Konum Gör", rights: "© 2026 Nezih Makina Triko Tekstil San. Tic. Ltd. Şti. Tüm hakları saklıdır. Sitedeki tüm ürün görselleri, teknik bilgiler ve içerikler izinsiz kopyalanamaz veya çoğaltılamaz.", desc: "Shıma Seıkı ve Stoll düz örgü triko makineleri için kesintisiz üretim sağlayan elektronik kartlar dahil yedek parça tedarikçisi.", pages: "Kurumsal", about: "Hakkımızda", faq: "Sık Sorulan Sorular", bioTitle: "Kısaca Nezih Makina", bio: "20 yılı aşkın tecrübemizle Shıma Seıkı ve Stoll düz örme triko makineleri için orijinal yedek parça, elektronik kart, kafa bakımı ve teknik servis sunuyoruz. Güvenilir tedarik ve uzman destekle üretiminize değer katıyoruz." },
  en: { address: "Address", phone: "Phone", email: "Email", social: "Social Media", catalog: "Catalog", whatsappCatalog: "WhatsApp Catalog", mapLabel: "Open address in Google Maps", openMap: "View Location", rights: "© 2026 Nezih Makina Triko Tekstil San. Tic. Ltd. All rights reserved. All product images, technical information and content on this site may not be copied or reproduced without permission.", desc: "Spare parts supplier for Shıma Seıkı and Stoll flat knitting machines, including electronic boards for uninterrupted production.", pages: "Corporate", about: "About Us", faq: "FAQ", bioTitle: "About Nezih Makina", bio: "With over 20 years of experience, we supply original spare parts, electronic boards, head maintenance and technical service for Shıma Seıkı and Stoll flat knitting machines. We add value to your production with reliable supply and expert support." },
  ar: { address: "العنوان", phone: "الهاتف", email: "البريد الإلكتروني", social: "وسائل التواصل", catalog: "الكتالوج", whatsappCatalog: "كتالوج واتساب", mapLabel: "افتح العنوان في خرائط Google", openMap: "عرض الموقع", rights: "© 2026 Nezih Makina. جميع الحقوق محفوظة.", desc: "مورد قطع غيار لماكينات التريكو المسطحة Shıma Seıkı وStoll.", pages: "المؤسسة", about: "من نحن", faq: "الأسئلة الشائعة", bioTitle: "نبذة عن Nezih Makina", bio: "بخبرة تزيد عن 20 عامًا، نوفر قطع الغيار الأصلية واللوحات الإلكترونية وصيانة الرؤوس والخدمة الفنية لماكينات التريكو المسطحة Shıma Seıkı وStoll. ندعم إنتاجكم بتوريد موثوق وخبرة متخصصة." },
  pt: { address: "Endereço", phone: "Telefone", email: "E-mail", social: "Redes Sociais", catalog: "Catálogo", whatsappCatalog: "Catálogo WhatsApp", mapLabel: "Abrir endereço no Google Maps", openMap: "Ver Localização", rights: "© 2026 Nezih Makina Triko Tekstil San. Tic. Ltd. Todos os direitos reservados.", desc: "Fornecedor de peças para máquinas de malharia retilínea Shıma Seıkı e Stoll, incluindo placas eletrônicas para produção contínua.", pages: "Institucional", about: "Sobre Nós", faq: "Perguntas Frequentes", bioTitle: "Sobre a Nezih Makina", bio: "Com mais de 20 anos de experiência, fornecemos peças originais, placas eletrônicas, manutenção de cabeçotes e serviço técnico para máquinas de malharia retilínea Shıma Seıkı e Stoll. Agregamos valor à sua produção com fornecimento confiável e suporte especializado." },
} as const;

export function SiteFooter() {
  const { lang } = useLang();
  const t = T[lang] || T.tr;
  const ss = useStoreSettings();
  const st = (ss.settings || {}) as Record<string, string>;
  const rawCompany = st.footerCompany || "";
  const company = (rawCompany && !rawCompany.includes("?H MAK") && !rawCompany.includes("T?C"))
    ? rawCompany
    : "NEZİH MAKİNA TEKSTİL SANAYİ TİC. LTD. ŞTİ.";
  const rawDesc = st.footerDescription || "";
  const desc = (rawDesc && !rawDesc.includes("d?z ?rg?") && !rawDesc.includes("par?a tedarik?isi"))
    ? rawDesc
    : t.desc;
  const address = st.footerAddress || "Tekstil Kent Mahallesi 1. Sanayi Caddesi No: 124 Şahinbey / Gaziantep";
  const mapUrl = st.footerMapUrl || "https://www.google.com/maps/search/?api=1&query=Tekstil+Kent+Mahallesi+1.+Sanayi+Caddesi+No%3A+124+%C5%9Eahinbey+%2F+Gaziantep";
  const parseList = (raw: string | undefined, fallback: any[]) => { try { const v = JSON.parse(raw || ""); return Array.isArray(v) ? v : fallback; } catch { return fallback; } };
  const phones: string[] = parseList(st.footerPhones, [st.footerPhone1 || "+90 532 686 11 43", st.footerPhone2 || "+90 537 597 87 51"].filter(Boolean));
  const emails: string[] = parseList(st.footerEmails, [st.footerEmail1 || "nezihmakina2727@gmail.com", st.footerEmail2 || "nezihtriko27@gmail.com"].filter(Boolean));
  const socials: { label: string; url: string }[] = parseList(st.footerSocials, [
    { label: "Instagram", url: st.footerInstagram || "https://www.instagram.com/nezihmakina2727/" },
    { label: "Facebook", url: st.footerFacebook || "https://www.facebook.com/nezihmakinaa/" },
    { label: "YouTube", url: st.footerYoutube || "https://www.youtube.com/@NezihMakina" },
    { label: "WhatsApp Katalog", url: st.footerWhatsappCatalog || "https://wa.me/c/905326861143" },
  ].filter((x:any)=>x.url));
  const rawCopyright = st.footerCopyright || "";
  const copyright = (rawCopyright && !rawCopyright.includes("T?m haklar") && !rawCopyright.includes("?ti"))
    ? rawCopyright
    : (t.rights || "© 2026 Nezih Makina Triko Tekstil San. Tic. Ltd. Şti. Tüm hakları saklıdır.");
  const bg = st.footerBg || "#00294F";
  const textColor = st.footerTextColor || "#FFFFFF";
  const mutedColor = st.footerMutedColor || textColor || "rgba(255,255,255,0.9)";
  const telHref = (p:string) => "tel:" + p.replace(/[^+\d]/g, "");

  return (
    <footer className="site-footer" id="iletisim" style={{ background: bg, color: textColor }}>
      <div className="container footer-grid">
        <div className="footer-box">
          <p className="footer-head footer-head-long" style={{ color: textColor }}>
            <span className="footer-head-icon footer-company-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 21h18" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M5 21V8l7-4 7 4v13" fill="#F59E0B"/>
                <path d="M9 10h2v2H9zM13 10h2v2h-2zM9 14h2v2H9zM13 14h2v2h-2z" fill="#FFFFFF"/>
                <path d="M11 21v-3h2v3" fill="#7C4A03"/>
              </svg>
            </span>
            <span className="footer-company-name">{company}</span>
          </p>
          <p className="footer-value footer-value-small" style={{ color: mutedColor }}>{desc}</p>
        </div>

        <div className="footer-box">
          <a className="footer-head footer-head-link" href={mapUrl} target="_blank" rel="noopener noreferrer" aria-label={t.mapLabel} style={{ color: textColor }}>
            <span className="footer-head-icon"><IconPin /></span>{t.address}
          </a>
          <a className="footer-value footer-map-link" href={mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: mutedColor }}>
            {address}
          </a>
          <a className="footer-map-btn" href={mapUrl} target="_blank" rel="noopener noreferrer" aria-label={t.mapLabel} style={{ color: textColor, borderColor: "rgba(255,255,255,0.35)" }}>
            <span className="footer-map-btn-dot" aria-hidden="true"></span>
            <span>{t.openMap}</span>
          </a>
        </div>

        <div className="footer-box">
          <p className="footer-head" style={{ color: textColor }}><span className="footer-head-icon"><IconPhone /></span>{t.phone}</p>
          <div className="footer-value-stack">
            {phones.map((p, i) => <a key={i} className="footer-value" href={telHref(p)} style={{ color: mutedColor }}>{p}</a>)}
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head" style={{ color: textColor }}><span className="footer-head-icon"><IconMail /></span>{t.email}</p>
          <div className="footer-value-stack">
            {emails.map((em, i) => <a key={i} className="footer-value footer-value-nowrap" href={"mailto:"+em} style={{ color: mutedColor }}>{em}</a>)}
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head" style={{ color: textColor }}>{t.social}</p>
          <div className="footer-socials">
            {socials.map((s, i) => (
              <a key={i} className="footer-social" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} style={{ color: mutedColor }}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" /><path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                <span>{s.label || s.url}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head" style={{ color: textColor }}>{t.catalog}</p>
          <div className="footer-socials">
            <a className="footer-social" href={(socials.find((x:any)=>/whatsapp/i.test(x.label||""))?.url) || "https://wa.me/c/905326861143"} target="_blank" rel="noopener noreferrer" aria-label={t.whatsappCatalog}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="#25D366"/>
                <path d="M7 7.5h7l3 3V16a.5.5 0 0 1-.5.5h-9A.5.5 0 0 1 7 16V7.5Z" fill="#FFFFFF"/>
                <path d="M14 7.5V10h2.5" fill="none" stroke="#25D366" strokeWidth="1.2"/>
                <path d="M9 12h5M9 14h3.5" stroke="#25D366" strokeWidth="1.1" strokeLinecap="round"/>
              </svg>
              <span>{t.whatsappCatalog}</span>
            </a>
            <a className="footer-social" href="https://catalog.ofisx.com/6840cbeba67e4df9a722d7c7" target="_blank" rel="noopener noreferrer" aria-label="OfisX Katalog">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="3" width="18" height="18" rx="5" fill="#4F46E5"/>
                <path d="M8 8h8v2H8zM8 11h8v2H8zM8 14h5v2H8z" fill="#FFFFFF"/>
              </svg>
              <span>OfisX {t.catalog}</span>
            </a>
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head" style={{ color: textColor }}>{t.pages}</p>
          <div className="footer-socials">
            <a className="footer-social" href="/hakkimizda" aria-label={t.about}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" /><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="16.5" r="0.7" fill="currentColor"/></svg>
              <span>{t.about}</span>
            </a>
            <a className="footer-social" href="/sss" aria-label={t.faq}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" /><path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-.9.8-1.7 1.3-1.7 2.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="16.2" r="0.8" fill="currentColor"/></svg>
              <span>{t.faq}</span>
            </a>
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head" style={{ color: textColor }}>
            <span className="footer-head-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" /><path d="M8 9h2v2H8zM14 9h2v2h-2zM9 14h6v1.5H9z" fill="currentColor"/></svg>
            </span>
            Nezih Oyun
          </p>
          <p className="footer-value footer-value-small" style={{ color: mutedColor, marginBottom: 14 }}>Beklerken oyna, kısa bir mola ver.</p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <a href="/oyunlar" className="footer-games-btn">Tıklayın</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom-wrap">
        <div className="container footer-bottom">
          <p>{copyright}</p>
        </div>
      </div>

      <style>{`
        .site-footer { padding: 48px 0 0; border-top: 1px solid #003D75; background: #00294F; color: #FFFFFF; }
        .footer-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; padding-bottom: 32px; border-bottom: 1px solid rgba(255,255,255,0.16); }
        .footer-box { min-width: 0; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.18); border-radius: 14px; padding: 20px 16px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
        .footer-head { margin: 0 0 14px; padding-bottom: 12px; font-size: 17px; font-weight: 700; letter-spacing: 0.01em; color: #FFFFFF; display: flex; align-items: flex-start; gap: 10px; min-height: 62px; border-bottom: 1px solid rgba(255,255,255,0.35); box-sizing: border-box; }
        .footer-head-long { display: flex; align-items: flex-start; gap: 10px; font-size: 12px; line-height: 1.55; letter-spacing: 0.01em; overflow-wrap: anywhere; word-break: break-word; min-height: 62px; }
        .footer-head-long .footer-head-icon { margin-top: 2px; }
        .footer-head-icon { width: 38px; height: 38px; border-radius: 10px; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.16); display: inline-flex; align-items: center; justify-content: center; color: #FFFFFF; flex-shrink: 0; }
        .footer-value { margin: 0; font-size: 13px; line-height: 1.65; color: rgba(255,255,255,0.9); overflow-wrap: anywhere; word-break: break-word; }
        .footer-value-small { font-size: 13px; line-height: 1.75; color: rgba(255,255,255,0.88); letter-spacing: 0.01em; }
        .footer-value-nowrap { white-space: nowrap; font-size: 11px; letter-spacing: -0.02em; }
        .footer-value-stack { display: flex; flex-direction: column; gap: 6px; }
        a.footer-value { color: rgba(255,255,255,0.9); }
        a.footer-value:hover { color: #FFFFFF; text-decoration: underline; text-underline-offset: 3px; }
        .footer-socials { display: flex; flex-direction: column; gap: 10px; }
        .footer-social { display: inline-flex; align-items: center; gap: 10px; color: rgba(255,255,255,0.92); font-size: 13px; line-height: 1.4; padding: 6px 0; transition: color 160ms ease, transform 160ms ease; }
        .footer-social:hover { color: #FFFFFF; transform: translateX(2px); }
        .footer-social svg { flex-shrink: 0; }
        .footer-bottom-wrap { margin-top: 14px; background: #193054; border-top: 1px solid rgba(255,255,255,0.14); }
        .footer-bottom { display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; padding: 20px 24px 28px; font-size: 15px; font-weight: 400; color: rgba(255,255,255,0.82); letter-spacing: 0.01em; }
        .footer-bottom p { margin: 0; text-align: center; line-height: 1.9; max-width: 980px; }
        .footer-games-btn { display:inline-flex; align-items:center; justify-content:center; padding:12px 20px; border-radius:10px; background:#0b2659; color:#FFFFFF !important; font-weight:700; font-size:14px; text-decoration:none; min-width:140px; transition:background 180ms ease, transform 160ms ease, box-shadow 180ms ease; box-shadow:0 4px 12px rgba(0,0,0,0.18); }
        .footer-games-btn:hover { background:#005099; transform:translateY(-1px); box-shadow:0 8px 18px rgba(0,0,0,0.24); color:#FFFFFF !important; text-decoration:none; }
        @media (max-width: 1100px) { .footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 700px) {
          .footer-grid { grid-template-columns: 1fr; gap: 22px; }
          .footer-box { padding: 18px 16px; text-align: center; }
          .footer-head { flex-direction: column; align-items: center; justify-content: flex-start; text-align: center; gap: 10px; font-size: 18px; min-height: auto; }
          .footer-head-long { flex-direction: column; align-items: center; justify-content: flex-start; text-align: center; gap: 12px; min-height: auto; padding-bottom: 14px; }
          .footer-head-long .footer-company-icon { width: 52px; height: 52px; border-radius: 14px; margin: 0 auto; }
          .footer-head-long .footer-company-icon svg { width: 28px; height: 28px; }
          .footer-head-long .footer-company-name { display: block; width: 100%; max-width: 320px; margin: 0 auto; font-size: 16px; font-weight: 800; line-height: 1.45; letter-spacing: 0.01em; text-align: center; color: inherit; word-break: keep-all; overflow-wrap: normal; text-wrap: balance; }
          .footer-head-icon { margin: 0 auto; }
          .footer-value, .footer-value-small { text-align: center; }
          .footer-value-stack { align-items: center; }
          .footer-socials { align-items: center; }
          .footer-social { justify-content: center; }
          .footer-map-btn { margin-left: auto; margin-right: auto; }
          .footer-bottom { justify-content: center; text-align: center; font-size: 12px; }
        }
        @media (max-width: 520px) {
          .footer-grid { grid-template-columns: 1fr; gap: 12px; }
          .site-footer { padding-top: 36px; }
          .footer-box { text-align: center; padding: 20px 18px; }
          .footer-head { justify-content: center; text-align: center; font-size: 19px; min-height: auto; }
          .footer-head-long { justify-content: center; text-align: center; font-size: 14px; line-height: 1.6; min-height: auto; }
          .footer-head-long span { text-align: center; }
          .footer-value { text-align: center; font-size: 15px; line-height: 1.75; }
          .footer-value-small { font-size: 15px; text-align: center; }
          .footer-value-nowrap { white-space: normal; font-size: 14px; letter-spacing: 0; overflow-wrap: anywhere; }
          .footer-value-stack { align-items: center; }
          .footer-map-link { text-align: center; }
          .footer-map-btn { margin-left: auto; margin-right: auto; font-size: 15px; }
          .footer-socials { align-items: center; }
          .footer-social { justify-content: center; font-size: 15px; }
        }

        .footer-head-link { text-decoration: none; cursor: pointer; transition: opacity 0.2s ease, transform 0.15s ease; }
        .footer-head-link:hover { opacity: 0.88; }
        .footer-head-link:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 3px; border-radius: 6px; }
        .footer-map-link { display: block; text-decoration: underline; text-underline-offset: 3px; }
        .footer-map-link:hover { color: #FFFFFF; opacity: 0.9; }
        .footer-map-btn { margin-top: 12px; display: inline-flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.35); background: rgba(255,255,255,0.10); color: #FFFFFF; font-size: 14px; font-weight: 800; text-decoration: none; width: fit-content; max-width: 100%; animation: footerMapPulse 1.4s ease-in-out infinite; letter-spacing: 0.01em; }
        .footer-map-btn:hover { background: rgba(255,255,255,0.18); color: #FFFFFF; }
        .footer-map-btn:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 3px; }
        .footer-map-btn-dot { width: 10px; height: 10px; border-radius: 50%; background: #EF4444; box-shadow: 0 0 0 4px rgba(239,68,68,0.18); flex-shrink: 0; animation: footerDotBlink 1s ease-in-out infinite; }
        @keyframes footerDotBlink { 0%,100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 4px rgba(239,68,68,0.18); } 50% { opacity: 0.25; transform: scale(0.7); box-shadow: 0 0 0 8px rgba(239,68,68,0.08); } }
        @keyframes footerMapPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.0); } 50% { box-shadow: 0 0 0 4px rgba(255,255,255,0.10); } }
      `}</style>
    </footer>
  );
}
