"use client";

import { useEffect } from "react";

type Edit = { text?: string; color?: string; fontSize?: number | string; fontFamily?: string; dx?: number; dy?: number; bg?: string; padding?: number | string; margin?: number | string; anim?: string; iconSvg?: string; href?: string; src?: string };

function sanitizeSvg(markup: string): string {
  try {
    const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
    const root = doc.querySelector("svg");
    if (!root) return "";
    const bad = ["script", "style", "iframe", "object", "embed", "form", "a", "foreignobject"];
    root.querySelectorAll("*").forEach((node) => { if (bad.includes(node.tagName.toLowerCase())) node.remove(); });
    const clean = (node: Element) => {
      [...node.attributes].forEach((attr) => {
        const n = attr.name.toLowerCase();
        const v = attr.value.trim();
        if (n.startsWith("on")) node.removeAttribute(attr.name);
        else if ((n === "href" || n === "xlink:href") && !/^(https?:|tel:|mailto:|\/|#)/i.test(v)) node.removeAttribute(attr.name);
        else if (n === "style" && /expression|javascript:/i.test(v)) node.removeAttribute(attr.name);
      });
      [...node.children].forEach((c) => clean(c));
    };
    clean(root);
    return new XMLSerializer().serializeToString(root);
  } catch { return ""; }
}

export function PreviewEditsApplier({ data }: { data: string }) {
  useEffect(() => {
    let edits: Record<string, Edit> = {};
    try { edits = JSON.parse(data || "{}") || {}; } catch {}
    Object.entries(edits).forEach(([path, edit]) => {
      try {
        const el = document.querySelector(path);
        if (!el) return;
        if (edit.iconSvg && (el.querySelector("svg") || el.tagName === "BUTTON" || el.tagName === "A" || el.tagName === "SPAN")) { const safe = sanitizeSvg(edit.iconSvg); if (safe) el.innerHTML = safe; }
        const hasBlockChildren = [...el.children].some((c) => c.tagName !== "BR");
        if (edit.text && !hasBlockChildren && !el.querySelector("svg,img")) el.textContent = edit.text;
        const h = el as HTMLElement;
        if (edit.color) h.style.color = edit.color;
        if (edit.fontSize) h.style.fontSize = typeof edit.fontSize === "number" ? `${edit.fontSize}px` : String(edit.fontSize);
        if (edit.fontFamily !== undefined) h.style.fontFamily = edit.fontFamily;
        if (edit.bg !== undefined) h.style.backgroundColor = edit.bg;
        if (edit.padding !== undefined) h.style.padding = typeof edit.padding === "number" ? `${edit.padding}px` : String(edit.padding);
        if (edit.margin !== undefined) h.style.margin = typeof edit.margin === "number" ? `${edit.margin}px` : String(edit.margin);
        if (edit.anim) { const animMap: Record<string, string> = { fade: "tplFade", up: "tplUp", down: "tplDown", left: "tplLeft", right: "tplRight", zoom: "tplZoom" }; const kf = animMap[edit.anim]; if (kf) { el.setAttribute("data-tpl-anim", "1"); h.style.animation = `${kf} .7s ease backwards`; } }
        if (edit.dx !== undefined || edit.dy !== undefined) { const cur = getComputedStyle(el).transform; if (cur === "none" || cur === "matrix(1, 0, 0, 1, 0, 0)") h.style.transform = `translate(${edit.dx || 0}px, ${edit.dy || 0}px)`; }
        if (edit.href !== undefined && el.tagName === "A" && /^(https?:|tel:|mailto:|\/|#)/i.test(edit.href.trim())) el.setAttribute("href", edit.href);
        if (edit.src !== undefined && el.tagName === "IMG") el.setAttribute("src", edit.src);
      } catch {}
    });
  }, [data]);
  return null;
}
