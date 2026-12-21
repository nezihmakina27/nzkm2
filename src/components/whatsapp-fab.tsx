"use client";

import { MessageCircle } from "lucide-react";
import { useStoreSettings } from "@/lib/use-store-settings";
import { SITE, whatsappLink } from "@/lib/utils";

export function WhatsAppFab() {
  const { settings } = useStoreSettings();
  const phone = (settings?.storePhone || SITE.phone || "").replace(/[^0-9]/g, "");
  const href = whatsappLink(phone || "905550000000", "Merhaba, ürünleriniz hakkında bilgi almak istiyorum.");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-fab"
      aria-label="WhatsApp ile yazın"
      title="WhatsApp ile yazın"
    >
      <MessageCircle size={24} aria-hidden="true" />
      <span className="wa-fab-text">WhatsApp</span>
      <style jsx>{`
        .wa-fab {
          position: fixed;
          right: 18px;
          bottom: 18px;
          z-index: 60;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-height: 52px;
          padding: 0 18px;
          border-radius: 999px;
          background: #25D366;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          box-shadow: 0 8px 24px rgba(37, 211, 102, 0.28);
          text-decoration: none;
          transition: transform 160ms ease, box-shadow 160ms ease;
        }
        .wa-fab:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(37, 211, 102, 0.34); }
        .wa-fab:focus-visible { outline: 2px solid #128C7E; outline-offset: 3px; }
        @media (max-width: 640px) {
          .wa-fab { right: 14px; bottom: 14px; padding: 0 14px; min-height: 48px; }
          .wa-fab-text { display: none; }
        }
      `}</style>
    </a>
  );
}
