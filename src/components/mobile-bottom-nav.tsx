"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home, Package, Search, ShoppingCart, MessageCircle } from "lucide-react";
import { useLang } from "@/components/lang-provider";
import { useStoreSettings } from "@/lib/use-store-settings";
import { getCartCount } from "@/lib/cart-store";
import { SITE, whatsappLink } from "@/lib/utils";

export function MobileBottomNav({ template }: { template: string }) {
  const { t } = useLang();
  const pathname = usePathname();
  const { settings } = useStoreSettings();
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(getCartCount());
    sync();
    window.addEventListener("cart:changed", sync);
    window.addEventListener("cart:added", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cart:changed", sync);
      window.removeEventListener("cart:added", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (template !== "teknik" || pathname?.startsWith("/webnezihadmin")) return null;

  const phone = (settings?.storePhone || SITE.phone || "").replace(/[^0-9]/g, "");
  const isActive = (href: string) => href === "/" ? pathname === "/" : !!pathname?.startsWith(href);
  const itemCls = (active: boolean) => `mobile-bottom-item${active ? " active" : ""}`;

  return (
    <nav className="mobile-bottom-nav" aria-label={t("mainMenu")}>
      <Link href="/" className={itemCls(isActive("/"))} aria-current={isActive("/") ? "page" : undefined}>
        <Home size={22} aria-hidden="true" /><span>{t("home")}</span>
      </Link>
      <Link href="/urunler" className={itemCls(isActive("/urunler"))} aria-current={isActive("/urunler") ? "page" : undefined}>
        <Package size={22} aria-hidden="true" /><span>{t("products")}</span>
      </Link>
      <Link href="/#hero-q" className="mobile-bottom-item">
        <Search size={22} aria-hidden="true" /><span>{t("heroSearchButton")}</span>
      </Link>
      <Link href="/sepet" className={itemCls(isActive("/sepet"))} aria-current={isActive("/sepet") ? "page" : undefined}>
        <ShoppingCart size={22} aria-hidden="true" />
        {count > 0 && <span className="mobile-bottom-badge" aria-hidden="true">{count}</span>}
        <span>{t("bottomQuote")}</span>
      </Link>
      <a href={whatsappLink(phone || "905550000000", t("waPrefillFab"))} target="_blank" rel="noopener noreferrer" className="mobile-bottom-item mobile-bottom-wa">
        <MessageCircle size={22} aria-hidden="true" /><span>WhatsApp</span>
      </a>
    </nav>
  );
}
