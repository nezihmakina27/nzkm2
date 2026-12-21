"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

function send(type: string, key?: string) {
  try {
    const body = JSON.stringify({ type, key });
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics", blob);
    } else {
      fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {}
}

function clean(s: string) {
  return s.replace(/s+/g, " ").trim().slice(0, 80);
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const k = "nm_visit_counted";
      if (!sessionStorage.getItem(k)) {
        sessionStorage.setItem(k, "1");
        send("visit", pathname || "/");
      }
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      // product click
      const productLink = t.closest("a[href*='/urun/']") as HTMLAnchorElement | null;
      if (productLink) {
        const href = productLink.getAttribute("href") || "";
        const card = productLink.closest("[data-product-name], .product-card, article, li") as HTMLElement | null;
        const named = card?.getAttribute("data-product-name") || card?.querySelector("[data-product-name]")?.getAttribute("data-product-name") || card?.querySelector(".p-name, .product-name, h2, h3")?.textContent || "";
        const name = clean(named || productLink.getAttribute("aria-label") || productLink.textContent || "") || href;
        if (name) send("product", name);
      }
      // button click
      const btn = t.closest("button, a.btn, [role='button']") as HTMLElement | null;
      if (btn) {
        const label = clean(btn.getAttribute("aria-label") || btn.textContent || "");
        if (label) send("button", label);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
