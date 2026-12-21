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
  tr: { address: "Adres", phone: "Telefon", email: "E-posta", social: "Sosyal Medya", catalog: "Katalog", whatsappCatalog: "WhatsApp Katalog", mapLabel: "Adresi Google Haritalar'da aç", openMap: "Konum Gör", rights: "© 2027 Nezih Makina Triko Tekstil San. Tic. Ltd. Şti. Tüm hakları saklıdır. Sitedeki tüm ürün görselleri, teknik bilgiler ve içerikler izinsiz kopyalanamaz veya çoğaltılamaz.", desc: "Shıma Seıkı ve Stoll düz örgü triko makinaları için kesintisiz üretim sağlayan elektronik kartlar dahil yedek parça tedarikçisi." },
  en: { address: "Address", phone: "Phone", email: "Email", social: "Social Media", catalog: "Catalog", whatsappCatalog: "WhatsApp Catalog", mapLabel: "Open address in Google Maps", openMap: "View Location", rights: "© 2027 Nezih Makina Triko Tekstil San. Tic. Ltd. All rights reserved. All product images, technical information and content on this site may not be copied or reproduced without permission.", desc: "Spare parts supplier for Shıma Seıkı and Stoll flat knitting machines, including electronic boards for uninterrupted production." },
  ar: { address: "العنوان", phone: "الهاتف", email: "البريد الإلكتروني", social: "وسائل التواصل", catalog: "الكتالوج", whatsappCatalog: "كتالوج واتساب", mapLabel: "افتح العنوان في خرائط Google", openMap: "عرض الموقع", rights: "© 2027 نزيه ماكينة. جميع الحقوق محفوظة. لا يجوز نسخ أو إعادة إنتاج صور المنتجات والمعلومات التقنية والمحتوى دون إذن.", desc: "مورد قطع غيار لآلات الحياكة المسطحة Shıma Seıkı وStoll، بما في ذلك اللوحات الإلكترونية لضمان إنتاج مستمر." },
  pt: { address: "Endereço", phone: "Telefone", email: "E-mail", social: "Redes Sociais", catalog: "Catálogo", whatsappCatalog: "Catálogo WhatsApp", mapLabel: "Abrir endereço no Google Maps", openMap: "Ver Localização", rights: "© 2027 Nezih Makina Triko Tekstil San. Tic. Ltd. Todos os direitos reservados. Imagens, informações técnicas e conteúdos do site não podem ser copiados sem permissão.", desc: "Fornecedor de peças para máquinas de malharia retilínea Shıma Seıkı e Stoll, incluindo placas eletrônicas para produção contínua." },
} as const;

export function SiteFooter() {
  const { lang } = useLang();
  const t = T[lang] || T.tr;

  return (
    <footer className="site-footer" id="iletisim">
      <div className="container footer-grid">
        <div className="footer-box">
          <p className="footer-head footer-head-long">
            <span className="footer-head-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 21h18" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M5 21V8l7-4 7 4v13" fill="#F59E0B"/>
                <path d="M9 10h2v2H9zM13 10h2v2h-2zM9 14h2v2H9zM13 14h2v2h-2z" fill="#FFFFFF"/>
                <path d="M11 21v-3h2v3" fill="#7C4A03"/>
              </svg>
            </span>
            <span>NEZİH MAKİNA TEKSTİL SANAYİ TİC. LTD. ŞTİ.</span>
          </p>
          <p className="footer-value footer-value-small">{t.desc}</p>
        </div>

        <div className="footer-box">
          <a className="footer-head footer-head-link" href="https://www.google.com/maps/search/?api=1&query=Tekstil+Kent+Mahallesi+1.+Sanayi+Caddesi+No%3A+124+%C5%9Eahinbey+%2F+Gaziantep" target="_blank" rel="noopener noreferrer" aria-label={t.mapLabel}>
            <span className="footer-head-icon"><IconPin /></span>{t.address}
          </a>
          <a className="footer-value footer-map-link" href="https://www.google.com/maps/search/?api=1&query=Tekstil+Kent+Mahallesi+1.+Sanayi+Caddesi+No%3A+124+%C5%9Eahinbey+%2F+Gaziantep" target="_blank" rel="noopener noreferrer">
            Tekstil Kent Mahallesi 1. Sanayi Caddesi No: 124 Şahinbey / Gaziantep
          </a>
          <a className="footer-map-btn" href="https://www.google.com/maps/search/?api=1&query=Tekstil+Kent+Mahallesi+1.+Sanayi+Caddesi+No%3A+124+%C5%9Eahinbey+%2F+Gaziantep" target="_blank" rel="noopener noreferrer" aria-label={t.mapLabel}>
            <span className="footer-map-btn-dot" aria-hidden="true"></span>
            <span>{t.openMap}</span>
          </a>
        </div>

        <div className="footer-box">
          <p className="footer-head"><span className="footer-head-icon"><IconPhone /></span>{t.phone}</p>
          <div className="footer-value-stack">
            <a className="footer-value" href="tel:+905326861143">+90 532 686 11 43</a>
            <a className="footer-value" href="tel:+905375978751">+90 537 597 87 51</a>
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head"><span className="footer-head-icon"><IconMail /></span>{t.email}</p>
          <div className="footer-value-stack">
            <a className="footer-value footer-value-nowrap" href="mailto:nezihmakina2727@gmail.com">nezihmakina2727@gmail.com</a>
            <a className="footer-value footer-value-nowrap" href="mailto:nezihtriko27@gmail.com">nezihtriko27@gmail.com</a>
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head">{t.social}</p>
          <div className="footer-socials">
            <a className="footer-social" href="https://www.instagram.com/nezihmakina2727/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <defs><linearGradient id="igGradFooter" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#F58529"/><stop offset="30%" stopColor="#DD2A7B"/><stop offset="60%" stopColor="#8134AF"/><stop offset="100%" stopColor="#515BD4"/></linearGradient></defs>
                <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igGradFooter)"/>
                <rect x="7" y="7" width="10" height="10" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="1.8"/>
                <circle cx="12" cy="12" r="2.5" fill="none" stroke="#FFFFFF" strokeWidth="1.8"/>
                <circle cx="16.8" cy="7.2" r="1.1" fill="#FFFFFF"/>
              </svg>
              <span>nezihmakina2727</span>
            </a>
            <a className="footer-social" href="https://www.facebook.com/nezihmakina2727" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="#1877F2"/>
                <path d="M13.5 22v-7h2.2l.4-2.8h-2.6V10.4c0-.8.4-1.5 1.6-1.5h1.2V6.5c-.2 0-1-.1-2-.1-2 0-3.4 1.2-3.4 3.6v2.2H8.6V15h2.3v7" fill="#FFFFFF"/>
              </svg>
              <span>nezihmakina2727</span>
            </a>
            <a className="footer-social" href="https://wa.me/905326861143" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="#25D366"/>
                <path d="M17.2 14.6c-.2-.1-1.2-.6-1.4-.7-.2-.1-.3-.1-.5.1l-.6.7c-.1.1-.2.1-.4 0-.2-.1-.8-.3-1.5-1-.6-.5-1-1.2-1.1-1.4-.1-.2 0-.3.1-.4l.3-.4.2-.3c.1-.1.1-.2.1-.4l-.6-1.5c-.2-.4-.3-.4-.5-.4h-.4c-.1 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.3c.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.2-.5 1.4-1 .2-.5.2-.9.1-1 0-.1-.2-.1-.4-.2Z" fill="#FFFFFF"/>
              </svg>
              <span>+90 532 686 11 43</span>
            </a>
          </div>
        </div>

        <div className="footer-box">
          <p className="footer-head">{t.catalog}</p>
          <div className="footer-socials">
            <a className="footer-social" href="https://wa.me/c/905326861143" target="_blank" rel="noopener noreferrer" aria-label={t.whatsappCatalog}>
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
      </div>

      <div className="footer-bottom-wrap">
        <div className="container footer-bottom">
          <p>{t.rights}</p>
        </div>
      </div>

      <style>{`
        .site-footer { padding: 48px 0 0; border-top: 1px solid #003D75; background: #00294F; color: #FFFFFF; }
        .footer-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px; padding-bottom: 32px; border-bottom: 1px solid rgba(255,255,255,0.16); }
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
        @media (max-width: 1300px) { .footer-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (max-width: 700px) { .footer-grid { grid-template-columns: 1fr 1fr; gap: 14px; } }
        @media (max-width: 520px) { .footer-grid { grid-template-columns: 1fr; } .site-footer { padding-top: 36px; } }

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
