"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, Heart, Star, Zap, Award, Truck, Shield, Clock, Phone, Mail, MapPin, Check, ArrowRight, Search, ShoppingCart, Home, User, Settings, Package, Wrench, Cog, Bell, MessageCircle, Download, Upload, Trash2, Pencil, Plus, Minus, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Menu, X, Eye, Lock, Globe, CreditCard, Headphones, ThumbsUp, BadgeCheck, Sparkles, Flame, Leaf, Sun, Moon, Tag } from "lucide-react";
import {
  FONTS, PAGES, PAGE_KEYS, THEMES, parseJson, DEFAULT_HERO_SLIDES, DEFAULT_WORK_BRANDS, DEFAULT_CARGO_BRANDS, DEFAULT_BRANDS_YEDEK_IMAGES,
  type PageKey, type UiColors, type HeroSlideDef, type WorkBrandDef,
} from "@/lib/theme";

const TABS = [
  { key: "magaza", label: "Mağaza Bilgileri" },
  { key: "yazdirma", label: "Yazdırma / PDF" },
  { key: "anaekran", label: "Ana Ekran" },
  { key: "vitrin", label: "Vitrin" },
  { key: "markalar", label: "Markalar" },
  { key: "slaytlar", label: "Slaytlar" },
  { key: "kayanserit", label: "Kayan Şerit" },
  { key: "haremaltin", label: "Harem Altın" },
  { key: "sepet", label: "Sepet" },
  { key: "maintenance", label: "Bakım Modu" },
  { key: "yurtdisipara", label: "Yurt Dışı Para" },
  { key: "kargo", label: "Kargo" },
  { key: "altmenu", label: "Alt Menü" },
  { key: "analiz", label: "Analiz" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

function parseMaintenanceTarget(raw?: string): number | null {
  const s = String(raw || "").trim();
  if (!s) return null;
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m) {
    const [, y, mo, d, h = "00", mi = "00", sec = "00"] = m;
    const t = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(sec)).getTime();
    return Number.isFinite(t) ? t : null;
  }
  const p = Date.parse(s);
  return Number.isFinite(p) ? p : null;
}

function MaintenanceCountdownPreview({ until }: { until?: string }) {
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [until]);

  const target = parseMaintenanceTarget(until);
  if (target === null) {
    return <p style={{ margin: "6px 0 0", fontSize: 12, color: "#64748b" }}>Hedef tarih seçilmedi (ekranda 00:00:00:00 görünür).</p>;
  }
  const diff = target - now;
  if (diff <= 0) {
    return <p style={{ margin: "6px 0 0", fontSize: 12, color: "#b45309", fontWeight: 600 }}>Seçilen tarih şu anki zamandan eski (ekranda 00:00:00:00 görünür).</p>;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return (
    <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "#0369a1", fontWeight: 700 }}>
      Şu ana göre kalan süre: {d} gün {h} saat {m} dakika {s} saniye
    </p>
  );
}

const HOME_SECTION_DEFAULTS = [
  { id: "hero", label: "Ana giriş (Hero)", visible: true },
  { id: "brands", label: "Çalıştığımız markalar", visible: true },
  { id: "process", label: "Sipariş akışı", visible: true },
];

const STOCK_ICONS: { label: string; Icon: any }[] = [
  { label: "Kalp", Icon: Heart }, { label: "Yıldız", Icon: Star }, { label: "Şimşek", Icon: Zap }, { label: "Ödül", Icon: Award },
  { label: "Kamyon", Icon: Truck }, { label: "Kalkan", Icon: Shield }, { label: "Saat", Icon: Clock }, { label: "Telefon", Icon: Phone },
  { label: "E-posta", Icon: Mail }, { label: "Konum", Icon: MapPin }, { label: "Onay", Icon: Check }, { label: "Ok", Icon: ArrowRight },
  { label: "Ara", Icon: Search }, { label: "Sepet", Icon: ShoppingCart }, { label: "Ev", Icon: Home }, { label: "Kullanıcı", Icon: User },
  { label: "Ayar", Icon: Settings }, { label: "Paket", Icon: Package }, { label: "Anahtar", Icon: Wrench }, { label: "Dişli", Icon: Cog },
  { label: "Zil", Icon: Bell }, { label: "Mesaj", Icon: MessageCircle }, { label: "İndir", Icon: Download }, { label: "Yükle", Icon: Upload },
  { label: "Sil", Icon: Trash2 }, { label: "Düzenle", Icon: Pencil }, { label: "Artı", Icon: Plus }, { label: "Eksi", Icon: Minus },
  { label: "Aşağı", Icon: ChevronDown }, { label: "Yukarı", Icon: ChevronUp }, { label: "Sol", Icon: ChevronLeft }, { label: "Sağ", Icon: ChevronRight },
  { label: "Menü", Icon: Menu }, { label: "Kapat", Icon: X }, { label: "Göz", Icon: Eye }, { label: "Kilit", Icon: Lock },
  { label: "Dünya", Icon: Globe }, { label: "Kart", Icon: CreditCard }, { label: "Kulaklık", Icon: Headphones }, { label: "Beğen", Icon: ThumbsUp },
  { label: "Rozet", Icon: BadgeCheck }, { label: "Parıltı", Icon: Sparkles }, { label: "Alev", Icon: Flame }, { label: "Yaprak", Icon: Leaf },
  { label: "Güneş", Icon: Sun }, { label: "Ay", Icon: Moon }, { label: "Etiket", Icon: Tag },
];

const PALETTES: { name: string; colors: Record<string, string> }[] = [
  { name: "Kurumsal Lacivert", colors: { bg: "#FFFFFF", surface: "#FFFFFF", ink: "#0F1B2D", accent: "#0B4FD8", price: "#0F1B2D" } },
  { name: "Sıcak Toprak", colors: { bg: "#FBF6EE", surface: "#FFFFFF", ink: "#2B2118", accent: "#B4552D", price: "#8A4630" } },
  { name: "Orman Yeşili", colors: { bg: "#F4F7F2", surface: "#FFFFFF", ink: "#14301F", accent: "#1E7A4C", price: "#14301F" } },
  { name: "Gece", colors: { bg: "#0F1420", surface: "#171E2E", ink: "#EEF2F8", accent: "#7DD3FC", price: "#F2C230" } },
  { name: "Modern Mor", colors: { bg: "#F7F5FF", surface: "#FFFFFF", ink: "#1B1230", accent: "#5B3DF0", price: "#1B1230" } },
];

export function AdminSettings({ initial }: { initial: Record<string, string> }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [tickerProducts, setTickerProducts] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [autoMsg, setAutoMsg] = useState("");
  const [analytics, setAnalytics] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [pwNew, setPwNew] = useState("");
  const [pwNew2, setPwNew2] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openSlide, setOpenSlide] = useState<number | null>(0);
  const [openBrand, setOpenBrand] = useState<number | null>(null);
  const [openCargo, setOpenCargo] = useState<number | null>(null);
  const [bulkStripOpen, setBulkStripOpen] = useState(false);
  const [headerLogoOpen, setHeaderLogoOpen] = useState(false);
  const [tab, setTab] = useState<TabKey>("vitrin");
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    const allowed = ["anaekran","vitrin","markalar","sablon","kayanserit","haremaltin","sepet","maintenance","yurtdisipara","kargo","yasal","sosyal","diger","analiz","slaytlar","magaza","yazdirma","altmenu"];
    if (t && allowed.includes(t)) setTab(t as TabKey);
  }, []);
  useEffect(() => { if (tab !== "kayanserit") return; fetch('/api/products').then(r=>r.json()).then(d=>{ const list = Array.isArray(d)?d:(d?.products||[]); setTickerProducts(list.filter((x:any)=>x?.name)); }).catch(()=>{}); }, [tab]);
  useEffect(() => { if (tab !== "analiz") return; setAnalyticsLoading(true); fetch('/api/analytics').then(r=>r.json()).then(d=>setAnalytics(d)).catch(()=>setAnalytics(null)).finally(()=>setAnalyticsLoading(false)); }, [tab]);
  const [uploading, setUploading] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [bulkMsg, setBulkMsg] = useState("");
  const [previewTpl, setPreviewTpl] = useState("");
  const [previewHref, setPreviewHref] = useState("");
  const [previewNonce, setPreviewNonce] = useState(0);
  const [previewEditMode, setPreviewEditMode] = useState(true);
  const [tplFull, setTplFull] = useState(false);
  const [quickText, setQuickText] = useState("");
  const [selectedInfo, setSelectedInfo] = useState<any>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const selectedElRef = useRef<any>(null);
  const hoverElRef = useRef<any>(null);
  const editModeRef = useRef(true);
  const saveTimerRef = useRef<any>(null);
  const undoStackRef = useRef<string[]>([]);
  const [diskInfo, setDiskInfo] = useState<any>(null);
  useEffect(() => { fetch("/api/webnezihadmin/disk").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setDiskInfo(d); }).catch(() => {}); }, []);
  const [editTpl, setEditTpl] = useState("");
  const [editDraft, setEditDraft] = useState({ name: "", desc: "", c1: "#000000", c2: "#ffffff", c3: "#ffffff", image: "" });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const flag = (k: string) => form[k] !== "0";
  const toggle = (k: string) => set(k, flag(k) ? "0" : "1");

  const autoSave = (patch: Record<string, string>) => {
    const gw = globalThis as typeof globalThis & {
      __nmSettingsPending?: Record<string, string>;
      __nmSettingsTimer?: ReturnType<typeof setTimeout>;
    };
    setForm((prev) => {
      const next = { ...prev, ...patch };
      gw.__nmSettingsPending = { ...(gw.__nmSettingsPending || {}), ...patch };
      setAutoMsg("Kaydediliyor...");
      if (gw.__nmSettingsTimer) clearTimeout(gw.__nmSettingsTimer);
      gw.__nmSettingsTimer = setTimeout(async () => {
        const payload = { ...(gw.__nmSettingsPending || {}) };
        gw.__nmSettingsPending = {};
        try {
          const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          if (res.ok) { setAutoMsg("Kaydedildi."); setTimeout(() => setAutoMsg(""), 1200); }
          else setAutoMsg("Kaydedilemedi");
        } catch { setAutoMsg("Kaydedilemedi"); }
      }, 500);
      return next;
    });
  };

  const parsedSections = parseJson<Array<{ id: string; label: string; visible: boolean }>>(form.homeSections, []).filter((s) => HOME_SECTION_DEFAULTS.some((d) => d.id === s.id));
  const homeSectionsList = [...parsedSections];
  for (const d of HOME_SECTION_DEFAULTS) if (!homeSectionsList.some((s) => s.id === d.id)) homeSectionsList.splice(Math.min(HOME_SECTION_DEFAULTS.indexOf(d), homeSectionsList.length), 0, { ...d });
  const heroSlidesList: HeroSlideDef[] = (() => {
    try {
      const v = JSON.parse(form.heroSlides || "null");
      if (Array.isArray(v) && v.length) return v.map((s: any) => ({ eyebrow: String(s.eyebrow || ""), title: String(s.title || ""), text: String(s.text || ""), href: String(s.href || "/urunler"), button: String(s.button || ""), image: String(s.image || ""), imageAlt: String(s.imageAlt || ""), buttonColor: String(s.buttonColor || ""), buttonBg: String(s.buttonBg || ""), buttonSize: String(s.buttonSize || "") }));
    } catch {}
    return DEFAULT_HERO_SLIDES.map((s) => ({ ...s }));
  })();
  const workBrandsList: WorkBrandDef[] = (() => {
    try {
      const v = JSON.parse(form.workBrands || "null");
      if (Array.isArray(v)) return DEFAULT_WORK_BRANDS.map((d, i) => ({ name: String(v[i]?.name || v[i]?.main || d.name || "").trim(), main: String(v[i]?.main || "").trim() || d.name, sub: v[i] && "sub" in v[i] ? String(v[i].sub || "") : d.sub, image: String(v[i]?.image || ""), bg: String(v[i]?.bg || ""), imgColor: String((v[i] as any)?.imgColor || ""), imgWidth: String((v[i] as any)?.imgWidth || ""), imgHeight: String((v[i] as any)?.imgHeight || ""), imgScale: String((v[i] as any)?.imgScale || ""), imgShiftX: String((v[i] as any)?.imgShiftX || ""), imgShiftY: String((v[i] as any)?.imgShiftY || "") }));
    } catch {}
    return DEFAULT_WORK_BRANDS.map((d) => ({ ...d, bg: (d as any).bg || "", imgColor: String((d as any).imgColor || ""), imgWidth: String((d as any).imgWidth || ""), imgHeight: String((d as any).imgHeight || ""), imgScale: String((d as any).imgScale || ""), imgShiftX: String((d as any).imgShiftX || ""), imgShiftY: String((d as any).imgShiftY || "") }));
  })();
  const saveHeroSlides = (next: HeroSlideDef[]) => { set("heroSlides", JSON.stringify(next)); autoSave({ heroSlides: JSON.stringify(next) }); };
  const refreshBrandsPreview = () => {
    window.setTimeout(() => {
      const f = document.getElementById('brands-live-preview') as HTMLIFrameElement | null;
      if (f) f.src = '/preview/brands-yedek?t=' + Date.now();
    }, 250);
  };
  const saveWorkBrands = (next: WorkBrandDef[]) => { set("workBrands", JSON.stringify(next)); autoSave({ workBrands: JSON.stringify(next) }); refreshBrandsPreview(); };
  const brandsYedekImagesList: string[] = (() => {
    try {
      const v = JSON.parse(form.brandsYedekImages || "null");
      if (Array.isArray(v)) return Array.from({ length: 18 }, (_, i) => String(v[i] || DEFAULT_BRANDS_YEDEK_IMAGES[i] || ""));
    } catch { /* defaults */ }
    return [...DEFAULT_BRANDS_YEDEK_IMAGES];
  })();
  const saveBrandsYedekImages = (next: string[]) => {
    const arr = next.slice(0, 18);
    set("brandsYedekImages", JSON.stringify(arr));
    autoSave({ brandsYedekImages: JSON.stringify(arr) });
    refreshBrandsPreview();
  };
  const cargoBrandsList: WorkBrandDef[] = (() => {
    try {
      const v = JSON.parse(form.cargoBrands || "null");
      if (Array.isArray(v)) return DEFAULT_CARGO_BRANDS.map((d, i) => ({ name: String(v[i]?.name ?? d.name ?? ""), sub: String(v[i]?.sub ?? d.sub ?? ""), icon: String(v[i]?.icon ?? d.icon ?? "truck"), image: String(v[i]?.image || ""), href: String(v[i]?.href ?? v[i]?.url ?? d.href ?? ""), url: String(v[i]?.url ?? v[i]?.href ?? ""), bg: String(v[i]?.bg || ""), imgWidth: String((v[i] as any)?.imgWidth || ""), imgHeight: String((v[i] as any)?.imgHeight || ""), imgScale: String((v[i] as any)?.imgScale || ""), imgShiftX: String((v[i] as any)?.imgShiftX || ""), imgShiftY: String((v[i] as any)?.imgShiftY || "") }));
    } catch {}
    return DEFAULT_CARGO_BRANDS.map((d) => ({ ...d, bg: (d as any).bg || "", imgWidth: String((d as any).imgWidth || ""), imgHeight: String((d as any).imgHeight || ""), imgScale: String((d as any).imgScale || ""), imgShiftX: String((d as any).imgShiftX || ""), imgShiftY: String((d as any).imgShiftY || ""), url: String((d as any).url || (d as any).href || "") }));
  })();
  const saveCargoBrands = (next: WorkBrandDef[]) => { set("cargoBrands", JSON.stringify(next)); autoSave({ cargoBrands: JSON.stringify(next) }); };
  const withCargo = (idx: number, patch: Partial<WorkBrandDef>) => cargoBrandsList.map((b, i) => (i === idx ? { ...b, ...patch } : b));
  const withSlide = (idx: number, patch: Partial<HeroSlideDef>) => heroSlidesList.map((s, i) => (i === idx ? { ...s, ...patch } : s));
  const toggleSlide = (idx: number) => { const opening = openSlide !== idx; setOpenSlide(opening ? idx : null); if (opening) setTimeout(() => { document.getElementById(`hero-slide-editor-${idx}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); };
  const uploadManySlides = async (files: File[]) => { const imgs = files.filter((f) => f.type.startsWith("image/")); if (!imgs.length) return; setUploading(true); const added: HeroSlideDef[] = []; try { for (let i = 0; i < imgs.length; i++) { setBulkMsg(`Yükleniyor ${i + 1}/${imgs.length}...`); const fd = new FormData(); fd.append("file", imgs[i]); const res = await fetch("/api/upload", { method: "POST", body: fd }); const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || "Yükleme başarısız."); const title = imgs[i].name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Yeni slayt"; added.push({ eyebrow: "", title, text: "", href: "/urunler", button: "İncele →", image: data.imageUrl, imageAlt: "" }); } saveHeroSlides([...heroSlidesList, ...added]); setBulkMsg(`${added.length} slayt eklendi.`); } catch (e: any) { setBulkMsg(e.message || "Yükleme başarısız."); } finally { setUploading(false); setTimeout(() => setBulkMsg(""), 5000); } };
  const withBrand = (idx: number, patch: Partial<WorkBrandDef>) => workBrandsList.map((b, i) => (i === idx ? { ...b, ...patch } : b));



  const uploadImage = async (file: File, apply: (url: string) => void) => {
    setUploading(true);
    setAutoMsg("Resim yükleniyor...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Yükleme başarısız.");
      apply(data.imageUrl);
      setAutoMsg("Resim yüklendi.");
    } catch (e: any) { setAutoMsg(e.message || "Yükleme başarısız."); }
    finally { setUploading(false); }
  };

  const normalizePreview = (v: any) => { if (typeof v === "string") return { image: v, name: "", desc: "", colors: [] as string[] }; if (v && typeof v === "object") return { image: v.image || "", name: v.name || "", desc: v.desc || "", colors: Array.isArray(v.colors) ? v.colors : [] }; return { image: "", name: "", desc: "", colors: [] as string[] }; };
  const savePreviewObj = (k: string, obj: any) => { let all: any = {}; try { all = JSON.parse(form.templatePreviews || "{}") || {}; } catch {} all[k] = obj; const val = JSON.stringify(all); set("templatePreviews", val); autoSave({ templatePreviews: val }); };
  // Sıralama kaldırıldı: kutular sabit sırada durur.
  const openEdit = (o: any) => { if (o?.k === "yeni") { autoSave({ siteTemplate: "yeni" }); return; } let all: any = {}; try { all = JSON.parse(form.templatePreviews || "{}") || {}; } catch {} const pv = normalizePreview(all[o.k]); setEditDraft({ name: pv.name || o.n, desc: pv.desc || o.d, c1: pv.colors[0] || o.c1, c2: pv.colors[1] || o.c2, c3: pv.colors[2] || o.c3, image: pv.image || "" }); document.cookie = `tpl-preview=${o.k}; path=/; max-age=3600`; setPreviewNonce(Date.now()); setPreviewTpl(o.k); setPreviewHref(o.templateHref || ""); setEditTpl(o.k); setPreviewEditMode(true); editModeRef.current = true; };
  const saveEdit = () => { if (!previewTpl) return; savePreviewObj(previewTpl, { name: editDraft.name, desc: editDraft.desc, colors: [editDraft.c1, editDraft.c2, editDraft.c3], image: editDraft.image }); };
  const openPreview = (o: any) => openEdit(o);
  const closePreview = () => { document.cookie = "tpl-preview=; path=/; max-age=0"; setPreviewTpl(""); setPreviewHref(""); setEditTpl(""); setTplFull(false); if (selectedElRef.current) selectedElRef.current.style.outline = ""; selectedElRef.current = null; hoverElRef.current = null; setSelectedInfo(null); };
  const publishPreview = () => { if (!previewTpl) return; const k = previewTpl; savePreviewObj(k, { name: editDraft.name, desc: editDraft.desc, colors: [editDraft.c1, editDraft.c2, editDraft.c3], image: editDraft.image }); document.cookie = "tpl-preview=; path=/; max-age=0"; setPreviewTpl(""); setPreviewHref(""); setEditTpl(""); setSelectedInfo(null); setTplFull(false); autoSave({ siteTemplate: k }); };
  const rgbToHex = (c: string) => { const m = c.match(/\d+(\.\d+)?/g); if (!m || m.length < 3) return "#000000"; return "#" + m.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, "0")).join(""); };
  const cssPathFor = (el: any) => { const parts: string[] = []; let cur: any = el; while (cur && cur.nodeType === 1 && cur.tagName !== "BODY") { const tag = String(cur.tagName).toLowerCase(); const parent = cur.parentElement; let idx = 1; if (parent) { const sibs = [...parent.children].filter((s: any) => s.tagName === cur.tagName); idx = sibs.indexOf(cur) + 1; } parts.unshift(`${tag}:nth-of-type(${idx})`); cur = parent; } return parts.join(" > "); };
  const clearElOutline = (el: any) => { if (el) { el.style.outline = ""; el.style.outlineOffset = ""; } };
  const selectElement = (el: any) => { if (selectedElRef.current && selectedElRef.current !== el) clearElOutline(selectedElRef.current); selectedElRef.current = el; el.style.outline = "2px dashed #0E7C86"; el.style.outlineOffset = "2px"; const cs = el.ownerDocument?.defaultView?.getComputedStyle(el); const text = (el.textContent || "").replace(/\s+/g, " ").trim(); const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/)[0] : ""; setSelectedInfo({ path: cssPathFor(el), label: `${String(el.tagName).toLowerCase()}${cls ? "." + cls : ""}`, tag: el.tagName, text: text.slice(0, 200), hasText: !!text && ![...el.children].some((c: any) => c.tagName !== "BR") && !el.querySelector("svg,img"), color: cs ? rgbToHex(cs.color) : "#000000", fontSize: cs ? parseInt(cs.fontSize) || 16 : 16, fontFamily: cs ? cs.fontFamily : "", fontKey: "", anim: "", hasIcon: !!el.querySelector("svg") || el.tagName === "BUTTON" || el.tagName === "A", bg: cs && cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? rgbToHex(cs.backgroundColor) : "", padding: cs ? parseInt(cs.paddingTop) || 0 : 0, margin: cs ? parseInt(cs.marginTop) || 0 : 0, inBar: !!(el.closest && el.closest(".header-product-bar")), barBg: (() => { const b: any = el.closest ? el.closest(".header-product-bar") : null; return b ? rgbToHex(getComputedStyle(b).backgroundColor) : ""; })(), barPath: (() => { const b: any = el.closest ? el.closest(".header-product-bar") : null; return b ? cssPathFor(b) : ""; })(), dx: (() => { const m = (cs?.transform || "").match(/matrix\(([^)]+)\)/); return m ? parseFloat((m[1].split(",")[4] || "0").trim()) || 0 : 0; })(), dy: (() => { const m = (cs?.transform || "").match(/matrix\(([^)]+)\)/); return m ? parseFloat((m[1].split(",")[5] || "0").trim()) || 0 : 0; })(), href: el.tagName === "A" ? el.getAttribute("href") || "" : "", src: el.tagName === "IMG" ? el.getAttribute("src") || "" : "" }); };
  const attachPreviewEditor = (frame: HTMLIFrameElement) => { const doc: any = frame.contentDocument; if (!doc || (frame as any).dataset.editAttached) return; (frame as any).dataset.editAttached = "1"; try { const st = doc.createElement("style"); st.id = "tpl-edit-pause-style"; st.textContent = ".header-product-track{animation-play-state:paused !important}"; doc.head.appendChild(st); } catch {} doc.addEventListener("mouseover", (ev: any) => { if (!editModeRef.current) return; const t: any = ev.target; if (!t || t === doc.body || t === doc.documentElement) return; if (hoverElRef.current && hoverElRef.current !== t && hoverElRef.current !== selectedElRef.current) clearElOutline(hoverElRef.current); hoverElRef.current = t; if (t !== selectedElRef.current) { t.style.outline = "2px solid rgba(14,124,134,0.65)"; t.style.outlineOffset = "2px"; } }); doc.addEventListener("mouseout", () => { const h = hoverElRef.current; if (h && h !== selectedElRef.current) clearElOutline(h); hoverElRef.current = null; }); doc.addEventListener("click", (ev: any) => { if (!editModeRef.current) return; let t: any = ((ev.target as any).namespaceURI && String((ev.target as any).namespaceURI).includes("svg")) ? (ev.target as HTMLElement).closest("a,button") : null; t = t || ev.target; ev.preventDefault(); ev.stopPropagation(); selectElement(t); }, true); };
  const toggleEditMode = () => { const next = !editModeRef.current; editModeRef.current = next; setPreviewEditMode(next); if (!next) { try { frameRef.current?.contentDocument?.getElementById("tpl-edit-pause-style")?.remove(); } catch {}  if (hoverElRef.current) clearElOutline(hoverElRef.current); hoverElRef.current = null; if (selectedElRef.current) clearElOutline(selectedElRef.current); selectedElRef.current = null; setSelectedInfo(null); } };
  const updateSelected = (patch: any) => { const el = selectedElRef.current; if (!el || !selectedInfo) return; const next = { ...selectedInfo, ...patch }; setSelectedInfo(next); if (patch.text !== undefined && ![...el.children].some((c: any) => c.tagName !== "BR") && !el.querySelector("svg,img")) el.textContent = patch.text; if (patch.color) el.style.color = patch.color; if (patch.fontSize) el.style.fontSize = `${patch.fontSize}px`; if (patch.fontFamily !== undefined) el.style.fontFamily = patch.fontFamily; if (patch.iconSvg !== undefined) el.innerHTML = patch.iconSvg; if (patch.anim !== undefined) { const animMap: Record<string, string> = { fade: "tplFade", up: "tplUp", down: "tplDown", left: "tplLeft", right: "tplRight", zoom: "tplZoom" }; if (patch.anim && animMap[patch.anim]) { el.setAttribute("data-tpl-anim", "1"); el.style.animation = `${animMap[patch.anim]} .7s ease backwards`; } else { el.style.animation = ""; el.removeAttribute("data-tpl-anim"); } } if (patch.bg !== undefined) el.style.backgroundColor = patch.bg; if (patch.padding !== undefined) el.style.padding = `${patch.padding}px`; if (patch.margin !== undefined) el.style.margin = `${patch.margin}px`; if (patch.dx !== undefined || patch.dy !== undefined) { el.style.transform = `translate(${next.dx || 0}px, ${next.dy || 0}px)`; el.dataset.dx = String(next.dx || 0); el.dataset.dy = String(next.dy || 0); } if (patch.href !== undefined) el.setAttribute("href", patch.href); if (patch.src !== undefined && el.tagName === "IMG") el.setAttribute("src", patch.src); if (saveTimerRef.current) clearTimeout(saveTimerRef.current); saveTimerRef.current = setTimeout(() => { const prevStr = form.elementEdits || "{}"; if (undoStackRef.current[undoStackRef.current.length - 1] !== prevStr) undoStackRef.current.push(prevStr); let all: any = {}; try { all = JSON.parse(prevStr) || {}; } catch {} all[next.path] = { text: next.text, color: next.color, fontSize: next.fontSize, fontFamily: next.fontFamily, fontKey: next.fontKey, dx: next.dx || 0, dy: next.dy || 0, bg: next.bg, padding: next.padding, margin: next.margin, anim: next.anim || "", iconSvg: next.iconSvg, href: next.href, src: next.src }; const v = JSON.stringify(all); set("elementEdits", v); autoSave({ elementEdits: v }); }, 600); };
  const nudgeSelected = (mx: number, my: number) => { const el = selectedElRef.current; if (!el || !selectedInfo) return; const cdx = Number(el.dataset.dx ?? selectedInfo.dx ?? 0) || 0; const cdy = Number(el.dataset.dy ?? selectedInfo.dy ?? 0) || 0; updateSelected({ dx: cdx + mx, dy: cdy + my }); };
  const applyBarBg = (color: string) => { const el = selectedElRef.current; const bar: any = el?.closest ? el.closest(".header-product-bar") : null; if (bar) bar.style.backgroundColor = color; if (selectedInfo) setSelectedInfo({ ...selectedInfo, barBg: color }); if (saveTimerRef.current) clearTimeout(saveTimerRef.current); saveTimerRef.current = setTimeout(() => { if (!selectedInfo?.barPath) return; const prevStr = form.elementEdits || "{}"; if (undoStackRef.current[undoStackRef.current.length - 1] !== prevStr) undoStackRef.current.push(prevStr); let all: any = {}; try { all = JSON.parse(prevStr) || {}; } catch {} all[selectedInfo.barPath] = { ...(all[selectedInfo.barPath] || {}), bg: color }; const v = JSON.stringify(all); set("elementEdits", v); autoSave({ elementEdits: v }); }, 600); };
  const applyStockIcon = (btn: HTMLElement) => { const el = selectedElRef.current; if (!el) return; const svg = btn.querySelector("svg"); if (!svg) return; const prev = el.querySelector("svg"); const clone = svg.cloneNode(true) as SVGElement; clone.setAttribute("width", prev?.getAttribute("width") || svg.getAttribute("width") || "20"); clone.setAttribute("height", prev?.getAttribute("height") || svg.getAttribute("height") || "20"); el.innerHTML = ""; el.appendChild(clone); updateSelected({ iconSvg: clone.outerHTML }); };
  const undoElementEdit = () => { const prev = undoStackRef.current.pop(); if (prev === undefined) return; set("elementEdits", prev); autoSave({ elementEdits: prev }); if (selectedElRef.current) selectedElRef.current.style.outline = ""; selectedElRef.current = null; setSelectedInfo(null); setPreviewNonce(Date.now()); };
  const resetElementEdits = () => { const cur = form.elementEdits || "{}"; if (cur !== "{}") undoStackRef.current.push(cur); set("elementEdits", "{}"); autoSave({ elementEdits: "{}" }); if (selectedElRef.current) selectedElRef.current.style.outline = ""; selectedElRef.current = null; setSelectedInfo(null); setPreviewNonce(Date.now()); };


  const resetAppearance = async () => {
    if (!confirm("Görünüm, tema ve metin ayarları varsayılana dönsün mü? Mağaza bilgileri, yazdırma ve vitrin ayarları korunur.")) return;
    const patch = { theme: "paper", fontFamily: "plex", uiHeadingFont: "", uiButtonStyle: "solid", uiRadius: "soft", uiColors: "{}", uiTexts: "{}", pageTheme: "{}", pageButtonStyle: "{}", accentColor: "" };
    setForm((prev) => ({ ...prev, ...patch }));
    setAutoMsg("Varsayılana dönülüyor...");
    try {
      const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, ...patch }) });
      if (res.ok) { setAutoMsg("Varsayılana döndürüldü."); router.refresh(); setTimeout(() => setAutoMsg(""), 1500); }
      else setAutoMsg("Sıfırlanamadı");
    } catch { setAutoMsg("Sıfırlanamadı"); }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg("");
    try {
      const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kaydedilemedi");
      setForm(data); setMsg("Ayarlar kaydedildi."); router.refresh();
    } catch (err: any) { setMsg(err.message || "Hata"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Sistem</p>
          <h1 className="ad-title">Ayarlar</h1>
          <p className="ad-lead">Mağaza, vitrin, yazdırma ve şablon ayarlarını buradan yönetin. Değişikliklerin çoğu otomatik kaydedilir.</p>
        </div>
        <span className="auto-msg" role="status">{autoMsg}</span>
      </div>

      <div className="settings-tabs" role="tablist" aria-label="Ayarlar bölümleri">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`settings-tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={save}>
        {tab === "magaza" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Mağaza bilgileri</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>İletişim, adres, döviz ve WhatsApp şablonu.</p></div></div>
            <div className="settings-body">
              <div className="field"><label className="field-label" htmlFor="s-name">Mağaza adı</label><input id="s-name" className="field-input" value={form.storeName || ""} onChange={(e) => set("storeName", e.target.value)} onBlur={(e) => autoSave({ storeName: e.target.value })} /></div>
              <div className="field"><label className="field-label" htmlFor="s-phone">Telefon / WhatsApp</label><input id="s-phone" className="field-input" value={form.storePhone || ""} onChange={(e) => set("storePhone", e.target.value)} onBlur={(e) => autoSave({ storePhone: e.target.value })} placeholder="905XXXXXXXXX" /><p className="field-hint">Ülke kodu ile yaz. Örn: 905321234567</p></div>
              <div className="field"><label className="field-label" htmlFor="s-email">E-posta</label><input id="s-email" className="field-input" type="email" value={form.storeEmail || ""} onChange={(e) => set("storeEmail", e.target.value)} onBlur={(e) => autoSave({ storeEmail: e.target.value })} /></div>
              <div className="field"><label className="field-label" htmlFor="s-address">Adres</label><textarea id="s-address" className="field-textarea" style={{ minHeight: 72 }} value={form.storeAddress || ""} onChange={(e) => set("storeAddress", e.target.value)} onBlur={(e) => autoSave({ storeAddress: e.target.value })} /></div>
              <div className="rate-row">
                <div className="field"><label className="field-label" htmlFor="s-usd">1 USD (TL)</label><input id="s-usd" className="field-input" type="number" step="0.01" value={form.usdRate || ""} onChange={(e) => { const v=e.target.value; set("usdRate", v); autoSave({ usdRate: v }); }} /></div>
                <div className="field"><label className="field-label" htmlFor="s-eur">1 EUR (TL)</label><input id="s-eur" className="field-input" type="number" step="0.01" value={form.eurRate || ""} onChange={(e) => { const v=e.target.value; set("eurRate", v); autoSave({ eurRate: v }); }} /></div>
              </div>
              <p className="field-hint" style={{ marginTop: -8 }}>Döviz kurları vitrin ve sipariş kayıtlarında kullanılır.</p>
              <div style={{ marginTop: 10 }}>
                <button type="button" className="btn btn-outline btn-sm" disabled={saving} onClick={async () => { try { const res = await fetch("/api/rates"); const data: any = await res.json(); if (!res.ok) throw new Error(data.error || "Kur çekilemedi"); const u = String(data.usdTry); const e = String(data.eurTry); set("usdRate", u); set("eurRate", e); autoSave({ usdRate: u, eurRate: e }); setMsg("Güncel kurlar çekildi."); } catch (er: any) { setMsg(er.message || "Kur çekilemedi"); } }}>Güncel kurları çek</button>
                <span className="field-hint" style={{ marginInlineStart: 10 }}>Dolar ve euro kurunu canlı API&rsquo;den günceller.</span>
              </div>
              <div className="field"><label className="field-label" htmlFor="s-wa">WhatsApp sipariş şablonu</label><textarea id="s-wa" className="field-textarea" style={{ minHeight: 180, fontFamily: "var(--font-mono), monospace", fontSize: 13 }} value={form.whatsappTemplate || ""} onChange={(e) => set("whatsappTemplate", e.target.value)} onBlur={(e) => autoSave({ whatsappTemplate: e.target.value })} placeholder={"Merhaba, {store} sipariş bilgisi\nSipariş No: {orderNo}\nAd Soyad: {name}\nTelefon: {phone}\n\nÜrünler:\n{items}\n\nAra Toplam: {subtotal}\nİndirim: {discount} {coupon}\nGenel Toplam: {total}\n\nMüşteri Notu: {note}\nTakip: {trackUrl}"} /><p className="field-hint">Sipariş notu net olmalı (örn. müşteri notu: ölçü, renk, adet veya bilgi talebi). Değişkenler: {"{store}"}, {"{orderNo}"}, {"{name}"}, {"{phone}"}, {"{items}"}, {"{subtotal}"}, {"{discount}"}, {"{coupon}"}, {"{total}"}, {"{note}"}, {"{trackUrl}"}</p></div>
              <div className="invoice-edit-row">
                <div className="field"><label className="field-label" htmlFor="s-tax-office">Vergi dairesi</label><input id="s-tax-office" className="field-input" value={form.taxOffice || ""} onChange={(e) => set("taxOffice", e.target.value)} onBlur={(e) => autoSave({ taxOffice: e.target.value })} /></div>
                <div className="field"><label className="field-label" htmlFor="s-tax-no">Vergi / TC no</label><input id="s-tax-no" className="field-input" value={form.taxNo || ""} onChange={(e) => set("taxNo", e.target.value)} onBlur={(e) => autoSave({ taxNo: e.target.value })} /></div>
              </div>
              <div className="field"><label className="field-label" htmlFor="s-invoice-note">Fatura notu</label><input id="s-invoice-note" className="field-input" value={form.invoiceNote || ""} onChange={(e) => set("invoiceNote", e.target.value)} onBlur={(e) => autoSave({ invoiceNote: e.target.value })} placeholder="Opsiyonel" /></div>
            </div>
            <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <p className="ui-block-title">Admin Şifre Değiştir</p>
              <p className="ui-block-desc">Güvenlik için mevcut şifrenizi girin ve yeni şifre belirleyin.</p>
              <div className="field" style={{ maxWidth: 420 }}>
                <label className="field-label" htmlFor="pw-new">Yeni şifre</label>
                <input id="pw-new" className="field-input" type="password" value={pwNew} onChange={(e)=>setPwNew(e.target.value)} autoComplete="new-password" />
              </div>
              <div className="field" style={{ maxWidth: 420 }}>
                <label className="field-label" htmlFor="pw-new2">Yeni şifre (tekrar)</label>
                <input id="pw-new2" className="field-input" type="password" value={pwNew2} onChange={(e)=>setPwNew2(e.target.value)} autoComplete="new-password" />
              </div>
              {pwMsg ? <p className={`form-msg ${pwMsg.includes("güncellendi") ? "ok" : "err"}`} style={{ margin: 0 }}>{pwMsg}</p> : null}
              <div>
                <button type="button" className="btn btn-primary btn-sm" disabled={pwSaving} onClick={async ()=>{
                  setPwMsg("");
                  if(!pwNew) { setPwMsg("Yeni şifre gerekli."); return; }
                  if(pwNew.length < 8) { setPwMsg("Yeni şifre en az 8 karakter olmalı."); return; }
                  if(pwNew !== pwNew2) { setPwMsg("Yeni şifreler aynı değil."); return; }
                  setPwSaving(true);
                  try {
                    const res = await fetch('/api/auth/change-password', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ newPassword: pwNew }) });
                    const data = await res.json().catch(()=>({}));
                    if(!res.ok) throw new Error(data.error || 'Şifre güncellenemedi.');
                    setPwNew(''); setPwNew2('');
                    setPwMsg('Şifre güncellendi.');
                  } catch(e:any) { setPwMsg(e.message || 'Hata'); }
                  finally { setPwSaving(false); }
                }}>{pwSaving ? 'Kaydediliyor...' : 'Şifreyi güncelle'}</button>
              </div>
            </div>
          </div>
        )}


        {tab === "yazdirma" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Yazdırma / PDF</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Sipariş fişi ve etiket için alanlar, boyut ve yazı stili. Sağda canlı önizleme.</p></div></div>
            <div className="print-layout">
              <div className="print-settings">
                <div className="print-settings-col">
                  <p className="print-settings-title">Sipariş fişi</p>
                  {([
                    ["showLogo","Logo / mağaza adı"],
                    ["showOrderNo","Sipariş no"],
                    ["showDate","Tarih"],
                    ["showCustomer","Müşteri adı"],
                    ["showPhone","Telefon"],
                    ["showAddress","Adres"],
                    ["showItems","Ürün satırları"],
                    ["showNote","Sipariş notu"],
                    ["showUsd","USD satırı"],
                    ["showEur","EUR satırı"],
                    ["showFooter","Alt yazı"],
                  ] as const).map(([k,label]) => {
                    const obj = parseJson<Record<string, any>>(form.printOrder, {});
                    const checked = obj[k] !== false;
                    return (
                      <label key={k} className="check print-check">
                        <input type="checkbox" checked={checked} onChange={() => autoSave({ printOrder: JSON.stringify({ ...obj, [k]: !checked }) })} />
                        <span>{label}</span>
                      </label>
                    );
                  })}
                  <div className="field" style={{ marginTop: 10 }}>
                    <label className="field-label" htmlFor="print-footer">Fiş alt yazısı</label>
                    <input id="print-footer" className="field-input" value={(parseJson<Record<string,any>>(form.printOrder,{}).footerText as string) || ""} onChange={(e)=>set("printOrder", JSON.stringify({ ...parseJson<Record<string,any>>(form.printOrder,{}), footerText: e.target.value }))} onBlur={(e)=>autoSave({ printOrder: JSON.stringify({ ...parseJson<Record<string,any>>(form.printOrder,{}), footerText: e.target.value }) })} />
                  </div>
                  <div className="field" style={{ marginTop: 10 }}>
                    <label className="field-label">Fiş boyutu</label>
                    <select className="field-select" value={(parseJson<Record<string,any>>(form.printOrder,{}).size as string) || "md"} onChange={(e)=>autoSave({ printOrder: JSON.stringify({ ...parseJson<Record<string,any>>(form.printOrder,{}), size: e.target.value }) })}>
                      <option value="sm">Küçük</option>
                      <option value="md">Orta</option>
                      <option value="lg">Büyük</option>
                    </select>
                  </div>
                  <div className="field" style={{ marginTop: 10 }}>
                    <label className="field-label">Yazı stili</label>
                    <select className="field-select" value={(parseJson<Record<string,any>>(form.printOrder,{}).font as string) || "plex"} onChange={(e)=>autoSave({ printOrder: JSON.stringify({ ...parseJson<Record<string,any>>(form.printOrder,{}), font: e.target.value }) })}>
                      <option value="plex">IBM Plex (varsayılan)</option>
                      <option value="system">Sistem</option>
                      <option value="serif">Serif</option>
                      <option value="mono">Mono</option>
                    </select>
                  </div>
                </div>
                <div className="print-settings-col">
                  <p className="print-settings-title">Ürün etiketi</p>
                  {([
                    ["showLogo","Logo / mağaza adı"],
                    ["showName","Ürün adı"],
                    ["showSku","Barkod / SKU"],
                    ["showBarcode","Barkod çizgisi"],
                    ["showBrand","Marka"],
                    ["showPrice","Fiyat"],
                  ] as const).map(([k,label]) => {
                    const obj = parseJson<Record<string, any>>(form.printLabel, {});
                    const checked = obj[k] !== false;
                    return (
                      <label key={k} className="check print-check">
                        <input type="checkbox" checked={checked} onChange={() => autoSave({ printLabel: JSON.stringify({ ...obj, [k]: !checked }) })} />
                        <span>{label}</span>
                      </label>
                    );
                  })}
                  <div className="field" style={{ marginTop: 10 }}>
                    <label className="field-label" htmlFor="print-label-size">Etiket boyutu</label>
                    <select id="print-label-size" className="field-select" value={(parseJson<Record<string,any>>(form.printLabel,{}).size as string) || "md"} onChange={(e)=>autoSave({ printLabel: JSON.stringify({ ...parseJson<Record<string,any>>(form.printLabel,{}), size: e.target.value }) })}>
                      <option value="sm">Küçük</option>
                      <option value="md">Orta</option>
                      <option value="lg">Büyük</option>
                    </select>
                  </div>
                  <div className="field" style={{ marginTop: 10 }}>
                    <label className="field-label">Etiket yazı stili</label>
                    <select className="field-select" value={(parseJson<Record<string,any>>(form.printLabel,{}).font as string) || "plex"} onChange={(e)=>autoSave({ printLabel: JSON.stringify({ ...parseJson<Record<string,any>>(form.printLabel,{}), font: e.target.value }) })}>
                      <option value="plex">IBM Plex (varsayılan)</option>
                      <option value="system">Sistem</option>
                      <option value="serif">Serif</option>
                      <option value="mono">Mono</option>
                    </select>
                  </div>
                  <div className="field" style={{ marginTop: 10 }}>
                    <label className="field-label">Şablon</label>
                    <select className="field-select" value={(parseJson<Record<string,any>>(form.printLabel,{}).template as string) || "classic"} onChange={(e)=>autoSave({ printLabel: JSON.stringify({ ...parseJson<Record<string,any>>(form.printLabel,{}), template: e.target.value }) })}>
                      <option value="classic">Klasik</option>
                      <option value="compact">Kompakt</option>
                      <option value="barcode">Barkod odaklı</option>
                    </select>
                  </div>
                  <div className="field-grid-2" style={{ marginTop: 10 }}>
                    <div className="field"><label className="field-label">Genişlik (mm)</label><input className="field-input" type="number" min={30} max={120} value={String((parseJson<Record<string,any>>(form.printLabel,{}).widthMm ?? 70))} onChange={(e)=>autoSave({ printLabel: JSON.stringify({ ...parseJson<Record<string,any>>(form.printLabel,{}), widthMm: Number(e.target.value)||70 }) })} /></div>
                    <div className="field"><label className="field-label">Yükseklik (mm)</label><input className="field-input" type="number" min={20} max={120} value={String((parseJson<Record<string,any>>(form.printLabel,{}).heightMm ?? 40))} onChange={(e)=>autoSave({ printLabel: JSON.stringify({ ...parseJson<Record<string,any>>(form.printLabel,{}), heightMm: Number(e.target.value)||40 }) })} /></div>
                  </div>
                </div>
              </div>

              <div className="print-preview-wrap">
                <p className="print-settings-title">Canlı önizleme</p>
                <div className="print-preview-grid">
                  {(() => {
                    const o = parseJson<Record<string,any>>(form.printOrder, {});
                    const l = parseJson<Record<string,any>>(form.printLabel, {});
                    const oSize = o.size === "sm" ? 0.9 : o.size === "lg" ? 1.08 : 1;
                    const lSize = l.size === "sm" ? 0.9 : l.size === "lg" ? 1.12 : 1;
                    const font = o.font === "serif" ? "Georgia, serif" : o.font === "mono" ? "ui-monospace, Consolas, monospace" : o.font === "system" ? "system-ui, sans-serif" : "var(--font-sans), sans-serif";
                    const lFont = l.font === "serif" ? "Georgia, serif" : l.font === "mono" ? "ui-monospace, Consolas, monospace" : l.font === "system" ? "system-ui, sans-serif" : "var(--font-sans), sans-serif";
                    return (
                      <>
                        <div className="print-preview-card" style={{ fontFamily: font, fontSize: `${13 * oSize}px` }}>
                          <p className="print-preview-label">Sipariş fişi</p>
                          {o.showLogo !== false && <p style={{ fontWeight: 800, fontSize: `${18 * oSize}px`, margin: "0 0 8px" }}>{form.storeName || "Mağaza"}</p>}
                          {o.showOrderNo !== false && <p style={{ margin: "0 0 4px" }}><strong>Sipariş No:</strong> NM-2026-0001</p>}
                          {o.showDate !== false && <p style={{ margin: "0 0 4px" }}><strong>Tarih:</strong> 11.12.2026</p>}
                          {o.showCustomer !== false && <p style={{ margin: "0 0 4px" }}><strong>Müşteri:</strong> Örnek Müşteri</p>}
                          {o.showPhone !== false && <p style={{ margin: "0 0 4px" }}><strong>Telefon:</strong> 05XX XXX XX XX</p>}
                          {o.showAddress !== false && <p style={{ margin: "0 0 8px" }}><strong>Adres:</strong> Örnek Mah. İstanbul</p>}
                          {o.showItems !== false && <div style={{ borderTop: "1px solid #ddd", borderBottom: "1px solid #ddd", padding: "8px 0", margin: "8px 0" }}><div style={{ display:"flex", justifyContent:"space-between" }}><span>Rulman 6205 x2</span><span>₺900,00</span></div><div style={{ display:"flex", justifyContent:"space-between" }}><span>Kayış A-42 x1</span><span>₺240,00</span></div></div>}
                          <p style={{ margin: "0 0 4px", fontWeight: 700 }}>Toplam: ₺1.140,00</p>
                          {o.showNote !== false && <p style={{ margin: "0 0 4px", color: "#555" }}><strong>Not:</strong> Hızlı teslimat</p>}
                          {o.showUsd !== false && <p style={{ margin: "0 0 2px", color: "#555" }}>USD: $26.82</p>}
                          {o.showEur !== false && <p style={{ margin: "0 0 2px", color: "#555" }}>EUR: €24.52</p>}
                          {o.showFooter !== false && <p style={{ margin: "10px 0 0", fontSize: `${11 * oSize}px`, color: "#666" }}>{(o.footerText as string) || "Bu belge sipariş/teklif fişidir."}</p>}
                        </div>

                        <div className="print-preview-card" style={{ fontFamily: lFont, fontSize: `${13 * lSize}px` }}>
                          <p className="print-preview-label">Ürün etiketi ({String(l.widthMm||70)}x{String(l.heightMm||40)} mm · {String(l.template||"classic")})</p>
                          <div style={{ border: "1px dashed #bbb", borderRadius: 8, padding: 12, width: `${Math.max(120, Math.min(280, Number(l.widthMm||70)*2.6))}px`, minHeight: `${Math.max(70, Math.min(180, Number(l.heightMm||40)*2.2))}px`, background:"#fff" }}>
                            {l.showLogo !== false && <p style={{ margin: "0 0 6px", fontSize: 10, color: "#666" }}>{form.storeName || "Mağaza"}</p>}
                            {l.showName !== false && <p style={{ margin: "0 0 4px", fontWeight: 800, fontSize: `${16 * lSize}px` }}>Rulman 6205 ZZ</p>}
                            {l.showBrand !== false && <p style={{ margin: "0 0 4px", fontSize: 11 }}>Marka: SKF</p>}
                            {l.showPrice !== false && <p style={{ margin: "4px 0", fontWeight: 800, fontSize: `${17 * lSize}px` }}>₺450,00</p>}
                            {l.showSku !== false && <p style={{ margin: "0 0 4px", fontFamily: "ui-monospace, monospace", fontSize: 11 }}>RLM-6205</p>}
                            {l.showBarcode !== false && <div style={{ height: 28, background: "repeating-linear-gradient(90deg,#111 0,#111 2px,#fff 2px,#fff 4px,#111 4px,#111 5px,#fff 5px,#fff 8px)", borderRadius: 2, marginTop: 4 }} />}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
              <style>{`
                .print-layout { display:grid; gap:20px; }
                .print-settings { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap:20px; }
                .print-settings-col { border:1px solid var(--line); border-radius:12px; padding:16px; background:#FCFCFA; }
                .print-settings-title { margin:0 0 12px; font-size:14px; font-weight:700; color:var(--ink); }
                .print-check { margin-bottom:8px; }
                .print-preview-wrap { border:1px solid var(--line); border-radius:12px; padding:16px; background:#fff; }
                .print-preview-grid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap:16px; align-items:start; }
                .print-preview-card { border:1px solid var(--line); border-radius:10px; padding:16px; background:#fff; color:#181918; }
                .print-preview-label { margin:0 0 10px; font-size:11px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:#666; }
                @media (max-width: 900px) { .print-settings, .print-preview-grid { grid-template-columns: 1fr; } }
              `}</style>
            </div>
          </div>
        )}

        {tab === "vitrin" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Vitrin görünümü</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Müşterinin gördüğü vitrinde nelerin gösterileceğini seçin.</p></div></div>
            <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <div className="ui-block" style={{ paddingTop: 0, borderTop: "none" }}>
                <p className="ui-block-title">Yedek ve disk</p>
                <p className="ui-block-desc">{diskInfo ? `Diskte boş: ${(diskInfo.free / 1073741824).toFixed(2)} GB / ${(diskInfo.total / 1073741824).toFixed(1)} GB · Veritabanı ${(diskInfo.dbSize / 1048576).toFixed(1)} MB · Yüklenenler ${(diskInfo.uploadsSize / 1048576).toFixed(1)} MB · Önbellek (.next) ${(diskInfo.nextSize / 1048576).toFixed(0)} MB` : "Disk bilgisi yükleniyor..."}</p>
                {diskInfo && <div style={{ height: 8, borderRadius: 999, background: "var(--line)", overflow: "hidden", marginTop: 8 }}><div style={{ height: "100%", width: `${diskInfo.total ? Math.round((diskInfo.used / diskInfo.total) * 100) : 0}%`, background: "var(--accent)" }} /></div>}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                  <a className="btn btn-primary btn-sm" style={{ color: "#fff" }} href="/api/webnezihadmin/backup">Yedek al (JSON indir)</a>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => (document.getElementById("backup-restore-input") as HTMLInputElement | null)?.click()}>Yedek geri yükle</button>
                  <input id="backup-restore-input" type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!confirm("Yedek geri yüklensin mi? Mevcut veriler bu yedekle değiştirilir.")) return; try { const data = JSON.parse(await f.text()); const res = await fetch("/api/webnezihadmin/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d.error || "Geri yükleme başarısız"); setMsg("Yedek geri yüklendi."); setTimeout(() => window.location.reload(), 800); } catch (er: any) { setMsg(er.message || "Geri yükleme başarısız"); } }} />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetch("/api/webnezihadmin/disk").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setDiskInfo(d); }).catch(() => {})}>Disk durumunu yenile</button>
                </div>
                <p className="field-hint">Yedek yönetici hesaplarını içermez. Geri yükleme mevcut verileri değiştirir.</p>
              </div>
              {previewTpl && (
                <div className={`tpl-modal-overlay${tplFull ? " full" : ""}`} role="dialog" aria-modal="true" aria-label="Şablon canlı önizleme">
                  <div className={`tpl-modal${tplFull ? " full" : ""}`}>
                    <div className="tpl-modal-head">
                      <strong>Önizleme + Düzenle: {previewTpl}</strong>
                      <span>Sol canlı önizleme, sağ düzenleme. Yayınla kalıcı yapar.</span>
                      <div>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setTplFull((v) => !v)}>{tplFull ? "Tam ekrandan çık" : "Tam ekran önizle"}</button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={toggleEditMode}>{previewEditMode ? "Düzenlemeyi kapat" : "Düzenlemeyi aç"}</button>
                        <button type="button" className="btn btn-primary btn-sm" onClick={publishPreview}>Yayınla</button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={closePreview}>Kapat</button>
                      </div>
                    </div>
                    <div className={`tpl-combo${tplFull ? " full" : ""}`}>
                      <iframe key={previewNonce} ref={frameRef} onLoad={(e) => { if (!previewHref) attachPreviewEditor(e.currentTarget); }} src={previewHref || `/?tpl=${previewTpl}&v=${previewNonce}`} title="Şablon canlı önizleme" className="tpl-modal-frame" />
                      <div className="tpl-combo-side">
                        {selectedInfo ? (
                          <div className="tpl-element-editor">
                            <p className="field-label" style={{ margin: 0 }}>Seçili öğe: {selectedInfo.label}</p>
                            {selectedInfo.hasText && (
                              <div className="field" style={{ margin: 0 }}>
                                <label className="field-label" htmlFor="tpl-el-text">Yazı</label>
                                <textarea id="tpl-el-text" className="field-textarea" rows={3} value={selectedInfo.text} onChange={(e) => updateSelected({ text: e.target.value })} />
                              </div>
                            )}
                            {selectedInfo.tag === "IMG" && (
                              <>
                                <div className="field" style={{ margin: 0 }}>
                                  <label className="field-label" htmlFor="tpl-el-src">Resim adresi</label>
                                  <input id="tpl-el-src" className="field-input" value={selectedInfo.src} onChange={(e) => updateSelected({ src: e.target.value })} />
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                  <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById("tpl-el-upload") as HTMLInputElement | null)?.click()} style={{ width: "100%" }}>{uploading ? "Yükleniyor..." : "Resim seç / yükle"}</button>
                                  <input id="tpl-el-upload" type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => updateSelected({ src: url })); e.target.value = ""; }} />
                                </div>
                              </>
                            )}
                            {selectedInfo.tag === "A" && (
                              <div className="field" style={{ margin: 0 }}>
                                <label className="field-label" htmlFor="tpl-el-href">Bağlantı</label>
                                <input id="tpl-el-href" className="field-input" value={selectedInfo.href} onChange={(e) => updateSelected({ href: e.target.value })} />
                              </div>
                            )}
                            <div className="field" style={{ margin: 0 }}>
                              <label className="field-label" htmlFor="tpl-el-color">Renk</label>
                              <input id="tpl-el-color" className="field-input" type="color" value={selectedInfo.color || "#000000"} onChange={(e) => updateSelected({ color: e.target.value })} style={{ padding: 4, height: 44 }} />
                            </div>
                            <div className="field" style={{ margin: 0 }}>
                              <label className="field-label" htmlFor="tpl-el-size">Yazı boyutu: {selectedInfo.fontSize}px</label>
                              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <input id="tpl-el-size" type="range" min={12} max={96} value={selectedInfo.fontSize} onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })} style={{ flex: 1, minWidth: 0 }} />
                                <input id="tpl-el-size-num" className="field-input" type="number" min={10} max={120} value={selectedInfo.fontSize} onChange={(e) => updateSelected({ fontSize: Math.max(10, Math.min(120, Number(e.target.value) || 10)) })} style={{ width: 76, padding: "6px 8px" }} />
                              </div>
                            </div>
                            <div className="field" style={{ margin: 0 }}>
                              <label className="field-label" htmlFor="tpl-el-font">Yazı tipi</label>
                              <select id="tpl-el-font" className="field-select" value={selectedInfo.fontKey || ""} onChange={(e) => { const k = e.target.value; updateSelected({ fontKey: k, fontFamily: k ? (FONTS[k]?.stack || "") : "" }); }}>
                                <option value="">Mevcut font</option>
                                {Object.entries(FONTS).filter(([k]) => k !== "plex").map(([k, f]) => (<option key={k} value={k}>{f.label}</option>))}
                              </select>
                            </div>
                            {selectedInfo.hasIcon && (
                              <div className="field" style={{ margin: 0 }}>
                                <label className="field-label">İkon değiştir (hazır stok ikonlar)</label>
                                <div className="tpl-icon-grid">
                                  {STOCK_ICONS.map(({ label, Icon }) => (
                                    <button key={label} type="button" title={label} aria-label={label} className="btn btn-outline btn-sm tpl-icon-btn" onClick={(e) => applyStockIcon(e.currentTarget)}><Icon size={20} /></button>
                                  ))}
                                </div>
                                <p className="field-hint" style={{ margin: "6px 0 0" }}>İstediğiniz ikona tıklayın; seçili öğede anında değişir ve kaydedilir.</p>
                              </div>
                            )}
                            {(selectedInfo.tag === "DIV" || selectedInfo.tag === "SECTION" || selectedInfo.tag === "ARTICLE") && (
                              <>
                                <div className="field" style={{ margin: 0 }}>
                                  <label className="field-label" htmlFor="tpl-el-bg">Arka plan</label>
                                  <input id="tpl-el-bg" className="field-input" type="color" value={selectedInfo.bg || "#ffffff"} onChange={(e) => updateSelected({ bg: e.target.value })} style={{ padding: 4, height: 44 }} />
                                </div>
                                <div className="field" style={{ margin: 0 }}>
                                  <label className="field-label" htmlFor="tpl-el-pad">Dolgu (padding): {selectedInfo.padding || 0}px</label>
                                  <input id="tpl-el-pad" type="range" min={0} max={64} value={selectedInfo.padding || 0} onChange={(e) => updateSelected({ padding: Number(e.target.value) })} style={{ width: "100%" }} />
                                </div>
                                <div className="field" style={{ margin: 0 }}>
                                  <label className="field-label" htmlFor="tpl-el-margin">Boşluk (margin): {selectedInfo.margin || 0}px</label>
                                  <input id="tpl-el-margin" type="range" min={0} max={64} value={selectedInfo.margin || 0} onChange={(e) => updateSelected({ margin: Number(e.target.value) })} style={{ width: "100%" }} />
                                </div>
                              </>
                            )}
                            {selectedInfo.inBar && (
                              <div className="field" style={{ margin: 0 }}>
                                <label className="field-label" htmlFor="tpl-el-barbg">Şerit arka planı</label>
                                <input id="tpl-el-barbg" className="field-input" type="color" value={selectedInfo.barBg || "#ffffff"} onChange={(e) => applyBarBg(e.target.value)} style={{ padding: 4, height: 44 }} />
                              </div>
                            )}
                            <div className="field" style={{ margin: 0 }}>
                              <label className="field-label" htmlFor="tpl-el-anim">Animasyon</label>
                              <select id="tpl-el-anim" className="field-select" value={selectedInfo.anim || ""} onChange={(e) => updateSelected({ anim: e.target.value })}>
                                <option value="">Animasyon yok</option>
                                <option value="fade">Fade (yumuşak giriş)</option>
                                <option value="up">Yukarı kayarak gel</option>
                                <option value="down">Aşağı kayarak gel</option>
                                <option value="left">Soldan gel</option>
                                <option value="right">Sağdan gel</option>
                                <option value="zoom">Zoom ile gel</option>
                              </select>
                            </div>
                            <div className="field" style={{ margin: 0 }}>
                              <label className="field-label">Konum (kaydırma)</label>
                              <div className="tpl-nudge-pad">
                                <span />
                                <button type="button" className="btn btn-outline btn-sm tpl-nudge-btn" onClick={() => nudgeSelected(0, -4)} aria-label="Yukarı taşı">↑</button>
                                <span />
                                <button type="button" className="btn btn-outline btn-sm tpl-nudge-btn" onClick={() => nudgeSelected(-4, 0)} aria-label="Sola taşı">←</button>
                                <span className="tpl-nudge-center">{selectedInfo.dx || 0},{selectedInfo.dy || 0}</span>
                                <button type="button" className="btn btn-outline btn-sm tpl-nudge-btn" onClick={() => nudgeSelected(4, 0)} aria-label="Sağa taşı">→</button>
                                <span />
                                <button type="button" className="btn btn-outline btn-sm tpl-nudge-btn" onClick={() => nudgeSelected(0, 4)} aria-label="Aşağı taşı">↓</button>
                                <span />
                              </div>
                              <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "end" }}>
                                <label className="field-label" style={{ margin: 0, flex: 1 }}>X (px)
                                  <input className="field-input" type="number" value={selectedInfo.dx || 0} onChange={(e) => updateSelected({ dx: Number(e.target.value) || 0 })} style={{ marginTop: 4 }} />
                                </label>
                                <label className="field-label" style={{ margin: 0, flex: 1 }}>Y (px)
                                  <input className="field-input" type="number" value={selectedInfo.dy || 0} onChange={(e) => updateSelected({ dy: Number(e.target.value) || 0 })} style={{ marginTop: 4 }} />
                                </label>
                                <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateSelected({ dx: 0, dy: 0 })}>Sıfırla</button>
                              </div>
                            </div>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { if (selectedElRef.current) selectedElRef.current.style.outline = ""; selectedElRef.current = null; setSelectedInfo(null); }}>Seçimi kaldır</button>
                            <div className="field" style={{ margin: 0 }}>
                              <label className="field-label" htmlFor="tpl-quick-text">Hızlı yazı</label>
                              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                                <textarea id="tpl-quick-text" className="field-textarea" rows={2} value={quickText} onChange={(e) => setQuickText(e.target.value)} placeholder="Yazıyı buraya yazın..." style={{ flex: 1, minWidth: 0 }} />
                                <button type="button" className="btn btn-primary btn-sm" onClick={() => { if (quickText.trim()) { updateSelected({ text: quickText }); setQuickText(""); } }}>Hemen yaz</button>
                              </div>
                              <p className="field-hint" style={{ margin: "6px 0 0" }}>Yazıp basınca seçili öğenin yazısı anında değişir.</p>
                            </div>
                          </div>
                        ) : (
                          <p className="field-hint" style={{ margin: 0 }}>Düzenleme açık: önizlemede bir yazıya, logoya veya düğmeye tıklayın; burada değiştirin. İmleci çekince sadece seçili öğe işaretli kalır.</p>
                        )}
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={undoElementEdit}>Son değişikliği geri al</button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={resetElementEdits}>Tüm öğe düzenlemelerini sıfırla</button>
                        </div>
                        <div className="field" style={{ margin: 0 }}>
                          <label className="field-label" htmlFor="tpl-combo-name">Ad</label>
                          <input id="tpl-combo-name" className="field-input" value={editDraft.name} onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))} />
                        </div>
                        <div className="field" style={{ margin: 0 }}>
                          <label className="field-label" htmlFor="tpl-combo-desc">Açıklama</label>
                          <input id="tpl-combo-desc" className="field-input" value={editDraft.desc} onChange={(e) => setEditDraft((d) => ({ ...d, desc: e.target.value }))} />
                        </div>
                        <div className="tpl-edit-colors">
                          <div className="field" style={{ margin: 0 }}>
                            <label className="field-label" htmlFor="tpl-combo-c1">Üst renk</label>
                            <input id="tpl-combo-c1" className="field-input" type="color" value={editDraft.c1} onChange={(e) => setEditDraft((d) => ({ ...d, c1: e.target.value }))} style={{ padding: 4, height: 44 }} />
                          </div>
                          <div className="field" style={{ margin: 0 }}>
                            <label className="field-label" htmlFor="tpl-combo-c2">Orta renk</label>
                            <input id="tpl-combo-c2" className="field-input" type="color" value={editDraft.c2} onChange={(e) => setEditDraft((d) => ({ ...d, c2: e.target.value }))} style={{ padding: 4, height: 44 }} />
                          </div>
                          <div className="field" style={{ margin: 0 }}>
                            <label className="field-label" htmlFor="tpl-combo-c3">Alt renk</label>
                            <input id="tpl-combo-c3" className="field-input" type="color" value={editDraft.c3} onChange={(e) => setEditDraft((d) => ({ ...d, c3: e.target.value }))} style={{ padding: 4, height: 44 }} />
                          </div>
                        </div>
                        <div>
                          <p className="field-label">Önizleme resmi</p>
                          {editDraft.image ? <img src={editDraft.image} alt="" style={{ display: "block", width: "100%", height: 120, objectFit: "cover", border: "1px solid var(--line)", borderRadius: 8, marginBottom: 8 }} /> : null}
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById("tpl-combo-upload") as HTMLInputElement | null)?.click()}>{uploading ? "Yükleniyor..." : editDraft.image ? "Resmi değiştir" : "Resim yükle"}</button>
                            <input id="tpl-combo-upload" type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => setEditDraft((d) => ({ ...d, image: url }))); e.target.value = ""; }} />
                            {editDraft.image && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditDraft((d) => ({ ...d, image: "" }))}>Resmi kaldır</button>}
                          </div>
                        </div>
                        <button type="button" className="btn btn-outline btn-sm" onClick={saveEdit}>Kutu ayarlarını kaydet</button>
                        <p className="field-hint" style={{ margin: 0 }}>Kaydet yazı/renk/resmi kaydeder; şablon canlıya Yayınla ile geçer.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {false && (
                <div className="tpl-modal-overlay" role="dialog" aria-modal="true" aria-label="Şablon düzenleme (eski)">
                  <div className="tpl-modal" style={{ height: "auto", maxWidth: 560 }}>
                    <div className="tpl-modal-head">
                      <strong>Şablonu düzenle: {editTpl}</strong>
                      <div>
                        <button type="button" className="btn btn-primary btn-sm" onClick={saveEdit}>Kaydet</button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditTpl("")}>Kapat</button>
                      </div>
                    </div>
                    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                      <div className="field" style={{ margin: 0 }}>
                        <label className="field-label" htmlFor="tpl-edit-name">Ad</label>
                        <input id="tpl-edit-name" className="field-input" value={editDraft.name} onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))} />
                      </div>
                      <div className="field" style={{ margin: 0 }}>
                        <label className="field-label" htmlFor="tpl-edit-desc">Açıklama</label>
                        <input id="tpl-edit-desc" className="field-input" value={editDraft.desc} onChange={(e) => setEditDraft((d) => ({ ...d, desc: e.target.value }))} />
                      </div>
                      <div className="tpl-edit-colors">
                        <div className="field" style={{ margin: 0 }}>
                          <label className="field-label" htmlFor="tpl-edit-c1">Üst renk</label>
                          <input id="tpl-edit-c1" className="field-input" type="color" value={editDraft.c1} onChange={(e) => setEditDraft((d) => ({ ...d, c1: e.target.value }))} style={{ padding: 4, height: 44 }} />
                        </div>
                        <div className="field" style={{ margin: 0 }}>
                          <label className="field-label" htmlFor="tpl-edit-c2">Orta renk</label>
                          <input id="tpl-edit-c2" className="field-input" type="color" value={editDraft.c2} onChange={(e) => setEditDraft((d) => ({ ...d, c2: e.target.value }))} style={{ padding: 4, height: 44 }} />
                        </div>
                        <div className="field" style={{ margin: 0 }}>
                          <label className="field-label" htmlFor="tpl-edit-c3">Alt renk</label>
                          <input id="tpl-edit-c3" className="field-input" type="color" value={editDraft.c3} onChange={(e) => setEditDraft((d) => ({ ...d, c3: e.target.value }))} style={{ padding: 4, height: 44 }} />
                        </div>
                      </div>
                      <div>
                        <p className="field-label">Önizleme resmi</p>
                        {editDraft.image ? <img src={editDraft.image} alt="" style={{ display: "block", width: "100%", height: 120, objectFit: "cover", border: "1px solid var(--line)", borderRadius: 8, marginBottom: 8 }} /> : null}
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById("tpl-edit-upload") as HTMLInputElement | null)?.click()}>{uploading ? "Yükleniyor..." : editDraft.image ? "Resmi değiştir" : "Resim yükle"}</button>
                          <input id="tpl-edit-upload" type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => setEditDraft((d) => ({ ...d, image: url }))); e.target.value = ""; }} />
                          {editDraft.image && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditDraft((d) => ({ ...d, image: "" }))}>Resmi kaldır</button>}
                        </div>
                      </div>
                      <div>
                        <p className="field-label">Sıralama</p>
                        <div style={{ display: "flex", gap: 8 }}>
                          <span className="field-hint">Sıralama kaldırıldı</span>
                        </div>
                      </div>
                      <p className="field-hint" style={{ margin: 0 }}>Kaydet anında uygulanır. Canlı önizleme için kutunun üstüne tıklayın.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="settings-toggles">
              <ToggleRow title="Stok bilgisi göster" desc="Ürün kartlarında ve detayda stok adedi görünür." checked={flag("showStock")} onChange={() => toggle("showStock")} />
              <ToggleRow title="Fiyat göster" desc="Fiyatlar vitrinde görünür. Kapalıyken fiyat yerine 'Fiyat için sorunuz' yazar." checked={flag("showPrice")} onChange={() => toggle("showPrice")} />
                <ToggleRow title="Kategori etiketi" desc="Ürün kartında kategori adı etiketi gösterilir." checked={flag("showCategoryBadge")} onChange={() => toggle("showCategoryBadge")} />
                <ToggleRow title="Yüzde indirim etiketi" desc="İndirimli ürünlerde % oran etiketi gösterilir." checked={flag("showDiscountPercent")} onChange={() => toggle("showDiscountPercent")} />
                          </div>

                        <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
                <p className="ui-block-title" style={{ margin: 0 }}>SEPETE EKLENİN ÜZERİNDEKİ ŞERİT TOPLU AYARLAR</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setBulkStripOpen((v) => !v)} aria-expanded={bulkStripOpen} style={{ marginLeft: "auto" }}>
                  {bulkStripOpen ? "DETAY KAPAT" : "DETAY AÇ"}
                </button>
              </div>
              <p className="ui-block-desc">Ürün resminin altındaki yatay şeridi buradan yönetin (kalınlık, renk, yazı, ikon).</p>
              {bulkStripOpen && (
              <>
              <label className="toggle-row"><div><p className="toggle-label">Şerit göster</p><p className="toggle-desc">Kapalıysa şerit görünmez.</p></div><input type="checkbox" checked={(form.productStripEnabled ?? "0") === "1"} onChange={(e)=>autoSave({ productStripEnabled: e.target.checked ? "1" : "0" })} /></label>
              <div className="field-grid-3" style={{ marginTop: 10 }}>
                <div className="field"><label className="field-label">Yükseklik (px / dikey kalınlık)</label><input className="field-input" type="number" min={4} max={80} value={form.productStripHeight || "24"} onChange={(e)=>autoSave({ productStripHeight: e.target.value })} onBlur={(e)=>{const v=Math.min(80,Math.max(4,parseInt(e.target.value,10)||24)); autoSave({ productStripHeight: String(v) });}} /></div>
                <div className="field"><label className="field-label">Şerit rengi</label><input className="field-input" type="color" value={form.productStripBg || "#0b2659"} onChange={(e)=>autoSave({ productStripBg: e.target.value })} /></div>
                <div className="field"><label className="field-label">Yazı rengi</label><input className="field-input" type="color" value={form.productStripTextColor || "#FFFFFF"} onChange={(e)=>autoSave({ productStripTextColor: e.target.value })} /></div>
              </div>
              <div className="field-grid-3">
                <div className="field"><label className="field-label">Şerit yazısı (opsiyonel)</label><input className="field-input" value={form.productStripText || ""} onChange={(e)=>set("productStripText", e.target.value)} onBlur={(e)=>autoSave({ productStripText: e.target.value })} placeholder="Örn: Hızlı Tedarik" /></div>
                <div className="field"><label className="field-label">Yazı boyutu (px)</label><input className="field-input" type="number" min={10} max={28} value={form.productStripFontSize || "13"} onChange={(e)=>autoSave({ productStripFontSize: e.target.value })} onBlur={(e)=>{const v=Math.min(28,Math.max(10,parseInt(e.target.value,10)||13)); autoSave({ productStripFontSize: String(v) });}} /></div>
                <div className="field"><label className="field-label">Şerit yazı tipi (Google Font)</label><input className="field-input" list="google-font-list" value={form.productStripFontFamily || ""} onChange={(e)=>set("productStripFontFamily", e.target.value)} onBlur={(e)=>autoSave({ productStripFontFamily: e.target.value })} placeholder="Örn: Poppins" /></div>
              </div>
              <div className="field-grid-3">
                <div className="field"><label className="field-label">İkon</label>
                  <select className="field-select" value={form.productStripIcon || "none"} onChange={(e)=>autoSave({ productStripIcon: e.target.value })}>
                    <option value="none">Yok</option>
                    <option value="star">Yıldız (★)</option>
                    <option value="fire">Ateş (🔥)</option>
                    <option value="bolt">Şimşek (⚡)</option>
                    <option value="tag">Etiket (🏷)</option>
                  </select>
                </div>
              </div>
              <div className="field" style={{ maxWidth: 520, marginTop: 8 }}>
                <label className="field-label">Şerit görsel / logo (opsiyonel)</label>
                <input className="field-input" value={form.productStripImage || ""} onChange={(e)=>set("productStripImage", e.target.value)} onBlur={(e)=>autoSave({ productStripImage: e.target.value })} placeholder="/uploads/..." />
                <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>Görsel yükle<input type="file" accept="image/*" hidden onChange={async (e)=>{ const f=e.target.files?.[0]; e.target.value=""; if(!f) return; const fd=new FormData(); fd.append("file", f); const res=await fetch("/api/upload",{method:"POST",body:fd}); const data=await res.json().catch(()=>({})); if(res.ok && data.imageUrl) autoSave({ productStripImage: data.imageUrl }); }} /></label>
                  {form.productStripImage ? <button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ productStripImage: "" })}>Kaldır</button> : null}
                  {form.productStripImage ? <img src={form.productStripImage} alt="" style={{ height: 28, width: "auto", objectFit: "contain", border: "1px solid var(--line)", borderRadius: 6, background: "#fff" }} /> : null}
                </div>
              </div>
              <div className="field-grid-3" style={{ marginTop: 10 }}>
                <div className="field"><label className="field-label">Buton / link (tıklanınca gitsin)</label><input className="field-input" value={form.productStripLink || ""} onChange={(e)=>set("productStripLink", e.target.value)} onBlur={(e)=>autoSave({ productStripLink: e.target.value })} placeholder="/urunler veya https://..." /></div>
                <div className="field"><label className="field-label">Kaydırma (marquee)</label>
                  <select className="field-select" value={form.productStripScroll || "0"} onChange={(e)=>autoSave({ productStripScroll: e.target.value })}>
                    <option value="0">Kapalı</option>
                    <option value="1">Açık (kayan yazı)</option>
                  </select>
                </div>
                <div className="field"><label className="field-label">Kayma yönü</label>
                  <select className="field-select" value={form.productStripDirection || "left"} onChange={(e)=>autoSave({ productStripDirection: e.target.value })}>
                    <option value="left">Sola</option>
                    <option value="right">Sağa</option>
                  </select>
                </div>
              </div>
              <div className="field" style={{ maxWidth: 260 }}>
                <label className="field-label">Kayma hızı (saniye)</label>
                <input className="field-input" type="number" min={6} max={60} value={form.productStripSpeed || "18"} onChange={(e)=>autoSave({ productStripSpeed: e.target.value })} onBlur={(e)=>{const v=Math.min(60,Math.max(6,parseInt(e.target.value,10)||18)); autoSave({ productStripSpeed: String(v) });}} />
                <p className="field-hint">Küçük sayı = hızlı, büyük sayı = yavaş.</p>
              </div>

              <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <p className="ui-block-title">Ürünler sayfası görünümü</p>
              <p className="ui-block-desc">Ürün liste sayfası ve ürün kartı renklerini buradan değiştirin (tüm vitrine uygulanır).</p>
              <div className="field-grid-3">
                <div className="field">
                  <label className="field-label">Sayfa arka plan rengi</label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input className="field-input" type="color" value={form.listingBg || "#e6e4df"} onChange={(e)=>autoSave({ listingBg: e.target.value })} style={{ width: 64, padding: 4 }} />
                    <input className="field-input" value={form.listingBg || "#e6e4df"} onChange={(e)=>set("listingBg", e.target.value)} onBlur={(e)=>autoSave({ listingBg: e.target.value })} placeholder="#e6e4df" />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label">Ürün resim kutusu rengi</label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input className="field-input" type="color" value={form.productImageBg || "#FFFFFF"} onChange={(e)=>autoSave({ productImageBg: e.target.value })} style={{ width: 64, padding: 4 }} />
                    <input className="field-input" value={form.productImageBg || "#FFFFFF"} onChange={(e)=>set("productImageBg", e.target.value)} onBlur={(e)=>autoSave({ productImageBg: e.target.value })} placeholder="#FFFFFF" />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label">Ürün bilgi alanı rengi</label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input className="field-input" type="color" value={form.productBodyBg || "#FFFFFF"} onChange={(e)=>autoSave({ productBodyBg: e.target.value })} style={{ width: 64, padding: 4 }} />
                    <input className="field-input" value={form.productBodyBg || "#FFFFFF"} onChange={(e)=>set("productBodyBg", e.target.value)} onBlur={(e)=>autoSave({ productBodyBg: e.target.value })} placeholder="#FFFFFF" />
                  </div>
                </div>
              </div>
              </div>
              </>
              )}
            </div>

            <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
                <p className="ui-block-title" style={{ margin: 0 }}>NEZİH MAKİNA EN ÜST LOGO AYARLARI</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setHeaderLogoOpen((v) => !v)} aria-expanded={headerLogoOpen} style={{ marginLeft: "auto" }}>
                  {headerLogoOpen ? "DETAY KAPAT" : "DETAY AÇ"}
                </button>
              </div>
              <p className="ui-block-desc">Header’daki “NEZİH MAKİNA” yazısının boyutunu/rengini ayarlayın veya logo yükleyin.</p>
              {headerLogoOpen && (
              <>
                <div style={{ marginTop: 12 }}>
                  <p className="ui-block-title">NEZİH MAKİNA ÜST LOGO YAZI VE ARKA PLAN AYARLARI</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                    <div className="field"><label className="field-label">Yazı boyutu (px)</label><input className="field-input" type="number" min={10} max={80} value={form.headerBrandFontSize || ""} onChange={(e)=>set("headerBrandFontSize", e.target.value)} onBlur={(e)=>autoSave({ headerBrandFontSize: e.target.value })} placeholder="Varsayılan" /></div>
                    <div className="field"><label className="field-label">Yazı rengi</label><div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><input type="color" value={(form.headerBrandColor || "#000000").slice(0, 7)} onChange={(e)=>autoSave({ headerBrandColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={form.headerBrandColor || ""} onChange={(e)=>set("headerBrandColor", e.target.value)} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; autoSave({ headerBrandColor: v }); }} placeholder="#000000" style={{ maxWidth: 130 }} /><button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ headerBrandColor: "" })}>Sıfırla</button></div></div>
                    <div className="field"><label className="field-label">NEZİH MAKİNA ÜST LOGO ARKA PLAN RENK AYARI</label><div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><input type="color" value={(form.headerInnerBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ headerInnerBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={form.headerInnerBg || ""} onChange={(e)=>set("headerInnerBg", e.target.value)} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; autoSave({ headerInnerBg: v }); }} placeholder="#FFFFFF" style={{ maxWidth: 130 }} /><button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ headerInnerBg: "" })}>Sıfırla</button></div></div>
                  </div>
                </div>
                  <div style={{ marginTop: 12 }}>
                    <p className="ui-block-title">NEZİH MAKİNA ALT ÇİZGİ AYARLARI</p>
                    <div className="field-grid-2" style={{ marginTop: 10 }}>
                      <div className="field"><label className="field-label">Kalınlık (px)</label><input className="field-input" type="number" min={0} max={30} value={form.tickerTopLineWidth || ""} onChange={(e)=>set("tickerTopLineWidth", e.target.value)} onBlur={(e)=>{ const v=Math.min(30,Math.max(0,parseInt(e.target.value,10)||0)); autoSave({ tickerTopLineWidth: String(v) }); }} placeholder="Varsayılan" /></div>
                      <div className="field"><label className="field-label">Renk seç / hex</label><div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><input type="color" value={(form.tickerTopLineColor || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ tickerTopLineColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={form.tickerTopLineColor || ""} onChange={(e)=>set("tickerTopLineColor", e.target.value)} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; autoSave({ tickerTopLineColor: v }); }} placeholder="#005099" style={{ maxWidth: 130 }} /><button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ tickerTopLineColor: "" })}>Sıfırla</button></div></div>
                    </div>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <p className="ui-block-title">NEZİH MAKİNANIN YANINDAKİ SOL VE SAĞ KENAR ÇİZGİ AYARLARI</p>
                    <div className="field-grid-3" style={{ marginTop: 10 }}>
                      <div className="field"><label className="field-label">Dikey boyut (px)</label><input className="field-input" type="number" min={0} max={20} value={form.headerGuideLineHeight || ""} onChange={(e)=>set("headerGuideLineHeight", e.target.value)} onBlur={(e)=>{ const v=Math.min(20,Math.max(0,parseInt(e.target.value,10)||0)); autoSave({ headerGuideLineHeight: String(v) }); }} placeholder="Varsayılan" /></div>
                      <div className="field"><label className="field-label">Dikey konum (%)</label><input className="field-input" type="number" min={0} max={100} value={form.headerGuideLineTop || ""} onChange={(e)=>set("headerGuideLineTop", e.target.value)} onBlur={(e)=>{ const v=Math.min(100,Math.max(0,parseInt(e.target.value,10)||50)); autoSave({ headerGuideLineTop: String(v) }); }} placeholder="50" /></div>
                      <div className="field"><label className="field-label">Renk seç / hex</label><div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><input type="color" value={(form.headerGuideLineColor || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ headerGuideLineColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={form.headerGuideLineColor || ""} onChange={(e)=>set("headerGuideLineColor", e.target.value)} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; autoSave({ headerGuideLineColor: v }); }} placeholder="#005099" style={{ maxWidth: 130 }} /><button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ headerGuideLineColor: "" })}>Sıfırla</button></div></div>
                    </div>
                  </div>
                <div className="field" style={{ maxWidth: 520, marginTop: 8 }}>
                  <label className="field-label">Logo yükle</label>
                  <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>Logo seç<input type="file" accept="image/*" hidden onChange={async (e)=>{ const f=e.target.files?.[0]; e.target.value=""; if(!f) return; const fd=new FormData(); fd.append("file", f); const res=await fetch("/api/upload",{method:"POST",body:fd}); const data=await res.json().catch(()=>({})); if(res.ok && data.imageUrl) autoSave({ headerLogo: data.imageUrl }); }} /></label>
                    {form.headerLogo ? <button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ headerLogo: "" })}>Kaldır</button> : null}
                    {form.headerLogo ? <img src={form.headerLogo} alt="" style={{ height: 40, width: "auto", objectFit: "contain", border: "1px solid var(--line)", borderRadius: 6, background: "#fff" }} /> : null}
                  </div>
                </div>
              </>
              )}
            </div>

                        <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <p className="ui-block-title">Google Fonts / Yazı Tipi</p>
              <p className="ui-block-desc">Google Fonts’tan yazı tipi seçin veya adını yazın. Boş bırakırsanız varsayılan font kullanılır.</p>
              <div className="field-grid-2">
                <div className="field">
                  <label className="field-label">Gövde yazı tipi (Google Font)</label>
                  <input className="field-input" list="google-font-list" value={form.fontCustomBody || ""} onChange={(e)=>set("fontCustomBody", e.target.value)} onBlur={(e)=>autoSave({ fontCustomBody: e.target.value })} placeholder="Örn: Poppins" />
                </div>
                <div className="field">
                  <label className="field-label">Başlık yazı tipi (Google Font)</label>
                  <input className="field-input" list="google-font-list" value={form.fontCustomHeading || ""} onChange={(e)=>set("fontCustomHeading", e.target.value)} onBlur={(e)=>autoSave({ fontCustomHeading: e.target.value })} placeholder="Örn: Montserrat" />
                </div>
              </div>
              <datalist id="google-font-list">
                <option value="Poppins">Poppins</option><option value="Inter">Inter</option><option value="Roboto">Roboto</option><option value="Montserrat">Montserrat</option><option value="Open Sans">Open Sans</option><option value="Lato">Lato</option><option value="Nunito">Nunito</option><option value="Raleway">Raleway</option><option value="Oswald">Oswald</option><option value="Playfair Display">Playfair Display</option><option value="Merriweather">Merriweather</option><option value="Ubuntu">Ubuntu</option><option value="Rubik">Rubik</option><option value="Work Sans">Work Sans</option><option value="Manrope">Manrope</option><option value="DM Sans">DM Sans</option><option value="Outfit">Outfit</option><option value="Plus Jakarta Sans">Plus Jakarta Sans</option><option value="Bebas Neue">Bebas Neue</option><option value="Anton">Anton</option>
              </datalist>
              <p className="field-hint">İpucu: Google Fonts adını birebir yazın (örn. <b>Poppins</b>, <b>Roboto</b>, <b>Open Sans</b>).</p>
            </div>

            <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <p className="ui-block-title">Yükleme Ekranı (Loading)</p>
              <p className="ui-block-desc">Site açılışındaki yükleme ekranında görünen logo/görsel ve yazıları buradan değiştirebilirsiniz.</p>
              <div className="field" style={{ maxWidth: 520, marginTop: 8 }}>
                <label className="field-label">Loading görseli (logo) yükle</label>
                <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>Görsel seç<input type="file" accept="image/*" hidden onChange={async (e)=>{ const f=e.target.files?.[0]; e.target.value=""; if(!f) return; const fd=new FormData(); fd.append("file", f); const res=await fetch("/api/upload",{method:"POST",body:fd}); const data=await res.json().catch(()=>({})); if(res.ok && data.imageUrl) autoSave({ loadingImage: data.imageUrl }); }} /></label>
                  {form.loadingImage ? <button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ loadingImage: "" })}>Kaldır</button> : null}
                  {form.loadingImage ? <img src={form.loadingImage} alt="" style={{ height: 56, width: 56, objectFit: "contain", border: "1px solid var(--line)", borderRadius: 999, background: "#fff", padding: 4 }} /> : null}
                </div>
                <p className="field-hint">PNG/JPG/WEBP yükleyebilirsiniz. Yükleme ekranındaki dairenin içinde görünür.</p>
              </div>
              <div className="field" style={{ maxWidth: 760, marginTop: 12 }}>
                <label className="field-label">Üst yazı (yükleme ekranı)</label>
                <input className="field-input" value={form.loaderTopText || ""} onChange={(e)=>set("loaderTopText", e.target.value)} onBlur={(e)=>autoSave({ loaderTopText: e.target.value })} placeholder="NEZİH MAKİNA • SİSTEM YÜKLENİYOR" />
              </div>
              <div className="field" style={{ maxWidth: 760, marginTop: 10 }}>
                <label className="field-label">Alt yazı (loading altındaki yazı)</label>
                <textarea className="field-input" rows={3} value={form.loaderSubtitleText || ""} onChange={(e)=>set("loaderSubtitleText", e.target.value)} onBlur={(e)=>autoSave({ loaderSubtitleText: e.target.value })} placeholder="DÜZ ÖRME MAKİNELERİ VE ORİJİNAL YEDEK PARÇALAR • SHIMA SEIKI & STOLL YETKİLİ TEKNİK SERVİS VE TEDARİK" style={{ resize: "vertical" }} />
                <p className="field-hint">Bu yazı yükleme ekranının altında görünür.</p>
              </div>
            </div>

<div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <p className="ui-block-title">Site dili</p>
              <p className="ui-block-desc">Sitenin varsayılan dili. Ziyaretçiler üstteki TR / EN / AR düğmelerinden kendi dilini de seçebilir.</p>
              <div className="field" style={{ maxWidth: 320 }}>
                <label className="field-label">Varsayılan dil</label>
                <select className="field-select" value={form.siteLanguage || "tr"} onChange={(e) => autoSave({ siteLanguage: e.target.value })}>
                  <option value="tr">Türkçe</option>
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                  <option value="pt">Português</option>
                </select>
              </div>
            </div>
                        <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
            <div className="field" style={{maxWidth:320, marginBottom:14}}>
              <label className="field-label">Ürün detay yazı boyutu</label>
              <select className="field-select" value={form.detailTextSize || "md"} onChange={(e)=>{ set("detailTextSize", e.target.value); autoSave({ detailTextSize: e.target.value }); }}>
                <option value="sm">Küçük</option>
                <option value="md">Orta</option>
                <option value="lg">Büyük</option>
              </select>
              <p className="field-hint">Ürün detay sayfasındaki kur/fiyat bilgi yazısı boyutu.</p>
            </div>
            </div>
          </div>
        )}

        {tab === "slaytlar" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">En üste kayan fotoğraflar</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Slayt resmi yükleyin, başlık ve açıklama yazın. Ekle / sil listeden yapın.</p></div></div>
            <div className="settings-body">
              <p className="ui-block-title">Akış ayarları</p>
              <p className="ui-block-desc">Slaytların kaç saniyede değişeceğini ve kayma yönünü buradan ayarlayın.</p>
              <div className="field-grid-2">
                <div className="field"><label className="field-label">Slayt süresi (saniye)</label><input className="field-input" type="number" min={0} max={15} value={form.heroSlideInterval ?? "2"} onFocus={(e) => e.target.select()} onChange={(e) => set("heroSlideInterval", e.target.value)} onBlur={(e) => { const raw=e.target.value; if(raw===''){ autoSave({ heroSlideInterval: "2" }); return; } const n=parseInt(raw,10); const v=Number.isFinite(n)?Math.min(15,Math.max(0,n)):2; autoSave({ heroSlideInterval: String(v) }); }} /><p className="field-hint">Şu an: {form.heroSlideInterval || "2"} saniye</p></div>
                <div className="field"><label className="field-label">Slayt yönü</label><select className="field-select" value={form.heroSlideDirection || "left"} onChange={(e) => autoSave({ heroSlideDirection: e.target.value })}><option value="left">Sola kayarak</option><option value="right">Sağa kayarak</option></select></div>
              </div>
              <div className="field-grid-2" style={{ marginTop: 14 }}>
                <div className="field"><label className="field-label">Slayt yazı tipi (font)</label><select className="field-select" value={form.heroSlideFont || ""} onChange={(e) => autoSave({ heroSlideFont: e.target.value })}><option value="">Site fontu (varsayılan)</option>{Object.entries(FONTS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}</select></div>
                <div className="field"><label className="field-label">Başlık rengi</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={(form.heroSlideTitleColor || "#FFFFFF").slice(0, 7)} onChange={(e) => autoSave({ heroSlideTitleColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><span className="field-hint" style={{ margin: 0 }}>{form.heroSlideTitleColor || "Varsayılan (beyaz)"}</span>{form.heroSlideTitleColor ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => autoSave({ heroSlideTitleColor: "" })}>Sıfırla</button> : null}</div></div>
                <div className="field"><label className="field-label">Açıklama rengi</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={(form.heroSlideTextColor || "#FFFFFF").slice(0, 7)} onChange={(e) => autoSave({ heroSlideTextColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><span className="field-hint" style={{ margin: 0 }}>{form.heroSlideTextColor || "Varsayılan (beyaz)"}</span>{form.heroSlideTextColor ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => autoSave({ heroSlideTextColor: "" })}>Sıfırla</button> : null}</div></div>
                <div className="field"><label className="field-label">?st etiket rengi (eyebrow)</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={(form.heroSlideEyebrowColor || "#FFFFFF").slice(0, 7)} onChange={(e) => autoSave({ heroSlideEyebrowColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><span className="field-hint" style={{ margin: 0 }}>{form.heroSlideEyebrowColor || "Varsay?lan (beyaz)"}</span>{form.heroSlideEyebrowColor ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => autoSave({ heroSlideEyebrowColor: "" })}>S?f?rla</button> : null}</div></div>
              </div>
              <div className="slide-preview-box" style={{ marginTop: 14, background: "#005099", borderRadius: 12, padding: "18px 20px", color: "#FFFFFF" }}>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 700, fontFamily: FONTS[form.heroSlideFont || ""]?.stack || "inherit", color: "#FFFFFF" }}>ÜSTEKİ BÜYÜK FOTOGRAF SLAYTLARI</p>
                <p style={{ margin: "6px 0 0", fontSize: 13, fontFamily: FONTS[form.heroSlideFont || ""]?.stack || "inherit", color: "#FFFFFF" }}>Açıklama yazısı örneği — yazı stili böyle görünür.</p>
              <style>{`.slide-preview-box,.slide-preview-box p,.slide-preview-box span{color:#FFFFFF !important;}`}</style>
              </div>
            </div>
            <div className="settings-body vitrin-subpanel">
              <p className="ui-block-title">Slaytlar (liste)</p>
              <p className="ui-block-desc">Her slayt için resim yükleyin, başlık ve açıklama yazın. Kaydedince ana sayfadaki sliderda görünür.</p>
              <div style={{ border: "2px dashed #D7E5F3", borderRadius: 12, padding: 16, marginBottom: 14, background: "#FFFFFF", color: "#111827" }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void uploadManySlides(Array.from(e.dataTransfer.files || [])); }}>
                <p style={{ margin: "0 0 10px" }}><strong>Çoklu resim yükle</strong> — birden fazla seçin veya buraya bırakın. Her resim bir slayt olur, liste altında anında görünür.</p>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <style>{`.slide-upload-btn{color:#FFFFFF !important;-webkit-text-fill-color:#FFFFFF !important;}`}</style>
                  <button type="button" className="btn btn-primary btn-sm slide-upload-btn" style={{ color: "#FFFFFF" }} disabled={uploading} onClick={() => (document.getElementById("hero-slides-bulk") as HTMLInputElement | null)?.click()}>{uploading ? "Yükleniyor..." : "Resimleri seç ve yükle"}</button>
                  {bulkMsg ? <span className="field-hint" style={{ margin: 0 }}>{bulkMsg}</span> : <span className="field-hint" style={{ margin: 0 }}>Şu an {heroSlidesList.length} slayt var</span>}
                </div>
                <input id="hero-slides-bulk" type="file" accept="image/*" multiple hidden onChange={(e) => { const fs = Array.from(e.target.files || []); if (fs.length) void uploadManySlides(fs); e.target.value = ""; }} />
              </div>
              <div className="slide-list">
              {heroSlidesList.map((s, idx) => (
                <div key={idx} id={`hero-slide-editor-${idx}`} className="hero-slide-editor slide-card">
                  <div className="slide-list-row" style={{ cursor: "pointer" }} onClick={(e) => { if ((e.target as HTMLElement).closest("button")) return; toggleSlide(idx); }}>
                    {s.image ? <img src={s.image} alt="" className="slide-list-thumb" /> : <span className="slide-list-thumb slide-list-thumb--empty">Resim yok</span>}
                    <div className="slide-list-meta">
                      <strong>Slayt {idx + 1}{s.eyebrow ? ` · ${s.eyebrow}` : ""}</strong>
                      <span style={{ fontWeight: 700, color: "#111827" }}>{s.title || "Başlıksız slayt"}</span>
                      <span style={{ fontSize: 12, color: "#6B7280" }}>{s.text ? (s.text.length > 70 ? s.text.slice(0,70) + "..." : s.text) : "Açıklama yok"}</span>
                    </div>
                    <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleSlide(idx)}>{openSlide === idx ? "Kapat" : "Detay / Düzenle"}</button>
                      <button type="button" className="btn btn-ghost btn-sm" disabled={heroSlidesList.length <= 1} onClick={() => { if(confirm("Bu slayt silinsin mi?")) saveHeroSlides(heroSlidesList.filter((_, i) => i !== idx)); }}>Sil</button>
                    </div>
                  </div>
                  {openSlide === idx ? (
                  <div className="slide-edit-body">
                    <div className="slide-preview-mini" style={{ background: "linear-gradient(135deg, #005099 0%, #003D75 100%)", borderRadius: 12, padding: "18px 20px", color: "#FFFFFF", marginBottom: 14 }}>
                    <style>{`.slide-preview-mini,.slide-preview-mini *{color:#FFFFFF !important;-webkit-text-fill-color:#FFFFFF !important;} .slide-preview-mini .slide-preview-cta{color:#111111 !important;-webkit-text-fill-color:#111111 !important;}`}</style>
                      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.82 }}>{s.eyebrow || "ÜST ETİKET"}</p>
                      <p style={{ margin: "8px 0 0", fontSize: 24, fontWeight: 800, lineHeight: 1.15 }}>{s.title || "Başlık"}</p>
                      <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.6, opacity: 0.9 }}>{s.text || "Açıklama"}</p>
                      <span className="slide-preview-cta" style={{ marginTop: 12, display: "inline-flex", alignItems:"center", justifyContent:"center", minHeight: 36, padding: "0 16px", borderRadius: 8, background: "#fff", color: "#111111", fontSize: 13, fontWeight: 700 }}>{s.button || "Buton"}</span>
                    </div>
                    <div className="field-grid-2">
                      <div className="field"><label className="field-label">Üst etiket (küçük yazı)</label><input className="field-input" value={s.eyebrow || ""} onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { eyebrow: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { eyebrow: e.target.value })) })} /></div>
                      <div className="field"><label className="field-label">Başlık</label><input className="field-input" value={s.title || ""} onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { title: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { title: e.target.value })) })} /></div>
                      <div className="field" style={{ gridColumn: "1 / -1" }}><label className="field-label">Açıklama</label><input className="field-input" value={s.text || ""} onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { text: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { text: e.target.value })) })} /></div>
                      <div className="field"><label className="field-label">Buton yazısı</label><input className="field-input" value={s.button || ""} onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { button: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { button: e.target.value })) })} /></div>
                      <div className="field"><label className="field-label">Buton bağlantısı</label><input className="field-input" value={s.href || ""} placeholder="/urunler?grup=..." onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { href: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { href: e.target.value })) })} /></div>
                      <div className="field" style={{ gridColumn: "1 / -1" }}><label className="field-label">Resim açıklaması (alt)</label><input className="field-input" value={s.imageAlt || ""} onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { imageAlt: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { imageAlt: e.target.value })) })} /></div>
                    </div>
                    <div className="field" style={{ marginTop: 10 }}>
                      <label className="field-label">Slayt resmi</label>
                      {s.image ? <img src={s.image} alt="" style={{ maxWidth: 320, width:"100%", borderRadius: 10, marginBottom: 8, border:"1px solid var(--line)" }} /> : null}
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <input className="field-input" style={{ flex: 1, minWidth: 220 }} value={s.image || ""} placeholder="/uploads/resim.jpg" onChange={(e) => set("heroSlides", JSON.stringify(withSlide(idx, { image: e.target.value })))} onBlur={(e) => autoSave({ heroSlides: JSON.stringify(withSlide(idx, { image: e.target.value })) })} />
                        <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById(`hero-slide-upload-${idx}`) as HTMLInputElement | null)?.click()}>{uploading ? "Yükleniyor..." : "Resim yükle"}</button>
                        <input id={`hero-slide-upload-${idx}`} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => saveHeroSlides(withSlide(idx, { image: url }))); e.target.value = ""; }} />
                      </div>
                    </div>
                  </div>
                  ) : null}
                </div>
              ))}
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => saveHeroSlides([...heroSlidesList, { eyebrow: "", title: "Yeni slayt", text: "", href: "/urunler", button: "İncele", image: "", imageAlt: "" }])}>+ Slayt ekle</button>
            </div>
          </div>
        )}

        {tab === "markalar" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Çalıştığımız markalar</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Anasayfadaki 18 kutu (6x3). Logo, boyut, aralık ve renk ayarlarını buradan düzenleyin.</p></div></div>
            <div className="settings-body vitrin-subpanel">
              <div className="ui-block" style={{ marginBottom: 16, position: 'sticky', top: 8, zIndex: 20, background: 'var(--surface, #fff)' }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
                  <div>
                    <p className="ui-block-title" style={{ marginBottom: 4 }}>Canlı önizleme (anasayfa marka alanı)</p>
                    <p className="field-hint" style={{ margin: 0 }}>Her değişiklikten sonra önizleme otomatik yenilenir.</p>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={refreshBrandsPreview}>Önizlemeyi yenile</button>
                </div>
                <div style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
                  <iframe id="brands-live-preview" src="/preview/brands-yedek" title="Marka canlı önizleme" style={{ width: '100%', height: 420, border: 0, display: 'block' }} />
                </div>
              </div>
              <div className="ui-block" style={{ marginBottom: 20 }}>
                <p className="ui-block-title">Anasayfa markalar alanı — boyut ve aralık ayarları</p>
                <p className="ui-block-desc" style={{ marginTop: 0 }}>Değişiklikler anında kaydedilir ve anasayfaya uygulanır.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, maxWidth: 900 }}>
                  {([
                    ["brandsYedekCardWidth", "Kutu genişliği (px)", "176"],
                    ["brandsYedekCardHeight", "Kutu yüksekliği (px)", "76"],
                    ["brandsYedekGap", "Kutular arası boşluk (px)", "14"],
                    ["brandsYedekPaddingY", "Kutu üst/alt iç boşluk (px)", "10"],
                    ["brandsYedekPaddingX", "Kutu sağ/sol iç boşluk (px)", "14"],
                    ["brandsYedekRadius", "Köşe yuvarlaklığı (px)", "12"],
                    ["brandsYedekSectionPadding", "Bölüm üst/alt boşluğu (px)", "44"],
                  ] as [string, string, string][]).map(([key, label, def]) => (
                    <div className="field" key={key} style={{ margin: 0, flex: '1 1 150px' }}>
                      <label className="field-label">{label}</label>
                      <input className="field-input" type="number" min={0} max={600} value={form[key] ?? def} onChange={(e) => set(key, e.target.value)} onBlur={(e) => autoSave({ [key]: e.target.value })} placeholder={def} />
                    </div>
                  ))}
                  {([
                    ["brandsYedekBg", "Kutu arka plan rengi", "#000000"],
                    ["brandsYedekBorderColor", "Kutu kenar rengi", "#958e71"],
                  ] as [string, string, string][]).map(([key, label, def]) => (
                    <div className="field" key={key} style={{ margin: 0, flex: '1 1 180px' }}>
                      <label className="field-label">{label}</label>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input type="color" value={(form[key] || def).slice(0, 7)} onChange={(e) => autoSave({ [key]: e.target.value })} style={{ width: 42, height: 38, padding: 2, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--surface)', cursor: 'pointer' }} />
                        <input className="field-input" value={form[key] ?? ""} onChange={(e) => set(key, e.target.value)} onBlur={(e) => autoSave({ [key]: e.target.value })} placeholder={def} style={{ maxWidth: 120 }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="ui-block-title" style={{ marginTop: 18 }}>Anasayfa kutularındaki 18 logo</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
                  {brandsYedekImagesList.map((img, idx) => (
                    <div key={idx} className="field" style={{ margin: 0, padding: 10, border: '1px solid var(--line)', borderRadius: 10 }}>
                      <label className="field-label">Marka {idx + 1}</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        {img ? <img src={encodeURI(img)} alt="" style={{ width: 64, height: 32, objectFit: 'contain', background: '#000', borderRadius: 6, padding: 4 }} /> : <span style={{ width: 64, height: 32, background: '#000', borderRadius: 6 }} />}
                        <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById(`yedek-brand-upload-${idx}`) as HTMLInputElement | null)?.click()}>Logo yükle</button>
                        <input id={`yedek-brand-upload-${idx}`} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => saveBrandsYedekImages(brandsYedekImagesList.map((v, i) => (i === idx ? url : v)))); e.target.value = ""; }} />
                      </div>
                      <input className="field-input" value={img} placeholder="/uploads/logo.webp" onChange={(e) => set("brandsYedekImages", JSON.stringify(brandsYedekImagesList.map((v, i) => (i === idx ? e.target.value : v))))} onBlur={(e) => saveBrandsYedekImages(brandsYedekImagesList.map((v, i) => (i === idx ? e.target.value.trim() : v)))} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="field" style={{ maxWidth: 620 }}>
                <label className="field-label">Eski marka ayarları (yedek) — tüm kutuların arka plan rengi</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <input type="color" value={(form.brandLogoBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ brandLogoBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                  <input className="field-input" value={form.brandLogoBg || ""} onChange={(e)=>set("brandLogoBg", e.target.value)} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; autoSave({ brandLogoBg: v }); }} placeholder="#FFFFFF" style={{ maxWidth: 130 }} />
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => {
                    const v = (form.brandLogoBg || "").trim();
                    const color = /^#[0-9a-fA-F]{6}$/.test(v) ? v : "#FFFFFF";
                    saveWorkBrands(workBrandsList.map((b) => ({ ...b, bg: color })));
                  }}>18 kutunun hepsine uygula</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => {
                    autoSave({ brandLogoBg: "" });
                    saveWorkBrands(workBrandsList.map((b) => ({ ...b, bg: "" })));
                  }}>Tümünü sıfırla</button>
                </div>
                <p className="field-hint">Rengi seçip “18 kutunun hepsine uygula” dersen tüm marka kartlarının arka planı tek seferde değişir. Tek tek değiştirmek için aşağıdaki kartlardan da düzenleyebilirsin.</p>
              </div>
              <p className="ui-block-title">Eski marka düzenleyicisi (yedek — anasayfada kullanılmıyor)</p>
              <p className="ui-block-desc">Yukarıdaki “Anasayfa kutularındaki 18 logo” alanını kullanın.</p>
              {workBrandsList.map((b, idx) => (
                <div key={idx} className="hero-slide-editor">
                  <div className="slide-list-row">
                    {b.image ? <img src={b.image} alt="" className="slide-list-thumb brand-list-thumb" /> : <span className="slide-list-thumb brand-list-thumb brand-list-thumb--empty">Logo yok</span>}
                    <div className="slide-list-meta"><strong>Marka {idx + 1}</strong><span>{b.main || "İsimsiz marka"}</span></div>
                    <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById(`brand-upload-${idx}`) as HTMLInputElement | null)?.click()}>{b.image ? "Logoyu değiştir" : "Logo yükle"}</button>
                    <input id={`brand-upload-${idx}`} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => saveWorkBrands(withBrand(idx, { image: url }))); e.target.value = ""; }} />
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenBrand(openBrand === idx ? null : idx)}>{openBrand === idx ? "Kapat" : "Düzenle"}</button>
                  </div>
                  {openBrand === idx ? (<>
                  <div className="field" style={{ marginBottom: 12 }}>
                    <label className="field-label">Logo resmi</label>
                    {b.image ? <img src={b.image} alt="" style={{ maxWidth: 220, maxHeight: 88, objectFit: "contain", background: "#082C47", borderRadius: 10, padding: 12, marginBottom: 8 }} /> : <p className="field-hint" style={{ marginBottom: 8 }}>Henüz logo yüklenmedi — üstteki düğmeden yükleyin; yükleyene kadar yazı görünür.</p>}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <input className="field-input" style={{ flex: 1, minWidth: 220 }} value={b.image || ""} placeholder="/uploads/logo.jpg" onChange={(e) => set("workBrands", JSON.stringify(withBrand(idx, { image: e.target.value })))} onBlur={(e) => saveWorkBrands(withBrand(idx, { image: e.target.value }))} />
                      {b.image ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveWorkBrands(withBrand(idx, { image: "" }))}>Resmi kaldır</button> : null}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 12 }}>
                    <div className="field" style={{ margin: 0 }}>
                      <label className="field-label">Canlı önizleme (bu kutu)</label>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 176, height: 76, border: '1px solid #D7DFE8', borderRadius: 12, overflow: 'hidden', padding: '10px 14px', boxShadow: '0 1px 2px rgba(15,23,42,0.04)', background: (b.bg || '#FFFFFF') }}>
                                              {b.image ? (() => {
                        const customW = (b as any).imgWidth ? (parseInt(String((b as any).imgWidth), 10) || undefined) : undefined;
                        const customH = (b as any).imgHeight ? (parseInt(String((b as any).imgHeight), 10) || undefined) : undefined;
                        const customScale = (b as any).imgScale ? (parseFloat(String((b as any).imgScale)) || undefined) : undefined;
                        const imgColor = String((b as any).imgColor || '').trim();
                        const extraScale: Record<number, number> = { 0: 1.55, 1: 1.35, 4: 1.35 };
                        const defaultShift: Record<number, { x: number; y: number }> = { 7: { x: 0, y: -4 } };
                        const sc = extraScale[idx] ?? 1;
                        const shiftX = (b as any).imgShiftX !== '' && (b as any).imgShiftX !== undefined ? (parseInt(String((b as any).imgShiftX), 10) || 0) : (defaultShift[idx]?.x ?? 0);
                        const shiftY = (b as any).imgShiftY !== '' && (b as any).imgShiftY !== undefined ? (parseInt(String((b as any).imgShiftY), 10) || 0) : (defaultShift[idx]?.y ?? 0);
                        const hasCustomSize = !!(customW || customH);
                        const finalScale = (customScale ?? (1.18 * sc));
                        const transforms = [
                          (shiftX !== 0 || shiftY !== 0) ? `translate(${shiftX}px, ${shiftY}px)` : '',
                          finalScale !== 1 ? `scale(${finalScale})` : '',
                        ].filter(Boolean).join(' ');
                        const common: any = {
                          display: 'block',
                          width: customW ?? (hasCustomSize ? 'auto' : '100%'),
                          height: customH ?? (hasCustomSize ? 'auto' : '100%'),
                          maxWidth: hasCustomSize ? 'none' : '100%',
                          maxHeight: hasCustomSize ? 'none' : '100%',
                          transform: transforms || undefined,
                        };
                        if (imgColor) {
                          return <div aria-label={b.name || 'Marka'} role="img" style={{ ...common, backgroundColor: imgColor, WebkitMaskImage: `url(${b.image})`, WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center', WebkitMaskSize: 'contain', maskImage: `url(${b.image})`, maskRepeat: 'no-repeat', maskPosition: 'center', maskSize: 'contain' } as any} />;
                        }
                        return <img src={b.image} alt={b.name || 'Marka'} style={{ ...common, objectFit: 'contain', objectPosition: 'center' }} />;
                      })() : <span style={{ fontSize: 12, color: '#64748b' }}>Logo yok</span>}
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', maxWidth: 320 }}>
                        <div className="field" style={{ margin: 0, flex: '1 1 90px' }}><label className="field-label">Genişlik (px)</label><input className="field-input" type="number" min={20} max={600} value={(b as any).imgWidth || ""} onChange={(e)=>set("workBrands", JSON.stringify(withBrand(idx, { imgWidth: e.target.value } as any)))} onBlur={(e)=>saveWorkBrands(withBrand(idx, { imgWidth: e.target.value } as any))} placeholder="Otomatik" /></div>
                        <div className="field" style={{ margin: 0, flex: '1 1 90px' }}><label className="field-label">Yükseklik (px)</label><input className="field-input" type="number" min={20} max={400} value={(b as any).imgHeight || ""} onChange={(e)=>set("workBrands", JSON.stringify(withBrand(idx, { imgHeight: e.target.value } as any)))} onBlur={(e)=>saveWorkBrands(withBrand(idx, { imgHeight: e.target.value } as any))} placeholder="Otomatik" /></div>
                        <div className="field" style={{ margin: 0, flex: '1 1 90px' }}><label className="field-label">Büyütme (ölçek)</label><input className="field-input" type="number" min={0.5} max={3} step={0.05} value={(b as any).imgScale || ""} onChange={(e)=>set("workBrands", JSON.stringify(withBrand(idx, { imgScale: e.target.value } as any)))} onBlur={(e)=>saveWorkBrands(withBrand(idx, { imgScale: e.target.value } as any))} placeholder="1.18" /></div>
                        <div className="field" style={{ margin: 0, flex: '0 0 auto' }}>
                          <label className="field-label">Arka plan</label>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <input type="color" value={(b.bg || '#FFFFFF').slice(0, 7)} onChange={(e)=>saveWorkBrands(withBrand(idx, { bg: e.target.value }))} style={{ width: 42, height: 38, padding: 2, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--surface)', cursor: 'pointer' }} />
                            <input className="field-input" value={b.bg || ''} onChange={(e)=>set('workBrands', JSON.stringify(withBrand(idx, { bg: e.target.value })))} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith('#')) v='#'+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=''; saveWorkBrands(withBrand(idx, { bg: v })); }} placeholder="#FFFFFF" style={{ width: 96 }} />
                            <button type="button" className="btn btn-ghost btn-sm" onClick={()=>saveWorkBrands(withBrand(idx, { bg: '' }))}>Sıfırla</button>
                          </div>
                        </div>
                        <div className="field" style={{ margin: 0, flex: '0 0 auto' }}>
                          <label className="field-label">Resim rengi</label>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <input type="color" value={((b as any).imgColor || '#FFFFFF').slice(0, 7)} onChange={(e)=>saveWorkBrands(withBrand(idx, { imgColor: e.target.value } as any))} style={{ width: 42, height: 38, padding: 2, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--surface)', cursor: 'pointer' }} />
                            <input className="field-input" value={(b as any).imgColor || ''} onChange={(e)=>set('workBrands', JSON.stringify(withBrand(idx, { imgColor: e.target.value } as any)))} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith('#')) v='#'+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=''; saveWorkBrands(withBrand(idx, { imgColor: v } as any)); }} placeholder="#FFFFFF" style={{ width: 96 }} />
                            <button type="button" className="btn btn-ghost btn-sm" onClick={()=>saveWorkBrands(withBrand(idx, { imgColor: '' } as any))}>Sıfırla</button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="field" style={{ margin: 0 }}>
                      <label className="field-label">Resim konumu</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '44px 44px 44px', gridTemplateRows: '44px 44px 44px', gap: 6, alignItems: 'center', justifyItems: 'center', width: 'fit-content' }}>
                        <span />
                        <button type="button" className="btn btn-outline btn-sm" style={{ width: 44, height: 44, padding: 0, fontSize: 18, lineHeight: 1 }} onClick={() => { const y = (parseInt(String((b as any).imgShiftY || "0"),10)||0) - 2; saveWorkBrands(withBrand(idx, { imgShiftY: String(y) } as any)); }} title="Yukarı">↑</button>
                        <span />
                        <button type="button" className="btn btn-outline btn-sm" style={{ width: 44, height: 44, padding: 0, fontSize: 18, lineHeight: 1 }} onClick={() => { const x = (parseInt(String((b as any).imgShiftX || "0"),10)||0) - 2; saveWorkBrands(withBrand(idx, { imgShiftX: String(x) } as any)); }} title="Sola">←</button>
                        <button type="button" className="btn btn-ghost btn-sm" style={{ width: 44, height: 44, padding: 0, fontSize: 12, lineHeight: 1, border: '1px solid var(--line)' }} onClick={() => saveWorkBrands(withBrand(idx, { imgShiftX: "", imgShiftY: "" } as any))} title="Ortala/Sıfırla">0</button>
                        <button type="button" className="btn btn-outline btn-sm" style={{ width: 44, height: 44, padding: 0, fontSize: 18, lineHeight: 1 }} onClick={() => { const x = (parseInt(String((b as any).imgShiftX || "0"),10)||0) + 2; saveWorkBrands(withBrand(idx, { imgShiftX: String(x) } as any)); }} title="Sağa">→</button>
                        <span />
                        <button type="button" className="btn btn-outline btn-sm" style={{ width: 44, height: 44, padding: 0, fontSize: 18, lineHeight: 1 }} onClick={() => { const y = (parseInt(String((b as any).imgShiftY || "0"),10)||0) + 2; saveWorkBrands(withBrand(idx, { imgShiftY: String(y) } as any)); }} title="Aşağı">↓</button>
                        <span />
                      </div>
                      <p className="field-hint" style={{ margin: '8px 0 0', textAlign: 'center' }}>X: {(b as any).imgShiftX || 0}px / Y: {(b as any).imgShiftY || 0}px</p>
                    </div>
                  </div>
                  <div className="field-grid-2">
                    <div className="field"><label className="field-label">Marka adı</label><input className="field-input" value={b.main || ""} onChange={(e) => set("workBrands", JSON.stringify(withBrand(idx, { main: e.target.value })))} onBlur={(e) => autoSave({ workBrands: JSON.stringify(withBrand(idx, { main: e.target.value })) })} /></div>
                    <div className="field"><label className="field-label">Alt yazı</label><input className="field-input" value={b.sub || ""} placeholder="Alt yazı yoksa boş bırak" onChange={(e) => set("workBrands", JSON.stringify(withBrand(idx, { sub: e.target.value })))} onBlur={(e) => autoSave({ workBrands: JSON.stringify(withBrand(idx, { sub: e.target.value })) })} /></div>
                  </div>
                  </>) : null}
                </div>
              ))}
            </div>
          </div>
        )}


        {tab === "kargo" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Çalıştığımız Kargolar</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Kargo logolarını yükleyin/düzenleyin. Silmede sadece resim kaldırılır, 6 kargo kutusu sabit kalır.</p></div></div>
            <div className="settings-body vitrin-subpanel">
              <div className="field" style={{ maxWidth: 420 }}>
                <label className="field-label">Kargo logo kutusu arka plan rengi</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <input type="color" value={(form.cargoLogoBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ cargoLogoBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                  <input className="field-input" value={form.cargoLogoBg || ""} onChange={(e)=>set("cargoLogoBg", e.target.value)} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; autoSave({ cargoLogoBg: v }); }} placeholder="#FFFFFF" style={{ maxWidth: 130 }} />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ cargoLogoBg: "" })}>Sıfırla</button>
                </div>
                <p className="field-hint">Şeffaf PNG logolar için kutu arka plan rengini buradan ayarlayın.</p>
              </div>
              <p className="ui-block-title">Kargolar (6 logo)</p>
              <p className="ui-block-desc">Her kargo için logo yükleyin. Kargo adı resim yoksa yedek olarak görünür.</p>
              {cargoBrandsList.map((b, idx) => (
                <div key={idx} className="hero-slide-editor">
                  <div className="slide-list-row">
                    {b.image ? <img src={b.image} alt="" className="slide-list-thumb brand-list-thumb" /> : <span className="slide-list-thumb brand-list-thumb brand-list-thumb--empty">Logo yok</span>}
                    <div className="slide-list-meta"><strong>Kargo {idx + 1}</strong><span>{b.name || "İsimsiz kargo"}</span></div>
                    <button type="button" className="btn btn-outline btn-sm" disabled={uploading} onClick={() => (document.getElementById(`cargo-upload-${idx}`) as HTMLInputElement | null)?.click()}>{b.image ? "Logoyu değiştir" : "Logo yükle"}</button>
                    <input id={`cargo-upload-${idx}`} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => saveCargoBrands(withCargo(idx, { image: url }))); e.target.value = ""; }} />
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenCargo(openCargo === idx ? null : idx)}>{openCargo === idx ? "Kapat" : "Düzenle"}</button>
                  </div>
                  {openCargo === idx ? (<>
                  <div className="field" style={{ marginBottom: 12 }}>
                    <label className="field-label">Logo resmi</label>
                    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap", marginBottom: 10 }}>
                      <div style={{ width: 240, height: 120, border: "1px solid var(--line)", borderRadius: 10, background: (b.bg || form.cargoLogoBg || "#FFFFFF"), display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 8 }}>
                        {b.image ? <img src={b.image} alt="" style={{ maxWidth: (b as any).imgWidth ? "none" : "100%", maxHeight: (b as any).imgHeight ? "none" : "100%", width: (b as any).imgWidth ? (String((b as any).imgWidth).match(/px|%$/) ? String((b as any).imgWidth) : String((b as any).imgWidth)+"px") : "auto", height: (b as any).imgHeight ? (String((b as any).imgHeight).match(/px|%$/) ? String((b as any).imgHeight) : String((b as any).imgHeight)+"px") : "auto", objectFit: "contain", transform: [(((b as any).imgShiftX|| (b as any).imgShiftX===0) && String((b as any).imgShiftX)!=="") || (((b as any).imgShiftY|| (b as any).imgShiftY===0) && String((b as any).imgShiftY)!=="") ? 'translate(' + (parseInt(String((b as any).imgShiftX||0),10)||0) + 'px,' + (parseInt(String((b as any).imgShiftY||0),10)||0) + 'px)' : '', (b as any).imgScale ? 'scale(' + (b as any).imgScale + ')' : ''].filter(Boolean).join(' ') || undefined, display: "block" }} /> : <span style={{ fontSize: 12, color: "#94a3b8" }}>Logo yok</span>}
                      </div>
                      <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6, maxWidth: 260 }}>
                        <strong style={{ color: "#334155" }}>Canlı önizleme</strong>
                        <div>Boyut, ölçek ve konum değişince kutudaki görünüm buradan izlenir.</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <input className="field-input" style={{ flex: 1, minWidth: 220 }} defaultValue={b.image || ""} key={'img-'+idx+'-'+(b.image||'')} placeholder="/uploads/kargo.jpg" onBlur={(e) => autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { image: e.target.value })) })} />
                      {b.image ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveCargoBrands(withCargo(idx, { image: "" }))}>Resmi kaldır</button> : null}
                    </div>
                  </div>
                  <div className="field-grid-3" style={{ marginBottom: 12 }}>
                    <div className="field"><label className="field-label">Genişlik (px)</label><input className="field-input" defaultValue={String((b as any).imgWidth || "")} key={'w-'+idx+'-'+String((b as any).imgWidth||'')} placeholder="örn. 120" onBlur={(e)=>autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { imgWidth: e.target.value } as any)) })} /></div>
                    <div className="field"><label className="field-label">Yükseklik (px)</label><input className="field-input" defaultValue={String((b as any).imgHeight || "")} key={'h-'+idx+'-'+String((b as any).imgHeight||'')} placeholder="örn. 60" onBlur={(e)=>autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { imgHeight: e.target.value } as any)) })} /></div>
                    <div className="field"><label className="field-label">Ölçek</label><input className="field-input" defaultValue={String((b as any).imgScale || "")} key={'s-'+idx+'-'+String((b as any).imgScale||'')} placeholder="örn. 1.2" onBlur={(e)=>autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { imgScale: e.target.value } as any)) })} /></div>
                  </div>
                  <div className="field-grid-2" style={{ marginBottom: 12 }}>
                    <div className="field"><label className="field-label">Yatay kaydırma (px)</label><input className="field-input" defaultValue={String((b as any).imgShiftX ?? "")} key={'x-'+idx+'-'+String((b as any).imgShiftX??'')} placeholder="0" onBlur={(e)=>autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { imgShiftX: e.target.value } as any)) })} /></div>
                    <div className="field"><label className="field-label">Dikey kaydırma (px)</label><input className="field-input" defaultValue={String((b as any).imgShiftY ?? "")} key={'y-'+idx+'-'+String((b as any).imgShiftY??'')} placeholder="0" onBlur={(e)=>autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { imgShiftY: e.target.value } as any)) })} /></div>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "34px 34px 34px", gridTemplateRows: "34px 34px 34px", gap: 4 }}>
                      <span />
                      <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Yukarı" onClick={() => { const y = (parseInt(String((b as any).imgShiftY || 0),10)||0) - 2; saveCargoBrands(withCargo(idx,{ imgShiftY: String(y) } as any)); }}>↑</button>
                      <span />
                      <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Sola" onClick={() => { const x = (parseInt(String((b as any).imgShiftX || 0),10)||0) - 2; saveCargoBrands(withCargo(idx,{ imgShiftX: String(x) } as any)); }}>←</button>
                      <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Ortala" onClick={() => saveCargoBrands(withCargo(idx,{ imgShiftX:"0", imgShiftY:"0" } as any))}>•</button>
                      <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Sağa" onClick={() => { const x = (parseInt(String((b as any).imgShiftX || 0),10)||0) + 2; saveCargoBrands(withCargo(idx,{ imgShiftX: String(x) } as any)); }}>→</button>
                      <span />
                      <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Aşağı" onClick={() => { const y = (parseInt(String((b as any).imgShiftY || 0),10)||0) + 2; saveCargoBrands(withCargo(idx,{ imgShiftY: String(y) } as any)); }}>↓</button>
                      <span />
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { const sc = parseFloat(String((b as any).imgScale || "1")) || 1; saveCargoBrands(withCargo(idx,{ imgScale: String(Math.max(0.2, +(sc - 0.1).toFixed(2))) } as any)); }}>Küçült</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { const sc = parseFloat(String((b as any).imgScale || "1")) || 1; saveCargoBrands(withCargo(idx,{ imgScale: String(Math.min(4, +(sc + 0.1).toFixed(2))) } as any)); }}>Büyüt</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveCargoBrands(withCargo(idx,{ imgShiftX:"", imgShiftY:"", imgScale:"", imgWidth:"", imgHeight:"" } as any))}>Sıfırla</button>
                    </div>
                  </div>
                  <div className="field" style={{ marginBottom: 12, maxWidth: 420 }}>
                    <label className="field-label">Bu kargonun kutu arka plan rengi</label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <input type="color" value={(b.bg || form.cargoLogoBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>saveCargoBrands(withCargo(idx, { bg: e.target.value }))} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                      <input className="field-input" defaultValue={b.bg || ""} key={'bg-'+idx+'-'+(b.bg||'')} onBlur={(e)=>{ let v=e.target.value.trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; saveCargoBrands(withCargo(idx, { bg: v })); }} placeholder="#FFFFFF (boş = genel renk)" style={{ maxWidth: 180 }} />
                      {b.bg ? <button type="button" className="btn btn-ghost btn-sm" onClick={()=>saveCargoBrands(withCargo(idx, { bg: "" }))}>Sıfırla</button> : null}
                    </div>
                  </div>
                  <div className="field-grid-2" style={{ marginBottom: 0 }}>
                    <div className="field"><label className="field-label">Kargo adı</label><input className="field-input" defaultValue={b.name || ""} key={'n-'+idx+'-'+(b.name||'')} onBlur={(e) => autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { name: e.target.value })) })} /></div>
                    <div className="field"><label className="field-label">Link (tıklanınca açılsın)</label><input className="field-input" defaultValue={String((b as any).url || (b as any).href || "")} key={'u-'+idx+'-'+String((b as any).url||(b as any).href||'')} placeholder="https://..." onBlur={(e) => autoSave({ cargoBrands: JSON.stringify(withCargo(idx, { url: e.target.value, href: e.target.value } as any)) })} /></div>
                  </div>
                  </>) : null}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "kayanserit" && (() => {
          const items = (() => { try { const v = JSON.parse(form.tickerItems || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } })();
          const saveItems = (next: any[]) => { const val = JSON.stringify(next); set("tickerItems", val); autoSave({ tickerItems: val }); };
          const upd = (i: number, patch: any) => saveItems(items.map((x: any, idx: number) => idx === i ? { ...x, ...patch } : x));
          const add = () => saveItems([...items, { text: "Yeni metin", href: "", image: "" }]);
          const del = (i: number) => saveItems(items.filter((_: any, idx: number) => idx !== i));
          return (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Kayan Şerit</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Üstteki kayan yazı/ürün şeridini buradan yönetin.</p></div></div>
            <div className="settings-body" style={{ borderTop: "1px solid var(--line)" }}>
              <label className="toggle-row"><div><p className="toggle-label">Kayan şerit aktif</p><p className="toggle-desc">Kapalıysa şerit görünmez.</p></div><input type="checkbox" checked={(form.tickerEnabled ?? "1") !== "0"} onChange={(e) => autoSave({ tickerEnabled: e.target.checked ? "1" : "0" })} /></label>
              <label className="toggle-row"><div><p className="toggle-label">Kaydırma aktif</p><p className="toggle-desc">Açıkken 1 ürün/öğe olsa bile şerit kayar. Kapalıysa sabit durur.</p></div><input type="checkbox" checked={(form.tickerScrollEnabled ?? "1") !== "0"} onChange={(e) => autoSave({ tickerScrollEnabled: e.target.checked ? "1" : "0" })} /></label>
              <div className="field" style={{ maxWidth: 260 }}><label className="field-label">Kaç tane gözüksün (tekrar)</label><input className="field-input" type="number" min={0} max={20} value={form.tickerRepeatCount ?? "1"} onChange={(e)=>set("tickerRepeatCount", e.target.value)} onBlur={(e)=>{ const raw=e.target.value; if(raw===''){ autoSave({ tickerRepeatCount: "1" }); return; } const n=parseInt(raw,10); const v=Number.isFinite(n)?Math.min(20,Math.max(0,n)):1; autoSave({ tickerRepeatCount: String(v) }); }} /><p className="field-hint">Özel modda: 1 ürün girip 5 yazarsan 5 tane görünür/kayar.</p></div>
              <div className="field-grid-2">
                <div className="field"><label className="field-label">İçerik modu</label>
                  <select className="field-select" value={form.tickerMode || "products"} onChange={(e)=>autoSave({ tickerMode: e.target.value })}>
                    <option value="products">Tüm ürünlerden otomatik</option>
                    <option value="custom">Seçtiğim ürünler / kendi yazılarım</option>
                  </select>
                  <p className="field-hint">Otomatik mod tüm ürünleri kaydırır. Diğer modda ürün listesinden seçebilir veya kendi yazı/logo/link ekleyebilirsiniz.</p>
                </div>
                <div className="field"><label className="field-label">Hız (saniye)</label><input className="field-input" type="number" min={0} max={120} value={form.tickerSpeed ?? "28"} onChange={(e)=>set("tickerSpeed", e.target.value)} onBlur={(e)=>{ const raw=e.target.value; if(raw===''){ autoSave({ tickerSpeed: "28" }); return; } const n=parseInt(raw,10); const v=Number.isFinite(n)?Math.min(120,Math.max(0,n)):28; autoSave({ tickerSpeed: String(v) }); }} /><p className="field-hint">Küçük sayı = hızlı, büyük sayı = yavaş.</p></div>
              </div>
              <div className="field-grid-3">
                <div className="field"><label className="field-label">Arka plan rengi</label><div style={{ display:"flex", gap:8, alignItems:"center" }}><input className="field-input" type="color" value={/^#[0-9a-fA-F]{6}$/.test(form.tickerBg||"") ? (form.tickerBg as string) : "#ffffff"} onChange={(e)=>autoSave({ tickerBg: e.target.value })} style={{ width:52, minWidth:52, padding:4 }} /><input className="field-input" type="text" value={form.tickerBg || "#FFFFFF"} onChange={(e)=>autoSave({ tickerBg: e.target.value })} placeholder="#FFFFFF" maxLength={20} style={{ flex:1 }} /></div></div>
                <div className="field"><label className="field-label">Yazı rengi</label><div style={{ display:"flex", gap:8, alignItems:"center" }}><input className="field-input" type="color" value={/^#[0-9a-fA-F]{6}$/.test(form.tickerTextColor||"") ? (form.tickerTextColor as string) : "#000000"} onChange={(e)=>autoSave({ tickerTextColor: e.target.value })} style={{ width:52, minWidth:52, padding:4 }} /><input className="field-input" type="text" value={form.tickerTextColor || "#000000"} onChange={(e)=>autoSave({ tickerTextColor: e.target.value })} placeholder="#000000" maxLength={20} style={{ flex:1 }} /></div></div>
                <div className="field"><label className="field-label">Nokta rengi</label><div style={{ display:"flex", gap:8, alignItems:"center" }}><input className="field-input" type="color" value={/^#[0-9a-fA-F]{6}$/.test(form.tickerDotColor||"") ? (form.tickerDotColor as string) : "#005099"} onChange={(e)=>autoSave({ tickerDotColor: e.target.value })} style={{ width:52, minWidth:52, padding:4 }} /><input className="field-input" type="text" value={form.tickerDotColor || "#005099"} onChange={(e)=>autoSave({ tickerDotColor: e.target.value })} placeholder="#005099" maxLength={20} style={{ flex:1 }} /></div></div>
              </div>
              <div className="field-grid-2">
                <div className="field" style={{ maxWidth: 260 }}><label className="field-label">Yazı boyutu (px)</label><input className="field-input" type="number" min={0} max={80} value={form.tickerFontSize ?? "19"} onChange={(e)=>set("tickerFontSize", e.target.value)} onBlur={(e)=>{ const raw=e.target.value; if(raw===''){ autoSave({ tickerFontSize: "19" }); return; } const n=parseInt(raw,10); const v=Number.isFinite(n)?Math.min(80,Math.max(0,n)):19; autoSave({ tickerFontSize: String(v) }); }} /></div>
                <div className="field" style={{ maxWidth: 260 }}><label className="field-label">Resim / logo boyutu (px)</label><input className="field-input" type="number" min={0} max={200} value={form.tickerLogoHeight ?? "28"} onChange={(e)=>set("tickerLogoHeight", e.target.value)} onBlur={(e)=>{ const raw=e.target.value; if(raw===''){ autoSave({ tickerLogoHeight: "28" }); return; } const n=parseInt(raw,10); const v=Number.isFinite(n)?Math.min(200,Math.max(0,n)):28; autoSave({ tickerLogoHeight: String(v) }); }} /><p className="field-hint">Şeritteki resim/logonun yüksekliği. Genişlik orantılı ayarlanır.</p></div>
              </div>

              {(form.tickerMode || "products") === "custom" && (
                <div className="ui-subblock">
                  <p className="ui-subblock-title">Şerit öğeleri</p>
                  <p className="ui-block-desc" style={{ marginBottom: 10 }}>Ürün listesinden seçip ekleyin veya kendi yazı/logo/link öğenizi ekleyin.</p>
                  <div className="field" style={{ maxWidth: 620, marginBottom: 12 }}>
                    <label className="field-label">Ürün listesinden ekle</label>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <select className="field-select" id="ticker-product-pick" defaultValue="" style={{ minWidth: 260 }}>
                        <option value="">Ürün seçin...</option>
                        {tickerProducts.map((p:any)=> <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <button type="button" className="btn btn-outline btn-sm" onClick={()=>{ const el=document.getElementById('ticker-product-pick') as HTMLSelectElement|null; const id=el?.value; const p=tickerProducts.find((x:any)=>x.id===id); if(p){ saveItems([...items, { type:'product', text:p.name, href:p.slug?`/urun/${p.slug}`:'/urunler', image:p.image||'', productId:p.id }]); } if(el) el.value=''; }}>Ürünü ekle</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={add}>+ Kendi yazımı ekle</button>
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 10 }}>
                    {items.map((it: any, i: number) => (
                      <div key={i} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 12, display: "grid", gap: 8, background: "transparent" }}>
                        <div className="field-grid-3">
                          <div className="field"><label className="field-label">Yazı</label><input className="field-input" value={it.text || ""} onChange={(e)=>upd(i,{text:e.target.value})} placeholder="Örn: SHIMA YEDEK PARÇA" /></div>
                          <div className="field"><label className="field-label">Link (tıklanınca)</label><input className="field-input" value={it.href || ""} onChange={(e)=>upd(i,{href:e.target.value})} placeholder="/urunler veya /urun/slug" /></div>
                          <div className="field"><label className="field-label">Logo/Resim URL (opsiyonel)</label><input className="field-input" value={it.image || ""} onChange={(e)=>upd(i,{image:e.target.value})} placeholder="/uploads/..." /></div>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>Resim yükle<input type="file" accept="image/*" hidden onChange={async (e)=>{ const f=e.target.files?.[0]; e.target.value=""; if(!f) return; const fd=new FormData(); fd.append("file", f); const res=await fetch("/api/upload",{method:"POST",body:fd}); const data=await res.json().catch(()=>({})); if(res.ok && data.imageUrl) upd(i,{image:data.imageUrl}); }} /></label>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={()=>del(i)}>Sil</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ); })()}



        {tab === "haremaltin" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Harem Altın / Piyasa Şeridi</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Anasayfadaki piyasa fiyatları kutusunun görünümünü buradan ayarlayın.</p></div></div>
            <div className="settings-body">
              <div className="field-grid-2">
                <div className="field">
                  <label className="field-label">Arka plan rengi</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.marketStripBg || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ marketStripBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.marketStripBg || ""} onChange={(e)=>set("marketStripBg", e.target.value)} onBlur={(e)=>autoSave({ marketStripBg: e.target.value.trim() })} placeholder="rgba(0, 80, 153, 0.3)" style={{ maxWidth: 220 }} />
                  </div>
                  <p className="field-hint">Hex (#b28a3a) veya rgba(...) yazabilirsiniz.</p>
                </div>
                <div className="field">
                  <label className="field-label">Yazı rengi (HAREM ALTIN / Canlı)</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.marketStripTextColor || "#164965").slice(0, 7)} onChange={(e)=>autoSave({ marketStripTextColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.marketStripTextColor || ""} onChange={(e)=>set("marketStripTextColor", e.target.value)} onBlur={(e)=>autoSave({ marketStripTextColor: e.target.value.trim() })} placeholder="#164965" style={{ maxWidth: 160 }} />
                  </div>
                </div>
              </div>
              <div className="field-grid-3" style={{ marginTop: 12 }}>
                <div className="field">
                  <label className="field-label">Sol yazı</label>
                  <input className="field-input" value={form.marketStripHaremText || ""} onChange={(e)=>set("marketStripHaremText", e.target.value)} onBlur={(e)=>autoSave({ marketStripHaremText: e.target.value })} placeholder="HAREM" />
                </div>
                <div className="field">
                  <label className="field-label">Sağ yazı</label>
                  <input className="field-input" value={form.marketStripAltinText || ""} onChange={(e)=>set("marketStripAltinText", e.target.value)} onBlur={(e)=>autoSave({ marketStripAltinText: e.target.value })} placeholder="ALTIN" />
                </div>
                <div className="field">
                  <label className="field-label">Yazı boyutu (px)</label>
                  <input className="field-input" type="number" min={12} max={80} value={form.marketStripFontSize || "30"} onChange={(e)=>autoSave({ marketStripFontSize: e.target.value })} onBlur={(e)=>{const v=Math.min(80,Math.max(12,parseInt(e.target.value,10)||30)); autoSave({ marketStripFontSize: String(v) });}} />
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "sepet" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Sepet / Favoriler</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Mini sepet çekmecesi, sepet sayfası ve favoriler sayfası arka plan renklerini buradan ayarlayın.</p></div></div>
            <div className="settings-body">
              <div className="field-grid-3">
                <div className="field">
                  <label className="field-label">Mini sepet (çekmece) arka planı</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.cartDrawerBg || "#EAE6DC").slice(0, 7)} onChange={(e)=>autoSave({ cartDrawerBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.cartDrawerBg || ""} onChange={(e)=>set("cartDrawerBg", e.target.value)} onBlur={(e)=>autoSave({ cartDrawerBg: e.target.value.trim() })} placeholder="#EAE6DC" style={{ maxWidth: 160 }} />
                  </div>
                  <p className="field-hint">Sağdan açılan sepet kutusunun arka planı.</p>
                </div>
                <div className="field">
                  <label className="field-label">Sepet sayfası arka planı</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.cartPageBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ cartPageBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.cartPageBg || ""} onChange={(e)=>set("cartPageBg", e.target.value)} onBlur={(e)=>autoSave({ cartPageBg: e.target.value.trim() })} placeholder="#FFFFFF" style={{ maxWidth: 160 }} />
                  </div>
                  <p className="field-hint">/sepet sayfasının arka planı.</p>
                </div>
                <div className="field">
                  <label className="field-label">Favoriler sayfası arka planı</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.favoritesPageBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ favoritesPageBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.favoritesPageBg || ""} onChange={(e)=>set("favoritesPageBg", e.target.value)} onBlur={(e)=>autoSave({ favoritesPageBg: e.target.value.trim() })} placeholder="#FFFFFF" style={{ maxWidth: 160 }} />
                  </div>
                  <p className="field-hint">/favoriler sayfasının arka planı.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "maintenance" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Bakım Modu</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Siteyi bakıma alırsınız. Ziyaretçiler bakım ekranını görür; admin paneli çalışmaya devam eder.</p></div></div>
            <div className="settings-body">
              <div className="field-grid-2">
                <div className="field">
                  <label className="field-label">Bakım modu</label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <button type="button" className={"btn " + (form.maintenanceEnabled === "1" ? "btn-primary" : "btn-outline")} onClick={() => autoSave({ maintenanceEnabled: form.maintenanceEnabled === "1" ? "0" : "1" })}>
                      {form.maintenanceEnabled === "1" ? "Açık (bakımda)" : "Kapalı (site yayında)"}
                    </button>
                    <span style={{ fontSize: 13, color: form.maintenanceEnabled === "1" ? "#b45309" : "#16a34a", fontWeight: 600 }}>
                      {form.maintenanceEnabled === "1" ? "Ziyaretçiler bakım ekranını görür" : "Site normal açık"}
                    </span>
                  </div>
                  <p className="field-hint">Aç/kapat tek tıkla uygulanır.</p>
                </div>
                <div className="field">
                  <label className="field-label">Geri sayım göster</label>
                  <button type="button" className={"btn " + ((form.maintenanceShowCountdown ?? "1") !== "0" ? "btn-primary" : "btn-outline")} onClick={() => autoSave({ maintenanceShowCountdown: (form.maintenanceShowCountdown ?? "1") !== "0" ? "0" : "1" })}>
                    {(form.maintenanceShowCountdown ?? "1") !== "0" ? "Açık" : "Kapalı"}
                  </button>
                </div>
              </div>

              <div className="field-grid-2" style={{ marginTop: 12 }}>
                <div className="field">
                  <label className="field-label">Bitiş / açılış zamanı (geri sayım hedefi)</label>
                  <input className="field-input" type="datetime-local" value={(form.maintenanceUntil || "").slice(0,16)} onChange={(e)=>{ const v = e.target.value; set("maintenanceUntil", v); if (!v || v.length >= 16) autoSave({ maintenanceUntil: v }); }} onBlur={(e)=>autoSave({ maintenanceUntil: e.target.value })} />
                  <MaintenanceCountdownPreview until={form.maintenanceUntil} />
                  <p className="field-hint">Seçtiğiniz tarih ve saate göre gün/saat/dakika/saniye otomatik hesaplanır. Süre dolduğunda 00:00:00:00 görünür (bakım modunu kapatana kadar ekran açık kalır).</p>
                </div>
                <div className="field">
                  <label className="field-label">İlerleme yüzdesi (%)</label>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <input className="field-input" type="number" min={0} max={100} value={form.maintenanceProgress ?? "82"} onChange={(e)=>set("maintenanceProgress", e.target.value)} onBlur={(e)=>{ const n=Math.max(0,Math.min(100, Number(e.target.value))); autoSave({ maintenanceProgress: String(Number.isFinite(n)?n:82) }); }} />
                    <span style={{ fontSize:13, color:"#64748b", minWidth:42 }}>%{form.maintenanceProgress ?? "82"}</span>
                  </div>
                </div>
              </div>

              <div className="field" style={{ marginTop: 12 }}>
                <label className="field-label">Bakım mesajı</label>
                <textarea className="field-input" rows={3} value={form.maintenanceMessage || ""} onChange={(e)=>set("maintenanceMessage", e.target.value)} onBlur={(e)=>autoSave({ maintenanceMessage: e.target.value })} placeholder="Sitemiz şu anda bakımda..." />
              </div>

              <div className="ui-subblock" style={{ marginTop: 14 }}>
                <p className="ui-subblock-title">\u0130leti\u015fim (bak\u0131m ekran\u0131nda g\u00f6r\u00fcn\u00fcr)</p>
                <div className="field-grid-2">
                  <div className="field"><label className="field-label">Telefon (görünen)</label><input className="field-input" value={form.maintenancePhoneDisplay || ""} onChange={(e)=>set("maintenancePhoneDisplay", e.target.value)} onBlur={(e)=>autoSave({ maintenancePhoneDisplay: e.target.value })} placeholder="+90 532 686 11 43" /></div>
                  <div className="field"><label className="field-label">Telefon (arama linki)</label><input className="field-input" value={form.maintenancePhoneLink || ""} onChange={(e)=>set("maintenancePhoneLink", e.target.value)} onBlur={(e)=>autoSave({ maintenancePhoneLink: e.target.value })} placeholder="+905326861143" /></div>
                </div>
                <div className="field-grid-2" style={{ marginTop: 10 }}>
                  <div className="field"><label className="field-label">E-posta</label><input className="field-input" value={form.maintenanceEmail || ""} onChange={(e)=>set("maintenanceEmail", e.target.value)} onBlur={(e)=>autoSave({ maintenanceEmail: e.target.value })} placeholder="info@nezihmakina.com" /></div>
                  <div className="field"><label className="field-label">WhatsApp sipari? linki</label><input className="field-input" value={form.maintenanceWhatsapp || ""} onChange={(e)=>set("maintenanceWhatsapp", e.target.value)} onBlur={(e)=>autoSave({ maintenanceWhatsapp: e.target.value })} placeholder="https://wa.me/905..." /></div>
                </div>
                <div className="field" style={{ marginTop: 10 }}>
                  <label className="field-label">WhatsApp katalog linki</label>
                  <input className="field-input" value={form.maintenanceCatalog || ""} onChange={(e)=>set("maintenanceCatalog", e.target.value)} onBlur={(e)=>autoSave({ maintenanceCatalog: e.target.value })} placeholder="https://wa.me/c/905..." />
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "anaekran" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Ana Ekran</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Anasayfadaki slayt, marka kartları ve alt not kutusunu buradan ayarlayın. Değişiklikler aşağıdaki önizlemede anlık görünür.</p></div></div>
            <div className="settings-body">
              <div style={{ marginBottom: 18, border: "1px solid var(--line)", borderRadius: 12, padding: 14, background: "#FAFBFC" }}>
                                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, flexWrap:"wrap", marginBottom: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>Canlı önizleme</div>
                  <button type="button" className="btn secondary small" onClick={()=>setPreviewKey(k=>k+1)}>Gerçek site önizlemeyi yenile</button>
                </div>
                <div style={{ marginBottom: 12, border: "1px solid #d9e2ec", borderRadius: 10, overflow: "hidden", background: "#fff" }}>
                  <div style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700, borderBottom: "1px solid #e5e7eb", background: "#f8fafc" }}>Gerçek Site Önizleme (kayıttan sonra yenile)</div>
                  <iframe key={previewKey} src="/" title="Ana sayfa önizleme" style={{ width: "100%", height: 520, border: 0, display: "block", background: "#fff" }} />
                </div>
                <div style={{ display: "grid", gap: 12 }}>
                  <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid #d9e2ec" }}>
                    <div style={{ background: form.heroSliderBg || "#005099", color: "#fff", padding: "22px 18px", minHeight: 90, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
                      <div>
                        <div style={{ fontSize: 10, opacity: .8, letterSpacing: ".08em", fontWeight: 700 }}>SLAYT ÖNİZLEME</div>
                        <div style={{ fontSize: 20, fontWeight: 800, marginTop: 6 }}>Örnek Slayt Başlığı</div>
                        <div style={{ fontSize: 12, opacity: .9, marginTop: 4 }}>Arka plan rengi anlık değişir.</div>
                      </div>
                      <div style={{ width: 90, height: 56, borderRadius: 8, background: "rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.2)" }} />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10 }}>
                    {([
                      { label: "Shıma", prefix: "heroCardShima", defImg: "/uploads/stoll-card-3.jpg?v=2", defScale: "2.3", defX: "0", defY: "0" },
                      { label: "Stoll", prefix: "heroCardStoll", defImg: "/uploads/shima-card-3.jpg?v=2", defScale: "2", defX: "0", defY: "4" },
                    ] as const).map((c) => {
                      const img = String(form[(c.prefix+"Image") as keyof typeof form] || "") || c.defImg;
                      const bg = String(form[(c.prefix+"Bg") as keyof typeof form] ?? "#005099");
                      const scale = String(form[(c.prefix+"Scale") as keyof typeof form] || c.defScale);
                      const ox = String(form[(c.prefix+"OffsetX") as keyof typeof form] || c.defX);
                      const oy = String(form[(c.prefix+"OffsetY") as keyof typeof form] || c.defY);
                      const filter = String(form[(c.prefix+"Filter") as keyof typeof form] || "none");
                      const bodyBgRaw = form[(c.prefix+"BodyBg") as keyof typeof form];
                      const bodyBg = bodyBgRaw !== undefined && bodyBgRaw !== "" ? String(bodyBgRaw) : (String(form.heroBrandCardsBodyBg || "") || "#005099");
                      const btnText = String(form[(c.prefix+"BtnText") as keyof typeof form] || "") || (c.label === "Shıma" ? "Shıma Seıkı Parçalarını Gör →" : "Stoll Parçalarını Gör →");
                      const btnColor = String(form[(c.prefix+"BtnColor") as keyof typeof form] || "#111827");
                      const btnBg = String(form[(c.prefix+"BtnBg") as keyof typeof form] ?? "#FFFFFF");
                      return (
                        <div key={c.label} style={{ border: "1px solid #B3D0EA", borderRadius: 4, overflow:"hidden", background:"#fff" }}>
                          <div style={{ background: bg || "transparent", aspectRatio: "16 / 4.2", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", padding: 6 }}>
                            <img src={img} alt={c.label} style={{ width:"100%", height:"100%", objectFit:"contain", transform: `translate(${Number(ox)||0}%, ${Number(oy)||0}%) scale(${Number(scale)||1})`, filter: filter === "none" ? undefined : filter }} />
                          </div>
                          <div style={{ background: bodyBg || "transparent", padding: "8px 10px" }}>
                            {String(form[(c.prefix + "BodyImage") as keyof typeof form] || "") ? <img src={String(form[(c.prefix + "BodyImage") as keyof typeof form] || "")} alt="" style={{ maxWidth:"100%", maxHeight:48, objectFit:"contain", display:"block", margin:"0 auto 6px" }} /> : null}
                            <div style={{ background: btnBg || "transparent", color: btnColor, borderRadius: 8, padding: "10px 8px", textAlign:"center", fontWeight: 800, fontSize: 12, border: "1px solid rgba(0,0,0,0.06)" }}>{btnText}</div>
                            <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginTop:8 }}>
                              <label style={{ fontSize:11, color:"var(--muted)" }}>Buton rengi</label>
                              <input type="color" value={(String(form[(c.prefix+"BtnBg") as keyof typeof form] || "#FFFFFF")).slice(0,7)} onChange={(e)=>autoSave({ [(c.prefix+"BtnBg")]: e.target.value } as any)} style={{ width:32, height:28, padding:1, border:"1px solid var(--line)", borderRadius:6 }} />
                              <input className="field-input" value={String(form[(c.prefix+"BtnBg") as keyof typeof form] ?? "#FFFFFF")} onChange={(e)=>autoSave({ [(c.prefix+"BtnBg")]: e.target.value } as any)} placeholder="#FFFFFF" style={{ width:92, padding:"4px 6px", fontSize:11 }} />
                              <label style={{ fontSize:11, color:"var(--muted)" }}>Yazı rengi</label>
                              <input type="color" value={(String(form[(c.prefix+"BtnColor") as keyof typeof form] || "#111827")).slice(0,7)} onChange={(e)=>autoSave({ [(c.prefix+"BtnColor")]: e.target.value } as any)} style={{ width:32, height:28, padding:1, border:"1px solid var(--line)", borderRadius:6 }} />
                              <input className="field-input" value={String(form[(c.prefix+"BtnColor") as keyof typeof form] ?? "#111827")} onChange={(e)=>autoSave({ [(c.prefix+"BtnColor")]: e.target.value } as any)} placeholder="#111827" style={{ width:92, padding:"4px 6px", fontSize:11 }} />
                              <label style={{ fontSize:11, color:"var(--muted)" }}>Alt alan rengi</label>
                              <input type="color" value={(bodyBg || "#005099").slice(0,7)} onChange={(e)=>autoSave({ [(c.prefix+"BodyBg")]: e.target.value } as any)} style={{ width:32, height:28, padding:1, border:"1px solid var(--line)", borderRadius:6 }} />
                              <input className="field-input" value={String(form[(c.prefix+"BodyBg") as keyof typeof form] ?? "#005099")} onChange={(e)=>autoSave({ [(c.prefix+"BodyBg")]: e.target.value } as any)} placeholder="#005099" style={{ width:92, padding:"4px 6px", fontSize:11 }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ background: form.brandNoteBoxBg || "#005099", borderRadius: 10, padding: "14px 16px", display:"flex", gap: 10, alignItems:"center", justifyContent:"space-between", flexWrap:"wrap" }}>
                    <span style={{ background: form.brandNoteBtnBg || "#FFFFFF", color: form.brandNoteBtnColor || "#005099", padding: "10px 14px", borderRadius: 8, fontWeight: 700, fontSize: 12 }}>SHIMA Makineleri Gör</span>
                    <span style={{ color: "rgba(255,255,255,0.92)", fontSize: 11, fontWeight: 700, textAlign:"center", flex: 1, minWidth: 120 }}>TÜM SHIMA SEIKI VE STOLL... İLETİŞİME GEÇİNİZ</span>
                    <span style={{ background: form.brandNoteBtnBg || "#FFFFFF", color: form.brandNoteBtnColor || "#005099", padding: "10px 14px", borderRadius: 8, fontWeight: 700, fontSize: 12 }}>STOLL Makineleri Gör</span>
                  </div>
                </div>
              </div>
              <div className="field-grid-3">
                <div className="field">
                  <label className="field-label">Slayt arka plan rengi</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.heroSliderBg || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ heroSliderBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.heroSliderBg || ""} onChange={(e)=>set("heroSliderBg", e.target.value)} onBlur={(e)=>autoSave({ heroSliderBg: e.target.value.trim() })} placeholder="#005099" style={{ maxWidth: 160 }} />
                  </div>
                  <p className="field-hint">Üstteki büyük slayt alanı.</p>
                </div>
                <div className="field">
                  <label className="field-label">Alt not kutusu arka planı</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.brandNoteBoxBg || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ brandNoteBoxBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.brandNoteBoxBg || ""} onChange={(e)=>set("brandNoteBoxBg", e.target.value)} onBlur={(e)=>autoSave({ brandNoteBoxBg: e.target.value.trim() })} placeholder="#005099" style={{ maxWidth: 160 }} />
                  </div>
                  <p className="field-hint">Slayt altındaki mavi bilgi/not kutusu.</p>
                </div>
                <div className="field">
                  <label className="field-label">Not kutusu buton arka planı</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.brandNoteBtnBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ brandNoteBtnBg: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.brandNoteBtnBg || ""} onChange={(e)=>set("brandNoteBtnBg", e.target.value)} onBlur={(e)=>autoSave({ brandNoteBtnBg: e.target.value.trim() })} placeholder="#FFFFFF" style={{ maxWidth: 160 }} />
                  </div>
                  <p className="field-hint">"SHIMA / STOLL Makineleri Gör" butonları.</p>
                </div>
                <div className="field">
                  <label className="field-label">Not kutusu buton yazı rengi</label>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <input type="color" value={(form.brandNoteBtnColor || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ brandNoteBtnColor: e.target.value })} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                    <input className="field-input" value={form.brandNoteBtnColor || ""} onChange={(e)=>set("brandNoteBtnColor", e.target.value)} onBlur={(e)=>autoSave({ brandNoteBtnColor: e.target.value.trim() })} placeholder="#005099" style={{ maxWidth: 160 }} />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 18 }}>
                <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 700 }}>Makina Tanıtım (Ana Sayfa 2&apos;li)</h3>
                <p className="ui-block-desc" style={{ marginTop: 0 }}>Ana sayfadaki SHIMA / STOLL makina tanıtım resimlerini, konumunu, döndürmesini, büyüklüğünü ve buton yazılarını buradan ayarlayın.</p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
                  <div className="field">
                    <label className="field-label">Bölüm arka planı</label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input type="color" value={((form as any).promoSectionBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ promoSectionBg: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                      <input className="field-input" value={(form as any).promoSectionBg || ""} onChange={(e)=>set("promoSectionBg" as any, e.target.value)} onBlur={(e)=>autoSave({ promoSectionBg: e.target.value.trim() } as any)} placeholder="#FFFFFF" />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">Buton arka planı</label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input type="color" value={((form as any).promoBtnBg || "#0b2659").slice(0, 7)} onChange={(e)=>autoSave({ promoBtnBg: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                      <input className="field-input" value={(form as any).promoBtnBg || ""} onChange={(e)=>set("promoBtnBg" as any, e.target.value)} onBlur={(e)=>autoSave({ promoBtnBg: e.target.value.trim() } as any)} placeholder="#0b2659" />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">Buton yazı rengi</label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input type="color" value={((form as any).promoBtnColor || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ promoBtnColor: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                      <input className="field-input" value={(form as any).promoBtnColor || ""} onChange={(e)=>set("promoBtnColor" as any, e.target.value)} onBlur={(e)=>autoSave({ promoBtnColor: e.target.value.trim() } as any)} placeholder="#FFFFFF" />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">Buton yazı boyutu (px)</label>
                    <input className="field-input" type="number" min={10} max={40} value={(form as any).promoBtnFontSize || "16"} onChange={(e)=>set("promoBtnFontSize" as any, e.target.value)} onBlur={(e)=>autoSave({ promoBtnFontSize: e.target.value } as any)} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
                  {([
                    { key: "Shıma", label: "SHIMA Tanıtım Kartı", prefix: "promoShima", defImg: "/uploads/promo-shima.png", defBtn: "İKİNCİ EL MAKİNA LİSTESİ" },
                    { key: "Stoll", label: "STOLL Tanıtım Kartı", prefix: "promoStoll", defImg: "/uploads/promo-stoll.png", defBtn: "İKİNCİ EL MAKİNA LİSTESİ" },
                  ] as const).map((c) => {
                    const imgKey = (c.prefix + "Image") as keyof typeof form;
                    const bgKey = (c.prefix + "Bg") as keyof typeof form;
                    const scaleKey = (c.prefix + "Scale") as keyof typeof form;
                    const xKey = (c.prefix + "X") as keyof typeof form;
                    const yKey = (c.prefix + "Y") as keyof typeof form;
                    const rKey = (c.prefix + "Rotate") as keyof typeof form;
                    const btnKey = (c.prefix + "BtnText") as keyof typeof form;
                    const imgVal = String(form[imgKey] || "");
                    const bgVal = String(form[bgKey] || "#FFFFFF");
                    const scaleVal = String(form[scaleKey] || "1");
                    const xVal = String(form[xKey] || "0");
                    const yVal = String(form[yKey] || "0");
                    const rVal = String(form[rKey] || "0");
                    const btnVal = String(form[btnKey] || c.defBtn);
                    const imgSrc = imgVal || c.defImg;
                    return (
                      <div key={c.key} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 14, background: "var(--surface)" }}>
                        <div style={{ fontWeight: 700, marginBottom: 10 }}>{c.label}</div>
                        <div style={{ border: "1px solid #dbe3ea", borderRadius: 10, background: bgVal || "#FFFFFF", minHeight: 220, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", marginBottom: 10 }}>
                          <img src={imgSrc} alt={c.label} style={{ width: "100%", maxHeight: 280, objectFit: "contain", transform: `translate(${Number(xVal)||0}px, ${Number(yVal)||0}px) scale(${Number(scaleVal)||1}) rotate(${Number(rVal)||0}deg)`, transformOrigin: "center center", display: "block" }} />
                        </div>
                        <div className="field" style={{ marginBottom: 10 }}>
                          <label className="field-label">Resim</label>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <input id={`promo-upload-${c.key}`} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => autoSave({ [imgKey]: url } as any)); e.target.value = ""; }} />
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => document.getElementById(`promo-upload-${c.key}`)?.click()}>Resim Yükle</button>
                            {imgVal ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => autoSave({ [imgKey]: "" } as any)}>Kaldır</button> : null}
                          </div>
                          <input className="field-input" style={{ marginTop: 8 }} value={imgVal} onChange={(e)=>set(imgKey, e.target.value)} onBlur={(e)=>autoSave({ [imgKey]: e.target.value.trim() } as any)} placeholder={c.defImg} />
                        </div>
                        <div className="field" style={{ marginBottom: 10 }}>
                          <label className="field-label">Buton yazısı</label>
                          <input className="field-input" value={btnVal} onChange={(e)=>set(btnKey, e.target.value)} onBlur={(e)=>autoSave({ [btnKey]: e.target.value } as any)} placeholder={c.defBtn} />
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                          <div className="field">
                            <label className="field-label">Büyüt / Küçült (scale)</label>
                            <input className="field-input" type="number" step="0.05" min="0.2" max="3" value={scaleVal} onChange={(e)=>set(scaleKey, e.target.value)} onBlur={(e)=>autoSave({ [scaleKey]: e.target.value } as any)} />
                          </div>
                          <div className="field">
                            <label className="field-label">Döndür (derece)</label>
                            <div style={{ display: "flex", gap: 8 }}>
                              <input className="field-input" type="number" step="1" min="-180" max="180" value={rVal} onChange={(e)=>set(rKey, e.target.value)} onBlur={(e)=>autoSave({ [rKey]: e.target.value } as any)} />
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { const next = String(((Number(rVal)||0) + 90) % 360); autoSave({ [rKey]: next } as any); }}>90°</button>
                            </div>
                          </div>
                          <div className="field">
                            <label className="field-label">Sola / Sağa (px)</label>
                            <input className="field-input" type="number" step="1" min="-300" max="300" value={xVal} onChange={(e)=>set(xKey, e.target.value)} onBlur={(e)=>autoSave({ [xKey]: e.target.value } as any)} />
                          </div>
                          <div className="field">
                            <label className="field-label">Yukarı / Aşağı (px)</label>
                            <input className="field-input" type="number" step="1" min="-300" max="300" value={yVal} onChange={(e)=>set(yKey, e.target.value)} onBlur={(e)=>autoSave({ [yKey]: e.target.value } as any)} />
                          </div>
                        </div>
                        <div className="field" style={{ marginTop: 10 }}>
                          <label className="field-label">Kart arka planı</label>
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <input type="color" value={(bgVal || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ [bgKey]: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                            <input className="field-input" value={bgVal} onChange={(e)=>set(bgKey, e.target.value)} onBlur={(e)=>autoSave({ [bgKey]: e.target.value.trim() } as any)} placeholder="#FFFFFF" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 18 }}>
                <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 700 }}>Yedek Parça Tanıtım (Ana Sayfa 2&apos;li)</h3>
                <p className="ui-block-desc" style={{ marginTop: 0 }}>Ana sayfadaki SHIMA / STOLL yedek parça tanıtım resimlerini, konumunu, döndürmesini, büyüklüğünü ve buton yazılarını buradan ayarlayın.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
                  <div className="field"><label className="field-label">Bölüm arka planı</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={((form as any).promoYedekSectionBg || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ promoYedekSectionBg: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={(form as any).promoYedekSectionBg || ""} onChange={(e)=>set("promoYedekSectionBg" as any, e.target.value)} onBlur={(e)=>autoSave({ promoYedekSectionBg: e.target.value.trim() } as any)} placeholder="#FFFFFF" /></div></div>
                  <div className="field"><label className="field-label">Buton arka planı</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={((form as any).promoYedekBtnBg || "#0b2659").slice(0, 7)} onChange={(e)=>autoSave({ promoYedekBtnBg: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={(form as any).promoYedekBtnBg || ""} onChange={(e)=>set("promoYedekBtnBg" as any, e.target.value)} onBlur={(e)=>autoSave({ promoYedekBtnBg: e.target.value.trim() } as any)} placeholder="#0b2659" /></div></div>
                  <div className="field"><label className="field-label">Buton yazı rengi</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={((form as any).promoYedekBtnColor || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ promoYedekBtnColor: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={(form as any).promoYedekBtnColor || ""} onChange={(e)=>set("promoYedekBtnColor" as any, e.target.value)} onBlur={(e)=>autoSave({ promoYedekBtnColor: e.target.value.trim() } as any)} placeholder="#FFFFFF" /></div></div>
                  <div className="field"><label className="field-label">Buton yazı boyutu (px)</label><input className="field-input" type="number" min={10} max={40} value={(form as any).promoYedekBtnFontSize || "17"} onChange={(e)=>set("promoYedekBtnFontSize" as any, e.target.value)} onBlur={(e)=>autoSave({ promoYedekBtnFontSize: e.target.value } as any)} /></div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
                  {([
                    { key: "YShima", label: "SHIMA Yedek Parça Kartı", prefix: "promoYedekShima", defImg: "/uploads/promo-shima-yedek.png", defBtn: "YEDEK PARÇA LİSTESİ" },
                    { key: "YStoll", label: "STOLL Yedek Parça Kartı", prefix: "promoYedekStoll", defImg: "/uploads/promo-stoll-yedek.png", defBtn: "YEDEK PARÇA LİSTESİ" },
                  ] as const).map((c) => {
                    const imgKey = (c.prefix + "Image") as keyof typeof form; const bgKey = (c.prefix + "Bg") as keyof typeof form; const scaleKey = (c.prefix + "Scale") as keyof typeof form; const xKey = (c.prefix + "X") as keyof typeof form; const yKey = (c.prefix + "Y") as keyof typeof form; const rKey = (c.prefix + "Rotate") as keyof typeof form; const btnKey = (c.prefix + "BtnText") as keyof typeof form;
                    const imgVal = String((form as any)[imgKey] || ""); const bgVal = String((form as any)[bgKey] || "#FFFFFF"); const scaleVal = String((form as any)[scaleKey] || "1"); const xVal = String((form as any)[xKey] || "0"); const yVal = String((form as any)[yKey] || "0"); const rVal = String((form as any)[rKey] || "0"); const btnVal = String((form as any)[btnKey] || c.defBtn); const imgSrc = imgVal || c.defImg;
                    return (
                      <div key={c.key} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 14, background: "var(--surface)" }}>
                        <div style={{ fontWeight: 700, marginBottom: 10 }}>{c.label}</div>
                        <div style={{ border: "1px solid #dbe3ea", borderRadius: 10, background: bgVal || "#FFFFFF", minHeight: 220, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", marginBottom: 10 }}>
                          <img src={imgSrc} alt={c.label} style={{ width: "100%", maxHeight: 280, objectFit: "contain", transform: `translate(${Number(xVal)||0}px, ${Number(yVal)||0}px) scale(${Number(scaleVal)||1}) rotate(${Number(rVal)||0}deg)`, transformOrigin: "center center", display: "block" }} />
                        </div>
                        <div className="field" style={{ marginBottom: 10 }}><label className="field-label">Resim</label><div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}><input id={`promo-upload-${c.key}`} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => autoSave({ [imgKey]: url } as any)); e.target.value = ""; }} /><button type="button" className="btn btn-secondary btn-sm" onClick={() => document.getElementById(`promo-upload-${c.key}`)?.click()}>Resim Yükle</button>{imgVal ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => autoSave({ [imgKey]: "" } as any)}>Kaldır</button> : null}</div><input className="field-input" style={{ marginTop: 8 }} value={imgVal} onChange={(e)=>set(imgKey, e.target.value)} onBlur={(e)=>autoSave({ [imgKey]: e.target.value.trim() } as any)} placeholder={c.defImg} /></div>
                        <div className="field" style={{ marginBottom: 10 }}><label className="field-label">Buton yazısı</label><input className="field-input" value={btnVal} onChange={(e)=>set(btnKey, e.target.value)} onBlur={(e)=>autoSave({ [btnKey]: e.target.value } as any)} placeholder={c.defBtn} /></div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                          <div className="field"><label className="field-label">Büyüt / Küçült (scale)</label><input className="field-input" type="number" step="0.05" min="0.2" max="3" value={scaleVal} onChange={(e)=>set(scaleKey, e.target.value)} onBlur={(e)=>autoSave({ [scaleKey]: e.target.value } as any)} /></div>
                          <div className="field"><label className="field-label">Döndür (derece)</label><div style={{ display: "flex", gap: 8 }}><input className="field-input" type="number" step="1" min="-180" max="180" value={rVal} onChange={(e)=>set(rKey, e.target.value)} onBlur={(e)=>autoSave({ [rKey]: e.target.value } as any)} /><button type="button" className="btn btn-secondary btn-sm" onClick={() => { const next = String(((Number(rVal)||0) + 90) % 360); autoSave({ [rKey]: next } as any); }}>90°</button></div></div>
                          <div className="field"><label className="field-label">Sola / Sağa (px)</label><input className="field-input" type="number" step="1" min="-300" max="300" value={xVal} onChange={(e)=>set(xKey, e.target.value)} onBlur={(e)=>autoSave({ [xKey]: e.target.value } as any)} /></div>
                          <div className="field"><label className="field-label">Yukarı / Aşağı (px)</label><input className="field-input" type="number" step="1" min="-300" max="300" value={yVal} onChange={(e)=>set(yKey, e.target.value)} onBlur={(e)=>autoSave({ [yKey]: e.target.value } as any)} /></div>
                        </div>
                        <div className="field" style={{ marginTop: 10 }}><label className="field-label">Kart arka planı</label><div style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="color" value={(bgVal || "#FFFFFF").slice(0, 7)} onChange={(e)=>autoSave({ [bgKey]: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} /><input className="field-input" value={bgVal} onChange={(e)=>set(bgKey, e.target.value)} onBlur={(e)=>autoSave({ [bgKey]: e.target.value.trim() } as any)} placeholder="#FFFFFF" /></div></div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 18 }}>
                <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 700 }}>Marka Kartları (Shıma / Stoll)</h3>
                <p className="ui-block-desc" style={{ marginTop: 0 }}>Fotoğraf, arka plan, resim rengi/filtre ve konumu buradan ayarlayın. Arka planı boş bırakıp “Şeffaf yap” derseniz arka plan kalkar.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
                  {([
                    { key: "Shıma", label: "Shıma Seıkı Kartı", prefix: "heroCardShima", defImg: "/uploads/stoll-card-3.jpg?v=2" },
                    { key: "Stoll", label: "Stoll Kartı", prefix: "heroCardStoll", defImg: "/uploads/shima-card-3.jpg?v=2" },
                  ] as const).map((c) => {
                    const imgKey = (c.prefix + "Image") as keyof typeof form;
                    const bgKey = (c.prefix + "Bg") as keyof typeof form;
                    const scaleKey = (c.prefix + "Scale") as keyof typeof form;
                    const oxKey = (c.prefix + "OffsetX") as keyof typeof form;
                    const oyKey = (c.prefix + "OffsetY") as keyof typeof form;
                    const filterKey = (c.prefix + "Filter") as keyof typeof form;
                    const imgVal = String(form[imgKey] || "");
                    const bgVal = String(form[bgKey] ?? "#005099");
                    const scaleVal = String(form[scaleKey] || "");
                    const oxVal = String(form[oxKey] || "0");
                    const oyVal = String(form[oyKey] || "0");
                    const filterVal = String(form[filterKey] || "none");
                    return (
                      <div key={c.key} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 14, background: "var(--surface)" }}>
                        <div style={{ fontWeight: 700, marginBottom: 10 }}>{c.label}</div>
                        <div className="field" style={{ marginBottom: 10 }}>
                          <label className="field-label">Fotoğraf</label>
                          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                            <div style={{ width: 120, height: 56, border: "1px solid var(--line)", borderRadius: 8, background: bgVal || "transparent", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                              <img src={imgVal || c.defImg} alt={c.label} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", transform: `translate(${Number(oxVal)||0}%, ${Number(oyVal)||0}%) scale(${Number(scaleVal)||1})`, filter: filterVal === "none" ? undefined : filterVal }} />
                            </div>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <label className="btn secondary small" style={{ cursor: "pointer", margin: 0 }}>
                                {uploading ? "Yükleniyor..." : "Fotoğraf Değiştir"}
                                <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, (url) => autoSave({ [imgKey]: url } as any)); e.target.value = ""; }} />
                              </label>
                              {imgVal ? <button type="button" className="btn secondary small" onClick={() => autoSave({ [imgKey]: "" } as any)}>Varsayılana dön</button> : null}
                            </div>
                          </div>
                          <input className="field-input" value={imgVal} onChange={(e)=>set(imgKey as any, e.target.value)} onBlur={(e)=>autoSave({ [imgKey]: e.target.value.trim() } as any)} placeholder="Resim URL /uploads/..." />
                        </div>

                        <div className="field" style={{ marginBottom: 10 }}>
                          <label className="field-label">Arka plan rengi</label>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <input type="color" value={(bgVal || "#005099").slice(0, 7)} onChange={(e)=>autoSave({ [bgKey]: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                            <input className="field-input" value={bgVal} onChange={(e)=>set(bgKey as any, e.target.value)} onBlur={(e)=>autoSave({ [bgKey]: e.target.value.trim() } as any)} placeholder="#005099 veya boş" style={{ maxWidth: 140 }} />
                            <button type="button" className="btn secondary small" onClick={() => autoSave({ [bgKey]: "" } as any)}>Şeffaf yap / kaldır</button>
                          </div>
                          <p className="field-hint">Boş = arka plan yok (şeffaf).</p>
                        </div>

                        <div className="field" style={{ marginBottom: 10 }}>
                          <label className="field-label">Resim rengi / filtre</label>
                          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                            <select className="field-input" value={["none","brightness(0) invert(1)","brightness(0)","grayscale(1)","brightness(1.2)","contrast(1.2)","sepia(1)"].includes(filterVal) ? filterVal : "__custom"} onChange={(e)=>{ const v = e.target.value === "__custom" ? filterVal : e.target.value; autoSave({ [filterKey]: v } as any); }} style={{ maxWidth: 220 }}>
                              <option value="none">Orijinal</option>
                              <option value="brightness(0) invert(1)">Beyaz logo</option>
                              <option value="brightness(0)">Siyah logo</option>
                              <option value="grayscale(1)">Gri</option>
                              <option value="brightness(1.2)">Daha parlak</option>
                              <option value="contrast(1.2)">Daha kontrast</option>
                              <option value="sepia(1)">Sepya</option>
                              <option value="__custom">Özel (CSS filter)</option>
                            </select>
                            <input className="field-input" value={filterVal} onChange={(e)=>set(filterKey as any, e.target.value)} onBlur={(e)=>autoSave({ [filterKey]: e.target.value.trim() || "none" } as any)} placeholder="none" style={{ maxWidth: 220 }} />
                          </div>
                        </div>

                        <div className="field" style={{ marginBottom: 10 }}>
                          <label className="field-label">Konum (kaydırma)</label>
                          <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "40px 40px 40px", gridTemplateRows: "40px 40px 40px", gap: 4, alignItems: "center", justifyItems: "center" }}>
                              <span />
                              <button type="button" className="btn secondary small" title="Yukarı" onClick={() => autoSave({ [oyKey]: String((Number(oyVal)||0) - 2) } as any)} style={{ width: 40, height: 40, padding: 0 }}>↑</button>
                              <span />
                              <button type="button" className="btn secondary small" title="Sola" onClick={() => autoSave({ [oxKey]: String((Number(oxVal)||0) - 2) } as any)} style={{ width: 40, height: 40, padding: 0 }}>←</button>
                              <button type="button" className="btn secondary small" title="Sıfırla" onClick={() => autoSave({ [oxKey]: "0", [oyKey]: c.key === "Stoll" ? "4" : "0" } as any)} style={{ width: 40, height: 40, padding: 0, fontSize: 11 }}>Sıfır</button>
                              <button type="button" className="btn secondary small" title="Sağa" onClick={() => autoSave({ [oxKey]: String((Number(oxVal)||0) + 2) } as any)} style={{ width: 40, height: 40, padding: 0 }}>→</button>
                              <span />
                              <button type="button" className="btn secondary small" title="Aşağı" onClick={() => autoSave({ [oyKey]: String((Number(oyVal)||0) + 2) } as any)} style={{ width: 40, height: 40, padding: 0 }}>↓</button>
                              <span />
                            </div>
                            <div style={{ display: "grid", gap: 8, minWidth: 180 }}>
                              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                <span style={{ fontSize: 12, color: "var(--ink-2)", minWidth: 56 }}>Yatay (X)</span>
                                <input className="field-input" type="number" step="1" value={oxVal} onChange={(e)=>set(oxKey as any, e.target.value)} onBlur={(e)=>autoSave({ [oxKey]: e.target.value } as any)} style={{ maxWidth: 100 }} />
                              </div>
                              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                <span style={{ fontSize: 12, color: "var(--ink-2)", minWidth: 56 }}>Dikey (Y)</span>
                                <input className="field-input" type="number" step="1" value={oyVal} onChange={(e)=>set(oyKey as any, e.target.value)} onBlur={(e)=>autoSave({ [oyKey]: e.target.value } as any)} style={{ maxWidth: 100 }} />
                              </div>
                              <p className="field-hint" style={{ margin: 0 }}>+ sağ/aşağı, - sol/yukarı</p>
                            </div>
                          </div>
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label className="field-label">Büyüklük (scale)</label>
                          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                            <button type="button" className="btn secondary small" onClick={() => autoSave({ [scaleKey]: String(Math.max(0.1, +(Number(scaleVal)||1) - 0.1).toFixed(1)) } as any)}>-</button>
                            <input className="field-input" type="number" step="0.1" min="0.1" value={scaleVal} onChange={(e)=>set(scaleKey as any, e.target.value)} onBlur={(e)=>autoSave({ [scaleKey]: e.target.value } as any)} style={{ maxWidth: 100 }} />
                            <button type="button" className="btn secondary small" onClick={() => autoSave({ [scaleKey]: String(((Number(scaleVal)||1) + 0.1).toFixed(1)) } as any)}>+</button>
                            <button type="button" className="btn secondary small" onClick={() => autoSave({ [scaleKey]: c.key === "Stoll" ? "2" : "2.3" } as any)}>Sıfırla</button>
                          </div>
                        </div>

                        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed var(--line)" }}>
                          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Alt yazı / buton alanı</div>
                          <div className="field" style={{ marginBottom: 10 }}>
                            <label className="field-label">Buton yazısı</label>
                            <input className="field-input" value={String(form[(c.prefix + "BtnText") as keyof typeof form] || "")} onChange={(e)=>set((c.prefix+"BtnText") as any, e.target.value)} onBlur={(e)=>autoSave({ [(c.prefix+"BtnText")]: e.target.value } as any)} placeholder={c.key === "Shıma" ? "Shıma Seıkı Parçalarını Gör →" : "Stoll Parçalarını Gör →"} />
                          </div>
                          <div className="field" style={{ marginBottom: 10 }}>
                            <label className="field-label">Alt alan resmi (buton üstü, isteğe bağlı)</label>
                            <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                              <input className="field-input" value={String(form[(c.prefix + "BodyImage") as keyof typeof form] || "")} onChange={(e)=>set((c.prefix+"BodyImage") as any, e.target.value)} onBlur={(e)=>autoSave({ [(c.prefix+"BodyImage")]: e.target.value.trim() } as any)} placeholder="/uploads/... (resim URL)" style={{ flex:1, minWidth: 180 }} />
                              <label className="btn secondary small" style={{ cursor: "pointer", margin: 0 }}>
                                {uploading ? "Y?kleniyor..." : "Resim y?kle"}
                                <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => { const file = e.target.files?.[0]; if (file) void uploadImage(file, (url) => autoSave({ [(c.prefix+"BodyImage")]: url } as any)); e.target.value = ""; }} />
                              </label>
                              {form[(c.prefix + "BodyImage") as keyof typeof form] ? <button type="button" className="btn secondary small" onClick={() => autoSave({ [(c.prefix+"BodyImage")]: "" } as any)}>Kald?r</button> : null}
                            </div>
                          </div>
                          <div className="field-grid-2" style={{ marginBottom: 10 }}>
                            <div className="field">
                              <label className="field-label">Buton arka plan rengi</label>
                              <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                                <input type="color" value={(String(form[(c.prefix+"BtnBg") as keyof typeof form] || "#FFFFFF")).slice(0,7)} onChange={(e)=>autoSave({ [(c.prefix+"BtnBg")]: e.target.value } as any)} style={{ width:44, height:36, padding:2, border:"1px solid var(--line)", borderRadius:8, background:"var(--surface)" }} />
                                <input className="field-input" value={String(form[(c.prefix+"BtnBg") as keyof typeof form] ?? "#FFFFFF")} onChange={(e)=>set((c.prefix+"BtnBg") as any, e.target.value)} onBlur={(e)=>autoSave({ [(c.prefix+"BtnBg")]: e.target.value.trim() } as any)} placeholder="#FFFFFF" style={{ maxWidth:140 }} />
                              </div>
                            </div>
                            <div className="field">
                              <label className="field-label">Buton yazı rengi</label>
                              <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                                <input type="color" value={(String(form[(c.prefix+"BtnColor") as keyof typeof form] || "#111827")).slice(0,7)} onChange={(e)=>autoSave({ [(c.prefix+"BtnColor")]: e.target.value } as any)} style={{ width:44, height:36, padding:2, border:"1px solid var(--line)", borderRadius:8, background:"var(--surface)" }} />
                                <input className="field-input" value={String(form[(c.prefix+"BtnColor") as keyof typeof form] ?? "#111827")} onChange={(e)=>set((c.prefix+"BtnColor") as any, e.target.value)} onBlur={(e)=>autoSave({ [(c.prefix+"BtnColor")]: e.target.value.trim() } as any)} placeholder="#111827" style={{ maxWidth:140 }} />
                              </div>
                            </div>
                          </div>
                          <div className="field" style={{ marginBottom: 10 }}>
                            <label className="field-label">Alt alan arka plan rengi</label>
                            <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                              <input type="color" value={(String(form[(c.prefix+"BodyBg") as keyof typeof form] || "#005099")).slice(0,7)} onChange={(e)=>autoSave({ [(c.prefix+"BodyBg")]: e.target.value } as any)} style={{ width:44, height:36, padding:2, border:"1px solid var(--line)", borderRadius:8, background:"var(--surface)" }} />
                              <input className="field-input" value={String(form[(c.prefix+"BodyBg") as keyof typeof form] ?? "")} onChange={(e)=>set((c.prefix+"BodyBg") as any, e.target.value)} onBlur={(e)=>autoSave({ [(c.prefix+"BodyBg")]: e.target.value.trim() } as any)} placeholder="#005099 (bo? = varsay?lan)" style={{ maxWidth:180 }} />
                              <button type="button" className="btn secondary small" onClick={() => autoSave({ [(c.prefix+"BodyBg")]: "" } as any)}>Şeffaf</button>
                            </div>
                          </div>
                          </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "yurtdisipara" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Yurt Dışı Para Transfer Kutuları</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Kargo bölümünün üstündeki 2 kutu için boyut, arka plan ve resim ayarları.</p></div></div>
            <div className="settings-body">
              {[1,2].map((n)=>{
                const pre = n===1 ? 'transferBox1' : 'transferBox2';
                const bg = (form as any)[pre+'Bg'] || '#FFFFFF';
                const w = (form as any)[pre+'Width'] || '530';
                const h = (form as any)[pre+'Height'] || '113';
                const img = (form as any)[pre+'Image'] || '';
                const off = (form as any)[pre+'Offset'] || '0';
                const imgW = (form as any)[pre+'ImgWidth'] || '';
                const imgH = (form as any)[pre+'ImgHeight'] || '';
                return (
                  <div key={n} className="ui-subblock" style={{ marginBottom: 16 }}>
                    <p className="ui-subblock-title">Kutu {n}</p>
                    <div className="field-grid-3">
                      <div className="field"><label className="field-label">Kutu genişlik (px)</label><input className="field-input" type="number" min={100} max={1200} value={w} onChange={(e)=>set(pre+'Width', e.target.value)} onBlur={(e)=>autoSave({ [pre+'Width']: e.target.value } as any)} /></div>
                      <div className="field"><label className="field-label">Kutu yükseklik (px)</label><input className="field-input" type="number" min={60} max={600} value={h} onChange={(e)=>set(pre+'Height', e.target.value)} onBlur={(e)=>autoSave({ [pre+'Height']: e.target.value } as any)} /></div>
                      <div className="field"><label className="field-label">Sağa kaydır (px)</label><input className="field-input" type="number" min={-400} max={400} value={off} onChange={(e)=>set(pre+'Offset', e.target.value)} onBlur={(e)=>autoSave({ [pre+'Offset']: e.target.value } as any)} /></div>
                    </div>
                    <div className="field" style={{ maxWidth: 420, marginTop: 10 }}>
                      <label className="field-label">Arka plan rengi</label>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <input type="color" value={(bg || "#FFFFFF").slice(0,7)} onChange={(e)=>autoSave({ [pre+'Bg']: e.target.value } as any)} style={{ width: 52, height: 38, padding: 2, border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface)", cursor: "pointer" }} />
                        <input className="field-input" value={bg} onChange={(e)=>set(pre+'Bg', e.target.value)} onBlur={(e)=>autoSave({ [pre+'Bg']: e.target.value.trim() } as any)} placeholder="#FFFFFF" style={{ maxWidth: 160 }} />
                      </div>
                    </div>
                    <div className="field" style={{ marginTop: 12 }}>
                      <label className="field-label">Resim</label>
                      {img ? <img src={img} alt="" style={{ maxWidth: 320, maxHeight: 140, objectFit: 'contain', background: '#fff', border: '1px solid var(--line)', borderRadius: 8, padding: 6, marginBottom: 8, display:'block' }} /> : <p className="field-hint" style={{ marginBottom: 8 }}>Henüz resim yok.</p>}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems:'center' }}>
                        <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>Fotoğraf yükle<input type="file" accept="image/*" hidden onChange={async (e)=>{ const f=e.target.files?.[0]; e.target.value=''; if(!f) return; const fd=new FormData(); fd.append('file', f); const res=await fetch('/api/upload',{method:'POST',body:fd}); const data=await res.json().catch(()=>({})); if(res.ok && data.imageUrl) autoSave({ [pre+'Image']: data.imageUrl } as any); }} /></label>
                        <input className="field-input" style={{ flex: 1, minWidth: 220 }} value={img} onChange={(e)=>set(pre+'Image', e.target.value)} onBlur={(e)=>autoSave({ [pre+'Image']: e.target.value } as any)} placeholder="/uploads/..." />
                        {img ? <button type="button" className="btn btn-ghost btn-sm" onClick={()=>autoSave({ [pre+'Image']: '' } as any)}>Kaldır</button> : null}
                      </div>
                    </div>
                    <div className="field-grid-2" style={{ marginTop: 10, maxWidth: 420 }}>
                      <div className="field"><label className="field-label">Resim genişlik (px)</label><input className="field-input" type="number" min={20} max={1200} value={imgW} onChange={(e)=>set(pre+'ImgWidth', e.target.value)} onBlur={(e)=>autoSave({ [pre+'ImgWidth']: e.target.value } as any)} placeholder="Otomatik" /></div>
                      <div className="field"><label className="field-label">Resim yükseklik (px)</label><input className="field-input" type="number" min={20} max={600} value={imgH} onChange={(e)=>set(pre+'ImgHeight', e.target.value)} onBlur={(e)=>autoSave({ [pre+'ImgHeight']: e.target.value } as any)} placeholder="Otomatik" /></div>
                    </div>
                    <p className="field-hint">Resim boyutu boş bırakılırsa kutuya otomatik sığar.</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {tab === "altmenu" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Alt Menü (Footer)</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Sitedeki alt bölüm yazıları, renkler, linkler ve sosyal medya.</p></div>
              <button type="button" className="btn secondary small" onClick={()=>{
                const defs: Record<string,string> = {
                  footerCompany: form.footerCompany || "NEZİH MAKİNA TEKSTİL SANAYİ TİC. LTD. ŞTİ.",
                  footerDescription: form.footerDescription || "Shıma Seıkı ve Stoll düz örgü triko makinaları için kesintisiz üretim sağlayan elektronik kartlar dahil yedek parça tedarikçisi.",
                  footerAddress: form.footerAddress || "Tekstil Kent Mahallesi 1. Sanayi Caddesi No: 124 Şahinbey / Gaziantep",
                  footerMapUrl: form.footerMapUrl || "https://www.google.com/maps/search/?api=1&query=Tekstil+Kent+Mahallesi+1.+Sanayi+Caddesi+No%3A+124+%C5%9Eahinbey+%2F+Gaziantep",
                  footerPhone1: form.footerPhone1 || "+90 532 686 11 43",
                  footerPhone2: form.footerPhone2 || "+90 537 597 87 51",
                  footerEmail1: form.footerEmail1 || "nezihmakina2727@gmail.com",
                  footerEmail2: form.footerEmail2 || "nezihtriko27@gmail.com",
                  footerInstagram: form.footerInstagram || "https://www.instagram.com/nezihmakina2727/",
                  footerFacebook: form.footerFacebook || "https://www.facebook.com/nezihmakinaa/",
                  footerYoutube: form.footerYoutube || "https://www.youtube.com/@NezihMakina",
                  footerWhatsappCatalog: form.footerWhatsappCatalog || "https://wa.me/c/905326861143",
                  footerBg: form.footerBg || "#00294F",
                  footerTextColor: form.footerTextColor || "#FFFFFF",
                  footerMutedColor: form.footerMutedColor || form.footerTextColor || "rgba(255,255,255,0.9)",
                  footerCopyright: form.footerCopyright || "© 2027 Nezih Makina Triko Tekstil San. Tic. Ltd. Şti. Tüm hakları saklıdır.",
                };
                autoSave(defs);
              }}>Mevcut değerleri doldur</button>
            </div>
            <div className="settings-body">
              <div style={{ marginBottom: 14, border: "1px solid #d9e2ec", borderRadius: 10, overflow: "hidden", background: "#fff" }}>
                <div style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700, borderBottom: "1px solid #e5e7eb", background: "#f8fafc", display:"flex", justifyContent:"space-between", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                  <span>Canlı Önizleme (anlık)</span>
                  <button type="button" className="btn secondary small" onClick={()=>setPreviewKey(k=>k+1)}>Gerçek sayfayı yenile</button>
                </div>
                <div style={{ background: form.footerBg || "#00294F", color: form.footerTextColor || "#FFFFFF", padding: 18 }}>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:12 }}>
                    <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.18)", borderRadius:12, padding:14 }}>
                      <div style={{ fontWeight:800, fontSize:13, marginBottom:8, color: form.footerTextColor || "#FFFFFF" }}>{form.footerCompany || "NEZİH MAKİNA TEKSTİL SANAYİ TİC. LTD. ŞTİ."}</div>
                      <div style={{ fontSize:12, lineHeight:1.6, color: form.footerMutedColor || form.footerTextColor || "rgba(255,255,255,0.9)" }}>{form.footerDescription || "Açıklama metni..."}</div>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.18)", borderRadius:12, padding:14 }}>
                      <div style={{ fontWeight:800, fontSize:13, marginBottom:8 }}>Adres</div>
                      <div style={{ fontSize:12, lineHeight:1.6, color: form.footerMutedColor || form.footerTextColor || "rgba(255,255,255,0.9)" }}>{form.footerAddress || "Adres..."}</div>
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.18)", borderRadius:12, padding:14 }}>
                      <div style={{ fontWeight:800, fontSize:13, marginBottom:8 }}>Telefon</div>
                      {(() => { let phones:string[]=[]; try{phones=JSON.parse(form.footerPhones||"[]");}catch{} if(!phones.length) phones=[form.footerPhone1||"+90 532 686 11 43", form.footerPhone2||"+90 537 597 87 51"].filter(Boolean); return phones.map((p,i)=><div key={i} style={{ fontSize:12, color: form.footerMutedColor || form.footerTextColor || "rgba(255,255,255,0.9)", marginTop:i?4:0 }}>{p}</div>); })()}
                    </div>
                    <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.18)", borderRadius:12, padding:14 }}>
                      <div style={{ fontWeight:800, fontSize:13, marginBottom:8 }}>E-posta / Sosyal</div>
                      {(() => { let emails:string[]=[]; try{emails=JSON.parse(form.footerEmails||"[]");}catch{} if(!emails.length) emails=[form.footerEmail1||"nezihmakina2727@gmail.com", form.footerEmail2||"nezihtriko27@gmail.com"].filter(Boolean); return emails.map((em,i)=><div key={i} style={{ fontSize:12, color: form.footerMutedColor || form.footerTextColor || "rgba(255,255,255,0.9)", marginTop:i?4:0 }}>{em}</div>); })()}
                      {(() => { let socials:any[]=[]; try{socials=JSON.parse(form.footerSocials||"[]");}catch{} if(!socials.length) socials=[{label:"Instagram",url:form.footerInstagram||""}]; return socials.slice(0,3).map((sv,i)=><div key={i} style={{ fontSize:11, color: form.footerMutedColor || form.footerTextColor || "rgba(255,255,255,0.9)", marginTop:6, wordBreak:"break-all" }}>{sv.label}: {(sv.url||"").slice(0,35)}</div>); })()}
                    </div>
                  </div>
                  <div style={{ marginTop:12, fontSize:11, opacity:.8, textAlign:"center" }}>{form.footerCopyright || "? 2027 Nezih Makina..."}</div>
                </div>
                <div style={{ padding: "8px 10px", fontSize: 12, fontWeight: 700, borderTop: "1px solid #e5e7eb", borderBottom: "1px solid #e5e7eb", background: "#f8fafc" }}>Gerçek sayfa (footer bölümü)</div>
                <iframe key={"footer-real-"+previewKey} src="/#iletisim" title="Alt menü gerçek önizleme" style={{ width: "100%", height: 320, border: 0, display: "block", background: "#fff" }} />
              </div>
              <div className="field-grid-3">
                <div className="field"><label className="field-label">Arka plan rengi</label><div style={{ display:"flex", gap:8, alignItems:"center" }}><input type="color" value={(form.footerBg||"#00294F").slice(0,7)} onChange={(e)=>autoSave({ footerBg: e.target.value })} style={{ width:52, height:38, padding:2, border:"1px solid var(--line)", borderRadius:8 }} /><input className="field-input" value={form.footerBg||"#00294F"} onChange={(e)=>autoSave({ footerBg: e.target.value })} placeholder="#00294F" style={{ flex:1 }} /></div></div>
                <div className="field"><label className="field-label">Yazı rengi (tüm yazılar)</label><div style={{ display:"flex", gap:8, alignItems:"center" }}><input type="color" value={(form.footerTextColor||"#FFFFFF").slice(0,7)} onChange={(e)=>autoSave({ footerTextColor: e.target.value, footerMutedColor: e.target.value })} style={{ width:52, height:38, padding:2, border:"1px solid var(--line)", borderRadius:8 }} /><input className="field-input" value={form.footerTextColor||"#FFFFFF"} onChange={(e)=>autoSave({ footerTextColor: e.target.value, footerMutedColor: e.target.value })} placeholder="#FFFFFF" style={{ flex:1 }} /></div></div>
                <div className="field"><label className="field-label">Açık yazı rengi (adres/telefon/mail)</label><div style={{ display:"flex", gap:8, alignItems:"center" }}><input type="color" value={(form.footerMutedColor||form.footerTextColor||"#FFFFFF").slice(0,7)} onChange={(e)=>autoSave({ footerMutedColor: e.target.value })} style={{ width:52, height:38, padding:2, border:"1px solid var(--line)", borderRadius:8 }} /><input className="field-input" value={form.footerMutedColor||form.footerTextColor||"#FFFFFF"} onChange={(e)=>autoSave({ footerMutedColor: e.target.value })} placeholder="rgba(255,255,255,0.9)" style={{ flex:1 }} /></div></div>
              </div>

              <div className="field"><label className="field-label">Firma adı</label><input className="field-input" value={form.footerCompany || "NEZİH MAKİNA TEKSTİL SANAYİ TİC. LTD. ŞTİ."} onChange={(e)=>set("footerCompany", e.target.value)} onBlur={(e)=>autoSave({ footerCompany: e.target.value })} placeholder="NEZİH MAKİNA TEKSTİL SANAYİ TİC. LTD. ŞTİ." /></div>
              <div className="field"><label className="field-label">Açıklama yazısı</label><textarea className="field-input" rows={3} value={form.footerDescription || "Shıma Seıkı ve Stoll düz örgü triko makinaları için kesintisiz üretim sağlayan elektronik kartlar dahil yedek parça tedarikçisi."} onChange={(e)=>set("footerDescription", e.target.value)} onBlur={(e)=>autoSave({ footerDescription: e.target.value })} placeholder="Footer açıklama metni" /></div>
              <div className="field"><label className="field-label">Adres</label><textarea className="field-input" rows={2} value={form.footerAddress || "Tekstil Kent Mahallesi 1. Sanayi Caddesi No: 124 Şahinbey / Gaziantep"} onChange={(e)=>set("footerAddress", e.target.value)} onBlur={(e)=>autoSave({ footerAddress: e.target.value })} placeholder="Adres" /></div>
              <div className="field"><label className="field-label">Harita linki (Google Maps URL)</label><input className="field-input" value={form.footerMapUrl || "https://www.google.com/maps/search/?api=1&query=Tekstil+Kent+Mahallesi+1.+Sanayi+Caddesi+No%3A+124+%C5%9Eahinbey+%2F+Gaziantep"} onChange={(e)=>set("footerMapUrl", e.target.value)} onBlur={(e)=>autoSave({ footerMapUrl: e.target.value })} placeholder="https://www.google.com/maps/..." /></div>

              <div className="ui-subblock">
                <p className="ui-subblock-title">Telefonlar</p>
                {(() => { let phones: string[] = []; try { phones = JSON.parse(form.footerPhones||"[]"); } catch { phones = []; } if(!Array.isArray(phones) || phones.length===0) phones = [form.footerPhone1 || "+90 532 686 11 43", form.footerPhone2 || "+90 537 597 87 51"].filter(Boolean); return (
                  <div style={{ display:"grid", gap:8 }}>
                    {phones.map((p, i) => (
                      <div key={i} style={{ display:"flex", gap:8, alignItems:"center" }}>
                        <input className="field-input" value={p} onChange={(e)=>{ const next=[...phones]; next[i]=e.target.value; set("footerPhones", JSON.stringify(next)); }} onBlur={()=>autoSave({ footerPhones: JSON.stringify(phones) })} placeholder="+90 ..." />
                        <button type="button" className="btn secondary small" onClick={()=>{ const next=phones.filter((_,idx)=>idx!==i); autoSave({ footerPhones: JSON.stringify(next) }); }}>Sil</button>
                      </div>
                    ))}
                    <button type="button" className="btn secondary small" onClick={()=>autoSave({ footerPhones: JSON.stringify([...phones, ""]) })}>+ Telefon ekle</button>
                  </div>
                ); })()}
              </div>

              <div className="ui-subblock">
                <p className="ui-subblock-title">E-postalar</p>
                {(() => { let emails: string[] = []; try { emails = JSON.parse(form.footerEmails||"[]"); } catch { emails = []; } if(!Array.isArray(emails) || emails.length===0) emails = [form.footerEmail1 || "nezihmakina2727@gmail.com", form.footerEmail2 || "nezihtriko27@gmail.com"].filter(Boolean); return (
                  <div style={{ display:"grid", gap:8 }}>
                    {emails.map((em, i) => (
                      <div key={i} style={{ display:"flex", gap:8, alignItems:"center" }}>
                        <input className="field-input" value={em} onChange={(e)=>{ const next=[...emails]; next[i]=e.target.value; set("footerEmails", JSON.stringify(next)); }} onBlur={()=>autoSave({ footerEmails: JSON.stringify(emails) })} placeholder="ornek@mail.com" />
                        <button type="button" className="btn secondary small" onClick={()=>{ const next=emails.filter((_,idx)=>idx!==i); autoSave({ footerEmails: JSON.stringify(next) }); }}>Sil</button>
                      </div>
                    ))}
                    <button type="button" className="btn secondary small" onClick={()=>autoSave({ footerEmails: JSON.stringify([...emails, ""]) })}>+ E-posta ekle</button>
                  </div>
                ); })()}
              </div>

              <div className="ui-subblock">
                <p className="ui-subblock-title">Sosyal Medya / Linkler (ekle-sil)</p>
                {(() => { let socials: {label:string;url:string}[] = []; try { socials = JSON.parse(form.footerSocials||"[]"); } catch { socials = []; } if(!Array.isArray(socials) || socials.length===0) socials = [
                  { label:"Instagram", url: form.footerInstagram || "https://www.instagram.com/nezihmakina2727/" },
                  { label:"Facebook", url: form.footerFacebook || "https://www.facebook.com/nezihmakinaa/" },
                  { label:"YouTube", url: form.footerYoutube || "https://www.youtube.com/@NezihMakina" },
                  { label:"WhatsApp Katalog", url: form.footerWhatsappCatalog || "https://wa.me/c/905326861143" },
                ]; return (
                  <div style={{ display:"grid", gap:8 }}>
                    {socials.map((s, i) => (
                      <div key={i} style={{ display:"grid", gridTemplateColumns:"180px 1fr auto", gap:8, alignItems:"center" }}>
                        <input className="field-input" value={s.label||""} onChange={(e)=>{ const next=[...socials]; next[i]={...next[i], label:e.target.value}; set("footerSocials", JSON.stringify(next)); }} onBlur={()=>autoSave({ footerSocials: JSON.stringify(socials) })} placeholder="Ad (Instagram...)" />
                        <input className="field-input" value={s.url||""} onChange={(e)=>{ const next=[...socials]; next[i]={...next[i], url:e.target.value}; set("footerSocials", JSON.stringify(next)); }} onBlur={()=>autoSave({ footerSocials: JSON.stringify(socials) })} placeholder="https://..." />
                        <button type="button" className="btn secondary small" onClick={()=>{ const next=socials.filter((_,idx)=>idx!==i); autoSave({ footerSocials: JSON.stringify(next) }); }}>Sil</button>
                      </div>
                    ))}
                    <button type="button" className="btn secondary small" onClick={()=>autoSave({ footerSocials: JSON.stringify([...socials, {label:"", url:""}]) })}>+ Link ekle</button>
                  </div>
                ); })()}
              </div>

              <div className="field"><label className="field-label">Alt telif / haklar yazısı</label><textarea className="field-input" rows={2} value={form.footerCopyright || "© 2027 Nezih Makina Triko Tekstil San. Tic. Ltd. Şti. Tüm hakları saklıdır."} onChange={(e)=>set("footerCopyright", e.target.value)} onBlur={(e)=>autoSave({ footerCopyright: e.target.value })} placeholder="© 2027 ..." /></div>
            </div>
          </div>
        )}
        {tab === "analiz" && (
          <div className="ad-panel">
            <div className="ad-panel-head"><div><h2 className="ad-panel-title">Analiz</h2><p className="ui-block-desc" style={{ marginTop: 4 }}>Site tıklama ve etkileşim özeti.</p></div><button type="button" className="btn btn-outline btn-sm" onClick={()=>{ setAnalyticsLoading(true); fetch('/api/analytics').then(r=>r.json()).then(d=>setAnalytics(d)).catch(()=>setAnalytics(null)).finally(()=>setAnalyticsLoading(false)); }}>Yenile</button></div>
            <div className="settings-body">
              {analyticsLoading ? <p className="field-hint">Yükleniyor...</p> : null}
              {!analyticsLoading && !analytics ? <p className="field-hint">Veri okunamadı.</p> : null}
              {analytics && (
                <div style={{ display:'grid', gap:16 }}>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:12 }}>
                    <div style={{ border:'1px solid var(--line)', borderRadius:12, padding:16, background:'var(--surface)' }}>
                      <p style={{ margin:0, fontSize:12, color:'var(--ink-3)', fontWeight:700 }}>TOPLAM ZİYARET (TIKLAMA)</p>
                      <p style={{ margin:'8px 0 0', fontSize:34, fontWeight:800, color:'var(--ink)' }}>{Number(analytics.visits||0)}</p>
                      <p style={{ margin:'6px 0 0', fontSize:12, color:'var(--ink-3)' }}>Siteye yapılan toplam ziyaret sayısı.</p>
                    </div>
                    <div style={{ border:'1px solid var(--line)', borderRadius:12, padding:16, background:'var(--surface)' }}>
                      <p style={{ margin:0, fontSize:12, color:'var(--ink-3)', fontWeight:700 }}>EN ÇOK TIKLANAN BUTON</p>
                      <p style={{ margin:'8px 0 0', fontSize:20, fontWeight:800, color:'var(--ink)' }}>{analytics.topButtons?.[0]?.name || '-'}</p>
                      <p style={{ margin:'6px 0 0', fontSize:12, color:'var(--ink-3)' }}>{analytics.topButtons?.[0] ? (analytics.topButtons[0].count + ' tıklama') : 'Henüz veri yok'}</p>
                    </div>
                    <div style={{ border:'1px solid var(--line)', borderRadius:12, padding:16, background:'var(--surface)' }}>
                      <p style={{ margin:0, fontSize:12, color:'var(--ink-3)', fontWeight:700 }}>EN ÇOK TIKLANAN ÜRÜN</p>
                      <p style={{ margin:'8px 0 0', fontSize:20, fontWeight:800, color:'var(--ink)' }}>{analytics.topProducts?.[0]?.name || '-'}</p>
                      <p style={{ margin:'6px 0 0', fontSize:12, color:'var(--ink-3)' }}>{analytics.topProducts?.[0] ? (analytics.topProducts[0].count + ' tıklama') : 'Henüz veri yok'}</p>
                    </div>
                  </div>

                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:12 }}>
                    <div style={{ border:'1px solid var(--line)', borderRadius:12, padding:16, background:'var(--surface)' }}>
                      <p style={{ margin:0, fontSize:14, fontWeight:700, color:'var(--ink)' }}>Hangi Buton Kaç Tıklanmış</p>
                      <div style={{ marginTop:10, display:'grid', gap:8 }}>
                        {(analytics.topButtons || []).length === 0 ? <p className="field-hint">Henüz veri yok.</p> : (analytics.topButtons || []).map((b:any, i:number) => (
                          <div key={i} style={{ display:'flex', justifyContent:'space-between', gap:10, fontSize:13, borderBottom:'1px solid var(--line)', paddingBottom:6 }}>
                            <span style={{ color:'var(--ink-2)' }}>{b.name}</span>
                            <strong style={{ color:'var(--ink)' }}>{b.count}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={{ border:'1px solid var(--line)', borderRadius:12, padding:16, background:'var(--surface)' }}>
                      <p style={{ margin:0, fontSize:14, fontWeight:700, color:'var(--ink)' }}>Hangi Ürün Kaç Tıklanmış</p>
                      <div style={{ marginTop:10, display:'grid', gap:8 }}>
                        {(analytics.topProducts || []).length === 0 ? <p className="field-hint">Henüz veri yok.</p> : (analytics.topProducts || []).map((p:any, i:number) => (
                          <div key={i} style={{ display:'flex', justifyContent:'space-between', gap:10, fontSize:13, borderBottom:'1px solid var(--line)', paddingBottom:6 }}>
                            <span style={{ color:'var(--ink-2)' }}>{p.name}</span>
                            <strong style={{ color:'var(--ink)' }}>{p.count}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {msg && <p className={`form-msg ${msg.includes("kaydedildi") ? "ok" : "err"}`} style={{ marginTop: 12 }}>{msg}</p>}
        <div className="settings-actions" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button type="submit" className="btn btn-primary" disabled={saving}><Save size={16} /> {saving ? "Kaydediliyor..." : "Ayarları kaydet"}</button>
          <button type="button" className="btn btn-ghost" onClick={resetAppearance}>Görünümü varsayılana döndür</button>
        </div>
      </form>
      <style>{`
        .settings-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 16px; }
        .settings-tab { padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink-2); font-size: 13px; font-weight: 500; cursor: pointer; }
        .settings-tab:hover { color: var(--ink); border-color: var(--line-strong); }
        .settings-tab.active { background: var(--ink); color: var(--bg); border-color: var(--ink); }
        .settings-body { padding: 22px; display: flex; flex-direction: column; gap: 18px; }
        .ui-block { padding-top: 18px; border-top: 1px solid var(--line); }
        .ui-block-row { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap; }
        .ui-block-title { margin:0; font-size:14px; font-weight:600; color:var(--ink); }
        .ui-block-desc { margin:4px 0 0; font-size:13px; color:var(--ink-3); line-height:1.6; }
        .ui-subblock { margin-top: 18px; }
        .ui-subblock-title { margin:0 0 10px; font-size:12px; font-weight:700; color:var(--ink-2); text-transform:uppercase; letter-spacing:.06em; }
        .field-grid-2 { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px; }
        .field-grid-3 { display:grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 14px; }
        .rate-row { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px; }
        .settings-toggles { padding: 8px 22px; }
        .toggle-row { display:flex; align-items:center; justify-content:space-between; gap:16px; padding: 14px 0; border-bottom:1px solid var(--line); cursor:pointer; }
        .toggle-row:last-child { border-bottom:none; }
        .toggle-text { display:flex; flex-direction:column; gap:4px; }
        .toggle-title { font-size:14px; font-weight:500; color:var(--ink); }
        .toggle-desc { font-size:13px; color:var(--ink-3); line-height:1.5; }
        .switch { position:relative; width:42px; height:24px; flex:0 0 auto; }
        .switch input { position:absolute; inset:0; opacity:0; cursor:pointer; }
        .switch i { position:absolute; inset:0; background:#D8D9D6; border-radius:999px; transition:all 160ms ease; }
        .switch i::after { content:""; position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:transform 160ms ease; box-shadow:0 1px 2px rgba(0,0,0,.2); }
        .switch.on i { background: var(--accent, #3B6B52); }
        .switch.on i::after { transform: translateX(18px); }
        .theme-grid, .preset-grid, .btn-style-grid { display:grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 12px; margin-top: 14px; }
        .theme-card, .preset-card, .btn-style-card { border:1px solid var(--line); border-radius:12px; background:var(--surface); padding:14px; text-align:left; cursor:pointer; }
        .theme-card:hover, .preset-card:hover, .btn-style-card:hover { border-color: var(--line-strong); }
        .theme-card.active, .btn-style-card.active { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 14%, transparent); }
        .theme-swatches, .preset-swatches { display:flex; gap:6px; margin-bottom:10px; }
        .theme-swatches i, .preset-swatches i { width:18px; height:18px; border-radius:50%; border:1px solid rgba(0,0,0,.08); }
        .theme-name, .preset-name { display:block; font-size:13px; font-weight:600; color:var(--ink); }
        .preset-desc { display:block; font-size:12px; color:var(--ink-3); margin:4px 0 10px; line-height:1.5; }
        .tpl-preview { display:block; height:92px; border:1px solid var(--line); border-radius:8px; overflow:hidden; position:relative; }
        .tpl-preview-bar { display:block; height:18px; }
        .tpl-preview-img { display:block; width:100%; height:92px; object-fit:cover; border:1px solid var(--line); border-radius:8px; }
        .tpl-preview-cards { position:absolute; left:10px; right:10px; bottom:10px; display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }
        .tpl-preview-cards span { display:block; height:22px; border-radius:4px; border:1px solid rgba(0,0,0,0.12); }
        .tpl-modal-overlay { position:fixed; inset:0; z-index:120; background:rgba(10,14,18,0.72); display:flex; align-items:center; justify-content:center; padding:18px; }
        .tpl-modal { background:var(--surface); border:1px solid var(--line-strong); border-radius:14px; width:min(1180px,100%); height:min(860px,94vh); display:flex; flex-direction:column; overflow:hidden; }
        .tpl-modal-head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; padding:12px 16px; border-bottom:1px solid var(--line); }
        .tpl-modal-head strong { font-size:15px; }
        .tpl-modal-head span { color:var(--ink-3); font-size:13px; }
        .tpl-modal-head > div { margin-left:auto; display:flex; gap:8px; }
        .tpl-modal-frame { flex:1; width:100%; border:0; background:#fff; }
        .tpl-edit-colors { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
        .tpl-element-editor { border:1px solid var(--line-strong); border-radius:10px; padding:12px; display:flex; flex-direction:column; gap:10px; background:var(--surface-2); }
        .tpl-icon-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:6px; }
        .tpl-icon-btn { width:100%; height:40px; min-height:40px; padding:0 !important; display:inline-flex; align-items:center; justify-content:center; }
        .tpl-nudge-pad { display:grid; grid-template-columns:repeat(3,44px); gap:6px; justify-content:center; align-items:center; }
        .tpl-nudge-btn { width:44px; height:44px; min-height:44px; padding:0 !important; border-radius:999px !important; font-size:17px; line-height:1; }
        .tpl-nudge-center { text-align:center; font-family:var(--font-mono),monospace; font-size:12px; color:var(--ink-3); }
        .tpl-combo { display:flex; flex:1; min-height:0; }
        .tpl-combo .tpl-modal-frame { flex:1; min-width:0; }
        .tpl-combo-side { width:340px; flex-shrink:0; overflow-y:auto; padding:16px; border-left:1px solid var(--line); display:flex; flex-direction:column; gap:12px; }
        @media (max-width:900px) { .tpl-combo { flex-direction:column; } .tpl-combo .tpl-modal-frame { min-height:38vh; } .tpl-combo-side { width:100%; border-left:none; border-top:1px solid var(--line); } }
        .tpl-modal-overlay.full { padding:0; }
        .tpl-modal.full { width:100vw; height:100vh; border-radius:0; }
        .tpl-combo.full .tpl-combo-side { display:none; }
        @media (max-width:640px) { .tpl-modal-overlay { padding:8px; } .tpl-modal-head > div { margin-left:0; } }
        .btn-style-sample { display:inline-flex; align-items:center; justify-content:center; min-width:88px; padding:10px 16px; font-size:12px; margin-bottom:10px; border:1px solid transparent; }
        .page-theme-grid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; margin-top: 14px; }
        .page-theme-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid var(--line); }
        .page-theme-name { font-size:14px; color:var(--ink); }
        .ve-top { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom: 14px; }
        .ve-top-left { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
        .ve-top-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .ve-mode-note { font-size:13px; color:var(--ink-3); }
        .ve-panel { display:grid; grid-template-columns: minmax(0,1.4fr) minmax(260px,.8fr); gap: 18px; margin-top: 16px; padding: 18px; border:1px solid var(--line); border-radius: 12px; background: var(--bg-alt); }
        .ve-panel-main { display:flex; flex-direction:column; gap:16px; }
        .ve-panel-side { border-left:1px solid var(--line); padding-left:18px; }
        .ve-edit-row { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
        .ve-edit-row .field-input { flex:1; min-width: 220px; }
        .ve-empty-title { margin:0; font-size:14px; font-weight:600; color:var(--ink); }
        .ve-hint { margin:6px 0 0; font-size:13px; color:var(--ink-3); line-height:1.6; }
        .ve-quick { display:flex; flex-direction:column; gap:14px; }
        .ve-quick-item { display:flex; flex-direction:column; gap:8px; }
        .ve-btns { display:flex; gap:6px; flex-wrap:wrap; }
        .ve-btn-chip { padding:7px 12px; border:1px solid var(--line); border-radius:8px; background:var(--bg-alt); color:var(--ink-2); font-size:12px; font-weight:500; cursor:pointer; }
        .ve-btn-chip:hover { border-color:var(--line-strong); color:var(--ink); }
        .ve-btn-chip.active { border-color:var(--accent); background:var(--accent-pale, var(--bg-alt)); color:var(--accent-text, var(--accent)); }
        .ui-color-grid { display:grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: 14px; margin-top: 14px; }
        .ui-color-row { display:flex; flex-direction:column; gap:6px; }
        .ui-color-controls { display:inline-flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .ui-color-input { width:38px; height:34px; padding:2px; border:1px solid var(--line-strong); border-radius:8px; background:var(--surface); cursor:pointer; }
        .ui-color-hex { font-family: var(--font-mono), monospace; font-size:12px; color:var(--ink-3); }
        .ui-color-reset { font-size:12px; color:var(--ink-3); background:none; border:none; padding:0; cursor:pointer; text-decoration:underline; }
        .section-manager { display:flex; flex-direction:column; gap:10px; margin-top: 14px; }
        .section-manager-row { display:grid; grid-template-columns: 120px minmax(0,1fr) auto; gap:12px; align-items:center; padding:12px 0; border-bottom:1px solid var(--line); }
        .section-manager-row:last-child { border-bottom:none; }
        .section-manager-actions { display:flex; gap:6px; flex-wrap:wrap; }
        .hero-slide-editor { border:1px solid var(--line); border-radius:12px; padding:16px; margin:0 0 14px; background:var(--surface); }
        .hero-slide-editor-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px; }
        .hero-slide-editor { padding:12px 14px; margin-bottom:8px; }
        .vitrin-subpanel { margin:16px; border:1px solid var(--line); border-radius:16px; background:var(--bg-alt); }
        @media (max-width: 560px) { .vitrin-subpanel { margin:12px; } }
        .slide-list-row { display:flex; align-items:center; gap:12px; }
        .slide-list-thumb { width:72px; height:44px; object-fit:cover; border-radius:8px; flex-shrink:0; display:block; }
        .slide-list-thumb--empty { display:flex; align-items:center; justify-content:center; background:var(--bg-alt); color:var(--ink-3); font-size:10px; border:1px solid var(--line); text-align:center; padding:4px; }
        .brand-list-thumb { object-fit:contain; background:#082C47; padding:6px; }
        .brand-list-thumb--empty { background:#082C47; color:#FFFFFF; font-weight:700; font-size:10px; border:none; }
        .slide-list-meta { display:flex; flex-direction:column; gap:2px; flex:1; min-width:0; }
        .slide-list-meta span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--ink-2); font-size:12px; }
        .gelismis-nav { display:flex; gap:8px; flex-wrap:wrap; margin:0 0 16px; }
        .gelismis-nav a { padding:7px 12px; border:1px solid var(--line); border-radius:999px; background:var(--surface); color:var(--ink-2); font-size:12px; font-weight:500; text-decoration:none; }
        .gelismis-nav a:hover { color:var(--ink); border-color:var(--line-strong); }
        details.ui-subblock summary.ui-subblock-title { cursor:pointer; list-style:none; }
        details.ui-subblock summary.ui-subblock-title::-webkit-details-marker { display:none; }
        @media (max-width: 800px) { .section-manager-row { grid-template-columns: 1fr; } }
        .settings-actions { margin-top: 16px; }
        .form-msg.ok { color:#1E5B47; font-size:13px; }
        .form-msg.err { color: var(--danger); font-size:13px; }
        .adv-summary { cursor:pointer; font-size:14px; font-weight:600; color:var(--ink); }
        .adv-note { font-size:12px; color:var(--ink-3); font-weight:400; margin-left:10px; }
        .adv-inner { padding-top: 16px; }
        .invoice-edit-row { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap:14px; margin-bottom:14px; }
        .invoice-preview { border:1px solid var(--line); border-radius:12px; padding:20px; background:#fff; color:#1a1a1a; }
        .invoice-head { display:flex; justify-content:space-between; gap:20px; margin-bottom:16px; }
        .invoice-brand { margin:0; font-size:20px; font-weight:700; }
        .invoice-title { margin:0; font-size:20px; font-weight:700; }
        .invoice-line { margin:4px 0 0; font-size:13px; color:#555; }
        .invoice-meta { display:flex; gap:20px; flex-wrap:wrap; padding:12px 0; border-top:1px solid #e5e5e5; border-bottom:1px solid #e5e5e5; margin-bottom:12px; font-size:13px; }
        .invoice-row { display:flex; justify-content:space-between; gap:16px; padding:8px 0; font-size:13px; border-bottom:1px solid #f0f0f0; }
        .invoice-total { font-weight:700; border-bottom:none; padding-top:12px; }
        .invoice-note { margin:12px 0 0; font-size:12px; color:#555; }
        .invoice-demo-note { margin:12px 0 0; font-size:11px; color:#888; }
        @media (max-width: 1100px) { .theme-grid, .preset-grid, .btn-style-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } .ui-color-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } .ve-panel { grid-template-columns: 1fr; } .ve-panel-side { border-left:none; padding-left:0; border-top:1px solid var(--line); padding-top:16px; } }
        @media (max-width: 700px) { .field-grid-2, .field-grid-3, .rate-row, .page-theme-grid, .invoice-edit-row { grid-template-columns: 1fr; } .theme-grid, .preset-grid, .btn-style-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

function ToggleRow({ title, desc, checked, onChange }: { title: string; desc: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="toggle-row">
      <span className="toggle-text"><span className="toggle-title">{title}</span><span className="toggle-desc">{desc}</span></span>
      <span className={`switch ${checked ? "on" : ""}`}>
        <input type="checkbox" checked={checked} onChange={onChange} />
        <i />
      </span>
    </label>
  );
}


















