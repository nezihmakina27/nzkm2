"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ImageGuard() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/webnezihadmin");

  useEffect(() => {
    if (isAdmin) return;

    const isProtectedTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.tagName === "IMG" || target.tagName === "PICTURE" || target.tagName === "CANVAS") return true;
      return Boolean(target.closest(".product-media, .product-card-img, .pdp-gallery, .pdp-main, .pdp-thumb, .machine-promo-media, .home-banner-section, .hero-slider-section"));
    };

    const onContextMenu = (e: MouseEvent) => {
      if (isProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    const onDragStart = (e: DragEvent) => {
      if (isProtectedTarget(e.target)) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === "s" || key === "u")) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContextMenu, { capture: true });
    document.addEventListener("dragstart", onDragStart, { capture: true });
    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      document.removeEventListener("contextmenu", onContextMenu, { capture: true });
      document.removeEventListener("dragstart", onDragStart, { capture: true });
      document.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <style>{`
      img, picture {
        -webkit-user-drag: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
    `}</style>
  );
}
