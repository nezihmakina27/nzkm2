"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import MarketRatesLive from "@/components/market-rates-live";
import { formatPrice } from "@/lib/utils";
import { Pencil, Trash2, Plus, X, Upload, Search, Printer, AlertTriangle, RefreshCw, Tag, ExternalLink, Copy } from "lucide-react";
import { AdminBadgePicker } from "@/components/admin-badge-picker";

type Cat = { id: string; name: string; slug: string; parentId?: string };
type Brand = { id: string; name: string; logo: string; slug?: string; logoUrl?: string; website?: string; order?: number; active?: boolean };
type P = {
  id: string; name: string; slug: string; sku: string; description: string; price: number; discountPercent: number; costPrice: number;
  stock: number; lowStockLimit: number; brand: string | null; featured: boolean; active: boolean; imageUrl: string | null; originalUrl: string | null; images: string | null; categoryId: string;
  currency?: string | null; priceOriginal?: number | null; costOriginal?: number | null;
  badgesJson?: string | null;
  category?: { name: string };
};
const empty = { name: "", slug: "", sku: "", description: "", price: "" as any, discountPercent: "" as any, costPrice: "" as any, stock: "" as any, lowStockLimit: "" as any, brand: "", featured: false, active: true, imageUrl: "", originalUrl: "", images: [] as string[], badgesJson: "[]", categoryId: "" };

function parseImages(p: P): string[] {
  const list: string[] = [];
  if (p.imageUrl) list.push(p.imageUrl);
  try {
    const extra = JSON.parse(p.images || "[]");
    if (Array.isArray(extra)) for (const u of extra) if (typeof u === "string" && u) list.push(u);
  } catch {}
  return list;
}

type PrintLabel = { showLogo?: boolean; showName?: boolean; showSku?: boolean; showBrand?: boolean; showPrice?: boolean; size?: string; font?: string };

// Simple Code39 barcode SVG (no dependency). Supports A-Z 0-9 - . space $ / + %
const C39: Record<string,string> = {
  "0":"101001101101","1":"110100101011","2":"101100101011","3":"110110010101","4":"101001101011","5":"110100110101","6":"101100110101","7":"101001011011","8":"110100101101","9":"101100101101",
  "A":"110101001011","B":"101101001011","C":"110110100101","D":"101011001011","E":"110101100101","F":"101101100101","G":"101010011011","H":"110101001101","I":"101101001101","J":"101011001101",
  "K":"110101010011","L":"101101010011","M":"110110101001","N":"101011010011","O":"110101101001","P":"101101101001","Q":"101010110011","R":"110101011001","S":"101101011001","T":"101011011001",
  "U":"110010101011","V":"100110101011","W":"110011010101","X":"100101101011","Y":"110010110101","Z":"100110110101","-":"100101011011",".":"110010101101"," ":"100110101101",
  "$":"100100100101","/":"100100101001","+":"100101001001","%":"101001001001","*":"100101101101"
};
function Barcode39({ value, height=36 }: { value: string; height?: number }) {
  const raw = ("*" + String(value || "").toUpperCase().replace(/[^0-9A-Z-. $/+%]/g, "") + "*");
  const seq = raw.split("").map((ch) => C39[ch] || "").join("0"); // narrow gap
  if (!seq) return null;
  const narrow = 1;
  const wide = 2.2;
  let x = 0;
  const bars: {x:number;w:number}[] = [];
  for (let i=0;i<seq.length;i++){
    const isBar = i % 2 === 0;
    const w = (seq[i] === "1" ? wide : narrow);
    if (isBar) bars.push({x, w});
    x += w;
  }
  const total = x + 2;
  return (
    <svg viewBox={`0 0 ${total} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-label={`Barkod ${value}`} style={{display:"block"}}>
      <rect x="0" y="0" width={total} height={height} fill="#fff" />
      {bars.map((b, i) => <rect key={i} x={b.x+1} y="0" width={b.w} height={height} fill="#111" />)}
    </svg>
  );
}
export function AdminProducts({ initialProducts, categories, brands = [], printSettings = "{}", storeName = "Nezih Makina", storeLogo = "" }: { initialProducts: P[]; categories: Cat[]; brands?: Brand[]; printSettings?: string; storeName?: string; storeLogo?: string; }) {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<P[]>(initialProducts);
  const [form, setForm] = useState<any>({ ...empty, categoryId: categories[0]?.id || "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [toast, setToast] = useState<{type:'ok'|'err'; text:string} | null>(null);
  const [stripModal, setStripModal] = useState<any | null>(null);
  const [stripForm, setStripForm] = useState<any>({});
  const [stripSaving, setStripSaving] = useState(false);
  const openStrip = async (p:any) => {
    try {
      const r = await fetch('/api/settings');
      const d = await r.json();
      let all:any = {};
      try { all = JSON.parse(d.productStripOverrides || '{}') || {}; } catch {}
      const ov = all[p.id] || {};
      setStripForm({
        enabled: ov.enabled ?? '',
        text: ov.text ?? '',
        bg: ov.bg ?? '',
        textColor: ov.textColor ?? '',
        height: ov.height ?? '',
        fontSize: ov.fontSize ?? '',
        icon: ov.icon ?? '',
        image: ov.image ?? '',
        link: ov.link ?? '',
        scroll: ov.scroll ?? '',
        speed: ov.speed ?? '',
        direction: ov.direction ?? '',
        fontFamily: ov.fontFamily ?? '',
      });
      setStripModal({ product: p, all });
    } catch { setToast({type:'err', text:'Şerit ayarları yüklenemedi'}); }
  };
  const saveStrip = async () => {
    if(!stripModal) return;
    setStripSaving(true);
    try {
      const all = { ...(stripModal.all || {}) };
      const clean:any = {};
      for (const [k,v] of Object.entries(stripForm)) { if (v !== '' && v !== null && v !== undefined) clean[k]=v; }
      if (Object.keys(clean).length === 0) delete all[stripModal.product.id]; else all[stripModal.product.id] = clean;
      const r = await fetch('/api/settings', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ productStripOverrides: JSON.stringify(all) }) });
      if(!r.ok) throw new Error();
      setStripModal(null);
      setToast({type:'ok', text:'Ürün şerit ayarı kaydedildi'});
    } catch { setToast({type:'err', text:'Kaydedilemedi'}); }
    finally { setStripSaving(false); }
  };
  useEffect(() => {
    if(!toast) return;
    const t = setTimeout(()=>setToast(null), 3500);
    return ()=>clearTimeout(t);
  }, [toast]);
  const [catList, setCatList] = useState<Cat[]>(categories);
  const [brandList, setBrandList] = useState(brands);
  const selectedBrand = brandList.find((b:any)=>b.name===form.brand);
  const [rates, setRates] = useState<any>(null);
  const [ratesLoading, setRatesLoading] = useState(false);
  const refreshRates = async () => {
    setRatesLoading(true);
    try {
      const res = await fetch('/api/market-rates', { cache: 'no-store' });
      const d = await res.json().catch(() => null);
      const usdSatis = Number(String(d?.rates?.usd?.satis ?? '').replace(',', '.'));
      const usdAlis = Number(String(d?.rates?.usd?.alis ?? '').replace(',', '.'));
      const eurSatis = Number(String(d?.rates?.eur?.satis ?? '').replace(',', '.'));
      const eurAlis = Number(String(d?.rates?.eur?.alis ?? '').replace(',', '.'));
      if (usdSatis > 0 || eurSatis > 0 || usdAlis > 0 || eurAlis > 0) {
        setRates({ usdTry: usdSatis || usdAlis, eurTry: eurSatis || eurAlis, usdSatis, usdAlis, eurSatis, eurAlis });
      }
    } catch {} finally { setRatesLoading(false); }
  };
  const [buyCur, setBuyCur] = useState<'TL'|'USD'|'EUR'>('USD');
  const [sellCur, setSellCur] = useState<'TL'|'USD'|'EUR'>('USD');
  const [buyFx, setBuyFx] = useState('');
  const [sellFx, setSellFx] = useState('');
  useEffect(()=>{
    let alive = true;
    const loadRates = async (showSpin = false) => {
      if (showSpin) setRatesLoading(true);
      try {
        const res = await fetch('/api/market-rates', { cache: 'no-store' });
        const d = await res.json().catch(() => null);
        const usdSatis = Number(String(d?.rates?.usd?.satis ?? '').replace(',', '.'));
        const usdAlis = Number(String(d?.rates?.usd?.alis ?? '').replace(',', '.'));
        const eurSatis = Number(String(d?.rates?.eur?.satis ?? '').replace(',', '.'));
        const eurAlis = Number(String(d?.rates?.eur?.alis ?? '').replace(',', '.'));
        if (alive && (usdSatis > 0 || eurSatis > 0 || usdAlis > 0 || eurAlis > 0)) {
          setRates((prev:any) => ({ ...(prev||{}), usdTry: usdSatis || usdAlis, eurTry: eurSatis || eurAlis, usdSatis, usdAlis, eurSatis, eurAlis, _t: Date.now() }));
        }
      } catch {} finally { if (showSpin && alive) setRatesLoading(false); }
    };
    void loadRates(true);
    const id = window.setInterval(() => { void loadRates(true); }, 2000);
    return () => { alive = false; window.clearInterval(id); };
  }, []);
  const groupSlugForCategory = (categoryId: string) => {
    const sel = catList.find((c:any)=>c.id===categoryId);
    const grp = sel?.parentId ? catList.find((c:any)=>c.id===sel.parentId) : sel;
    return ((grp as any)?.slug || '').toLowerCase();
  };
  const isMachineGroup = (categoryId: string) => groupSlugForCategory(categoryId).includes('makina');
  const isSpareGroup = (categoryId: string) => groupSlugForCategory(categoryId).includes('yedek');
  const applyFx = (amount: string, cur: 'TL'|'USD'|'EUR', field: 'costPrice'|'price') => {
    const v = amount;
    if(field==='costPrice') setBuyFx(v); else setSellFx(v);
    if(v===''){ set(field, ''); return; }
    const n = Number(v);
    if(!Number.isFinite(n)) return;
    if(cur==='TL'){ set(field, v); return; }
    const rate = cur==='USD'
      ? Number(rates?.usdSatis || rates?.usdTry || 0)
      : Number(rates?.eurSatis || rates?.eurTry || 0);
    if(rate>0) set(field, (n*rate).toFixed(2)); else set(field, '');
  };
  const [newCatMode, setNewCatMode] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatParent, setNewCatParent] = useState("");
  const [newCatBusy, setNewCatBusy] = useState(false);
  const [q, setQ] = useState("");
  const [draftGroup, setDraftGroup] = useState("all");
  const [draftMachine, setDraftMachine] = useState("all");
  const [draftStatus, setDraftStatus] = useState("all");
  const [draftBrand, setDraftBrand] = useState("all");
  const [appliedGroup, setAppliedGroup] = useState("all");
  const [appliedMachine, setAppliedMachine] = useState("all");
  const [appliedStatus, setAppliedStatus] = useState("all");
  const [appliedBrand, setAppliedBrand] = useState("all");
  const [appliedQ, setAppliedQ] = useState("");
  const [appliedStock, setAppliedStock] = useState("all");
  const [showCost, setShowCost] = useState(false);
  const [listCur, setListCur] = useState<'TL'|'USD'|'EUR'|'ORIGINAL'>('ORIGINAL');

  useEffect(() => {
    const stok = searchParams.get('stok');
    const qParam = searchParams.get('q') || searchParams.get('barkod') || searchParams.get('barcode') || '';
    if (stok === 'low' || stok === 'out' || stok === 'in') {
      setAppliedStock(stok);
    }
    if (qParam) {
      setQ(qParam);
      setAppliedQ(qParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const groupSlug = searchParams.get('group');
    if (!groupSlug || catList.length === 0) return;
    const g = catList.find((c:any) => !c.parentId && c.slug === groupSlug);
    if (g) {
      set('categoryId', g.id);
      setDraftGroup(g.id);
      setAppliedGroup(g.id);
    }
    if (searchParams.get('new') === '1') {
      setTimeout(() => { document.querySelector('.admin-products-form, .field-select')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
    }
  }, [searchParams, catList]);
  const [selected, setSelected] = useState<string[]>([]);
  const [labels, setLabels] = useState<P[]>([]);
  const [labelRows, setLabelRows] = useState<P[] | null>(null);
  const printCfg = (() => { try { return JSON.parse(printSettings || "{}") as PrintLabel; } catch { return {} as PrintLabel; } })();
  const labelFont = printCfg.font === "serif" ? "Georgia, serif" : printCfg.font === "mono" ? "ui-monospace, Consolas, monospace" : printCfg.font === "system" ? "system-ui, sans-serif" : "var(--font-sans), sans-serif";
  const [labelOpts, setLabelOpts] = useState({ logo: printCfg.showLogo !== false, size: (printCfg.size || "md"), name: printCfg.showName !== false, sku: printCfg.showSku !== false, brand: printCfg.showBrand !== false, price: printCfg.showPrice !== false, barcode: (printCfg as any).showBarcode !== false, widthMm: String((printCfg as any).widthMm || 70), heightMm: String((printCfg as any).heightMm || 40), template: String((printCfg as any).template || "classic") });
  const setLabelOpt = (k: string, v: any) => setLabelOpts((o) => ({ ...o, [k]: v }));

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const openNew = () => { setEditing(null); setForm({ ...empty, categoryId: "" }); setBuyCur('USD'); setSellCur('USD'); setBuyFx(''); setSellFx(''); setOpen(true); setMsg(""); };
  const openEdit = (p: P) => {
    setEditing(p.id);
    setForm({ ...p, brand: p.brand || "", images: parseImages(p) });
    const sel = catList.find(c=>c.id===p.categoryId);
    const group = sel?.parentId ? catList.find(c=>c.id===sel.parentId) : sel;
    const slug = ((group as any)?.slug || '').toLowerCase();
    if (slug.includes('makina')) { setBuyCur('EUR'); setSellCur('EUR'); } else { setBuyCur('USD'); setSellCur('USD'); }
    setBuyFx(''); setSellFx('');
    setOpen(true); setMsg("");
  };

  const mainGroups = useMemo(() => catList.filter((c:any) => !c.parentId), [catList]);
  const machinesForGroup = useMemo(() => draftGroup === 'all' ? [] : catList.filter((c:any) => c.parentId === draftGroup), [catList, draftGroup]);
  const machinesForAppliedGroup = useMemo(() => appliedGroup === 'all' ? catList.filter((c:any)=>c.parentId) : catList.filter((c:any) => c.parentId === appliedGroup), [catList, appliedGroup]);

  const norm = (s: string) => (s || "")
    .replace(/\u0130/g, "i").replace(/\u0049/g, "i") // ?, I
    .toLowerCase()
    .replace(/\u0131/g, "i") // ?
    .replace(/\u0307/g, "")  // combining dot above (? -> i + dot)
    .replace(/\u00fc/g, "u").replace(/\u00f6/g, "o").replace(/\u015f/g, "s").replace(/\u011f/g, "g").replace(/\u00e7/g, "c");
  const filtered = useMemo(() => items.filter((p) => {
    const hay = norm(`${p.name} ${p.sku} ${p.brand || ""}`);
    const qNeedle = norm(appliedQ);
    if (qNeedle && !hay.includes(qNeedle)) return false;
    if (appliedMachine !== "all") {
      if (p.categoryId !== appliedMachine) return false;
    } else if (appliedGroup !== "all") {
      const allowed = new Set(machinesForAppliedGroup.map((m:any)=>m.id));
      // also allow products directly under group (unlikely) 
      allowed.add(appliedGroup);
      if (!allowed.has(p.categoryId)) return false;
    }
    if (appliedStatus === "active" && !p.active) return false;
    if (appliedStatus === "passive" && p.active) return false;
    if (appliedBrand !== "all" && (p.brand || "") !== appliedBrand) return false;
    if (appliedStock === "low" && p.stock > 5) return false;
    if (appliedStock === "out" && p.stock > 0) return false;
    if (appliedStock === "in" && p.stock <= 0) return false;
    return true;
  }), [items, appliedQ, appliedGroup, appliedMachine, appliedStatus, appliedBrand, appliedStock, machinesForAppliedGroup]);

  // yazarken de bulsun (buyuk/kucuk fark etmez)
  useEffect(() => {
    const t = setTimeout(() => setAppliedQ(q), 200);
    return () => clearTimeout(t);
  }, [q]);

  const applyFilters = () => {
    setAppliedQ(q);
    setAppliedGroup(draftGroup);
    setAppliedMachine(draftMachine);
    setAppliedStatus(draftStatus);
    setAppliedBrand(draftBrand);
  };

  const allSelected = filtered.length > 0 && filtered.every((p) => selected.includes(p.id));
  const toggleAll = () => setSelected(allSelected ? [] : filtered.map((p) => p.id));
  const toggleOne = (id: string) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const upload = async (files: FileList) => {
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Yükleme başarısız");
      setForm((f: any) => ({ ...f, images: [...(f.images || []), data.imageUrl] }));
    }
  };
  const removeImage = (idx: number) => setForm((f: any) => ({ ...f, images: (f.images || []).filter((_: string, i: number) => i !== idx) }));

  const createQuickCategory = async () => {
    const name = newCatName.trim();
    if (!name) return;
    setNewCatBusy(true); setMsg("");
    const res = await fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, parentId: newCatParent || null }) });
    const data = await res.json();
    setNewCatBusy(false);
    if (!res.ok) { setMsg(data.error || "Kategori eklenemedi"); return; }
    const created = { id: data.id, name: data.name, slug: data.slug, parentId: data.parentId || "" };
    setCatList((prev) => [...prev, created]);
    set("categoryId", created.id);
    setNewCatName(""); setNewCatParent(""); setNewCatMode(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryId) { setMsg("Kategori seçin veya yeni kategori ekleyin."); return; } setLoading(true); setMsg("");
    try {
      const currency = sellCur || buyCur || 'TL';
      const priceOriginal = sellCur === 'TL' ? Number(form.price || 0) : Number(sellFx || 0);
      const costOriginal = buyCur === 'TL' ? Number(form.costPrice || 0) : Number(buyFx || 0);
      const payload = { ...form, currency, priceOriginal, costOriginal };
      const url = editing ? `/api/products/${editing}` : "/api/products";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kaydedilemedi");
      const c = categories.find((x) => x.id === data.categoryId);
      const normalized = { ...data, category: { name: c?.name || "" } };
      setItems((prev) => editing ? prev.map((p) => p.id === editing ? normalized : p) : [normalized, ...prev]);
      setOpen(false); setEditing(null);
      setToast({ type: 'ok', text: editing ? 'Ürün güncellendi.' : 'Ürün eklendi.' });
    } catch (e: any) { setMsg(e.message); setToast({ type:'err', text: e.message || 'İşlem başarısız.' }); } finally { setLoading(false); }
  };

  const del = async (id: string) => {
    if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setItems((prev) => prev.filter((p) => p.id !== id)); }
    else { alert(data.error || "Ürün silinemedi."); }
  };

  const bulkPatch = async (patch: Partial<P>) => {
    const ids = selected.slice();
    for (const id of ids) {
      const p = items.find((x) => x.id === id);
      if (!p) continue;
      await fetch(`/api/products/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...p, ...patch }) });
    }
    setItems((prev) => prev.map((p) => ids.includes(p.id) ? { ...p, ...patch } as P : p));
  };

  const bulkDelete = async () => {
    if (!confirm(`${selected.length} ürün silinsin mi?`)) return;
    let failed = 0;
    const deleted: string[] = [];
    for (const id of selected) {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) deleted.push(id);
      else failed++;
    }
    setItems((prev) => prev.filter((p) => !deleted.includes(p.id)));
    setSelected([]);
    if (failed) alert(`${failed} ürün silinemedi (sipariş kaydı bağlı olabilir). Pasife almayı deneyin.`);
  };

  const printLabels = (rows: P[]) => setLabelRows(rows);
  const doPrint = () => {
    if (!labelRows) return;
    setLabels(labelRows);
    setLabelRows(null);
    setTimeout(() => window.print(), 150);
  };

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1 className="ad-title">Ürünler</h1>
          <p className="ad-lead">Ürünleri filtreleyin, toplu güncelleyin, fiyat/stok ve görselleri yönetin.</p>
        </div>
        <div style={{display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
          <a className="btn btn-outline" href="/webnezihadmin/ayarlar?tab=vitrin">Vitrin / Şerit Ayarları</a>
          <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Yeni ürün</button>
        </div>
      </div>

      {stripModal && (
        <div className="modal-overlay" onMouseDown={(e)=>{ if(e.target===e.currentTarget) setStripModal(null); }}>
          <div className="modal" style={{ maxWidth: 760 }}>
            <div className="modal-head">
              <div><p className="eyebrow">ÜRÜN ŞERİT AYARI</p><h2 className="modal-title">{stripModal.product.name}</h2><p style={{margin:'6px 0 0',fontSize:13,color:'#555'}}>Bu ürün için özel şerit ayarı. Boş bıraktığın alanlarda genel vitrin ayarı kullanılır.</p></div>
              <button type="button" className="icon-btn" onClick={()=>setStripModal(null)}><X size={18}/></button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:10}}>
              <label className="field"><span className="field-label">Gösterim</span><select className="field-select" value={stripForm.enabled||''} onChange={e=>setStripForm((f:any)=>({...f,enabled:e.target.value}))}><option value="">Genel ayarı kullan</option><option value="1">Açık</option><option value="0">Kapalı</option></select></label>
              <label className="field"><span className="field-label">Yükseklik (px)</span><input className="field-input" value={stripForm.height||''} onChange={e=>setStripForm((f:any)=>({...f,height:e.target.value}))} placeholder="24" /></label>
              <label className="field"><span className="field-label">Yazı boyutu (px)</span><input className="field-input" value={stripForm.fontSize||''} onChange={e=>setStripForm((f:any)=>({...f,fontSize:e.target.value}))} placeholder="13" /></label>
              <label className="field" style={{gridColumn:'span 2'}}><span className="field-label">Şerit yazısı</span><input className="field-input" value={stripForm.text||''} onChange={e=>setStripForm((f:any)=>({...f,text:e.target.value}))} placeholder="Flaş İndirim" /></label>
              <label className="field"><span className="field-label">Yazı tipi (Google Font)</span><input className="field-input" value={stripForm.fontFamily||''} onChange={e=>setStripForm((f:any)=>({...f,fontFamily:e.target.value}))} placeholder="Poppins" /></label>
              <label className="field"><span className="field-label">Şerit rengi</span><input className="field-input" type="color" value={stripForm.bg||'#0b2659'} onChange={e=>setStripForm((f:any)=>({...f,bg:e.target.value}))} /></label>
              <label className="field"><span className="field-label">Yazı rengi</span><input className="field-input" type="color" value={stripForm.textColor||'#FFFFFF'} onChange={e=>setStripForm((f:any)=>({...f,textColor:e.target.value}))} /></label>
              <label className="field"><span className="field-label">İkon</span><select className="field-select" value={stripForm.icon||''} onChange={e=>setStripForm((f:any)=>({...f,icon:e.target.value}))}><option value="">Genel</option><option value="none">Yok</option><option value="star">Yıldız</option><option value="fire">Ateş</option><option value="bolt">Şimşek</option><option value="tag">Etiket</option></select></label>
              <label className="field" style={{gridColumn:'span 2'}}><span className="field-label">Link / buton tıklanınca</span><input className="field-input" value={stripForm.link||''} onChange={e=>setStripForm((f:any)=>({...f,link:e.target.value}))} placeholder="/urunler veya https://..." /></label>
              <label className="field"><span className="field-label">Kaydırma</span><select className="field-select" value={stripForm.scroll||''} onChange={e=>setStripForm((f:any)=>({...f,scroll:e.target.value}))}><option value="">Genel</option><option value="1">Açık</option><option value="0">Kapalı</option></select></label>
              <label className="field"><span className="field-label">Yön</span><select className="field-select" value={stripForm.direction||''} onChange={e=>setStripForm((f:any)=>({...f,direction:e.target.value}))}><option value="">Genel</option><option value="left">Sola</option><option value="right">Sağa</option></select></label>
              <label className="field"><span className="field-label">Hız (sn)</span><input className="field-input" value={stripForm.speed||''} onChange={e=>setStripForm((f:any)=>({...f,speed:e.target.value}))} placeholder="18" /></label>
              <div className="field" style={{gridColumn:'span 2'}}>
                <span className="field-label">Resim / logo</span>
                <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                  <label className="btn btn-outline btn-sm" style={{cursor:'pointer',margin:0}}>
                    Resim seç
                    <input type="file" accept="image/*" hidden onChange={async (e)=>{
                      const f=e.target.files?.[0]; e.target.value='';
                      if(!f) return;
                      const fd=new FormData(); fd.append('file', f);
                      try {
                        const res=await fetch('/api/upload',{method:'POST',body:fd});
                        const data=await res.json().catch(()=>({}));
                        if(res.ok && data.imageUrl) setStripForm((prev:any)=>({...prev,image:data.imageUrl}));
                        else setToast({type:'err',text:data?.error||'Yüklenemedi'});
                      } catch { setToast({type:'err',text:'Yüklenemedi'}); }
                    }} />
                  </label>
                  {stripForm.image ? <button type="button" className="btn btn-ghost btn-sm" onClick={()=>setStripForm((f:any)=>({...f,image:''}))}>Kaldır</button> : null}
                  {stripForm.image ? <img src={stripForm.image} alt="" style={{height:34,width:'auto',maxWidth:120,objectFit:'contain',border:'1px solid #ddd',borderRadius:6,background:'#fff'}} /> : null}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={()=>setStripModal(null)}>Vazgeç</button>
              <button type="button" className="btn btn-primary" onClick={saveStrip} disabled={stripSaving}>{stripSaving ? 'Kaydediliyor...' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div style={{ marginBottom: 14, padding: '12px 14px', borderRadius: 10, fontWeight: 700, fontSize: 14, border: '1px solid', borderColor: toast.type === 'ok' ? '#9CC7AE' : '#E7B8B0', background: toast.type === 'ok' ? '#EDF7F1' : '#FBEAEA', color: toast.type === 'ok' ? '#1E5B47' : '#9F2F2F' }}>
          {toast.text}
        </div>
      )}

      <div className="ad-panel" style={{ marginBottom: 18 }}>
        <div className="filters">
          <select className="field-select" value={draftGroup} onChange={(e) => { setDraftGroup(e.target.value); setDraftMachine('all'); }} style={{ background: "#EAE6DC", color: "#000000" }}>
            <option value="all">Tüm kataloglar</option>
            {mainGroups.map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="field-select" value={draftMachine} onChange={(e) => setDraftMachine(e.target.value)} style={{ background: "#EAE6DC", color: "#000000" }} disabled={draftGroup==='all'}>
            <option value="all">{draftGroup==='all' ? 'Önce katalog seçin' : 'Tüm makinalar'}</option>
            {machinesForGroup.map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="field-select" value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} style={{ background: "#EAE6DC", color: "#000000" }}>
            <option value="all">Aktif / Pasif (Tümü)</option>
            <option value="active">Aktif</option>
            <option value="passive">Pasif</option>
          </select>
          <select className="field-select" value={draftBrand} onChange={(e) => setDraftBrand(e.target.value)} style={{ background: "#EAE6DC", color: "#000000" }}>
            <option value="all">Tüm markalar</option>
            {brandList.map((b: any) => <option key={b.id} value={b.name}>{b.name}</option>)}
          </select>
          <div className="filter-search"><Search size={16} /><input className="filter-input" placeholder="Ürün adı, barkod veya marka ara" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button type="button" className="btn btn-primary" onClick={applyFilters} style={{ minHeight: 42 }}>Ara / Filtrele</button>
        </div>
        {appliedStock !== 'all' && (
          <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--line)', background: '#FFF8E8', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#7A4A00' }}>Stok filtresi aktif: {appliedStock === 'low' ? 'Düşük stok (5 ve altı)' : appliedStock === 'out' ? 'Tükendi' : 'Stokta'}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setAppliedStock('all')}>Stok filtresini kaldır</button>
          </div>
        )}
        {selected.length > 0 && (
          <div className="bulk-bar">
            <span className="bulk-count">{selected.length} ürün seçildi</span>
            <div className="bulk-actions">
              <button className="btn btn-outline btn-sm" onClick={() => bulkPatch({ active: true })}>Aktif yap</button>
              <button className="btn btn-outline btn-sm" onClick={() => bulkPatch({ active: false })}>Pasif yap</button>
              <button className="btn btn-outline btn-sm" onClick={() => bulkPatch({ featured: true })}>Öne çıkar</button>
              <button className="btn btn-outline btn-sm" onClick={() => bulkPatch({ featured: false })}>Öne çıkarmayı kaldır</button>
              <button className="btn btn-outline btn-sm" onClick={() => printLabels(items.filter((p) => selected.includes(p.id)))}><Printer size={14} /> Etiket çıkar</button>
              <button className="btn btn-danger btn-sm" onClick={bulkDelete}>Seçilenleri sil</button>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="ad-form-card">
          <div className="ad-form-head">
            <h2 className="ad-panel-title">{editing ? "Ürünü düzenle" : "Yeni ürün"}</h2>
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Kapat"><X size={18} /></button>
          </div>
          <form onSubmit={save} className="ad-form-grid">
            <div className="field"><label className="field-label">Ürün adı</label><input className="field-input" value={form.name} onChange={(e) => set("name", e.target.value)} required /></div>
            <div className="field"><label className="field-label">Barkod / parça kodu</label><input className="field-input" value={form.sku} onChange={(e) => set("sku", e.target.value)} required placeholder="Örn. 8690000123456 veya NM-RLM-30208" /></div>
            <div className="field">
              <label className="field-label">Marka</label>
              <div style={{display:'flex',gap:8,alignItems:'center'}}>
                <select className="field-select" value={form.brand} onChange={(e) => set("brand", e.target.value)} style={{flex:1}}>
                  <option value="">Marka seçin (isteğe bağlı)</option>
                  {brandList.map((b: any) => <option key={b.id} value={b.name}>{b.name}</option>)}
                </select>
                {selectedBrand && (
                  <>
                    <button type="button" className="icon-btn" title="Markayı düzenle" onClick={async()=>{ const nn = prompt('Marka adını düzenle:', selectedBrand.name); if(!nn || !nn.trim() || nn.trim()===selectedBrand.name) return; const r = await fetch('/api/brands/'+selectedBrand.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nn.trim(),slug:selectedBrand.slug,logoUrl:selectedBrand.logoUrl||'',website:selectedBrand.website||'',order:selectedBrand.order||0,active:selectedBrand.active!==false})}); const d=await r.json().catch(()=>null); if(!r.ok){ alert(d?.error||'Düzenlenemedi'); return;} setBrandList((prev:any[])=>prev.map((x:any)=>x.id===selectedBrand.id?{...x,name:d.name,slug:d.slug}:x)); set('brand', d.name); }}><Pencil size={15} /></button>
                    <button type="button" className="icon-btn danger" title="Markayı sil" onClick={async()=>{ if(!confirm(selectedBrand.name+' silinsin mi?')) return; const r = await fetch('/api/brands/'+selectedBrand.id,{method:'DELETE'}); const d=await r.json().catch(()=>null); if(!r.ok){ alert(d?.error||'Silinemedi'); return;} setBrandList((prev:any[])=>prev.filter((x:any)=>x.id!==selectedBrand.id)); set('brand',''); }}><Trash2 size={15} /></button>
                  </>
                )}
              </div>
              <p className="field-hint">Markayı seçince yanından hızlı düzenleyebilir/silebilirsiniz.</p>
            </div>
                        <div className="field">
              <label className="field-label">Grup / Sayfa</label>
              <select className="field-select" value={(() => { const sel = catList.find(c=>c.id===form.categoryId); if(!sel) return ''; return sel.parentId || sel.id; })()} onChange={(e) => {
                  setNewCatMode(false);
                  const gid = e.target.value;
                  set('categoryId', gid);
                  const g = catList.find(c=>c.id===gid);
                  const slug = (g?.slug || '').toLowerCase();
                  if (slug.includes('makina')) { setBuyCur('EUR'); setSellCur('EUR'); setBuyFx(''); setSellFx(''); set('costPrice',''); set('price',''); }
                  else if (slug.includes('yedek')) { setBuyCur('USD'); setSellCur('USD'); setBuyFx(''); setSellFx(''); set('costPrice',''); set('price',''); }
                }} required={!newCatMode}>
                <option value="">Seçin</option>
                {(() => {
                  const order = ["shima-yedek-parcalari","shima-makinalari","stoll-yedek-parcalari","stoll-makinalari"];
                  const parents = catList.filter((c: any) => !c.parentId);
                  const fixed = order.map((sl) => parents.find((c: any) => c.slug === sl)).filter(Boolean) as any[];
                  const list = fixed.length > 0 ? fixed : parents;
                  return list.map((catalog: any) => (
                    <option key={catalog.id} value={catalog.id}>{catalog.name}</option>
                  ));
                })()}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Makina adı</label>
              {(() => {
                const sel = catList.find(c=>c.id===form.categoryId);
                const groupId = sel ? (sel.parentId || sel.id) : '';
                const children = groupId ? catList.filter(x=>x.parentId===groupId) : [];
                return (
                  <select className="field-select" value={sel?.parentId ? form.categoryId : ''} onChange={(e) => { if(e.target.value) set('categoryId', e.target.value); else if(groupId) set('categoryId', groupId); }} disabled={!groupId}>
                    <option value="">{groupId ? (children.length ? 'Makina seçin' : 'Bu grupta makina yok (önce admin kategoriden ekleyin)') : 'Önce grup seçin'}</option>
                    {children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
                  </select>
                );
              })()}
              <p className="field-hint">Önce grup seçin, sonra makina adı seçin. Makina yoksa Katalog ve Kategoriler &gt; Detay'dan ekleyin.</p>
            </div>

            
            <div className="field">
              <label className="field-label">Alış maliyeti</label>
              <div style={{display:'flex',gap:8}}>
                <input className="field-input" type="number" step="0.01" placeholder="Tutar" value={buyCur==='TL' ? (form.costPrice === '' || form.costPrice===null || form.costPrice===undefined ? '' : form.costPrice) : buyFx} onChange={(e)=>applyFx(e.target.value, buyCur, 'costPrice')} />
                <select className="field-select" style={{width:110,flex:'0 0 110px'}} value={buyCur} onChange={(e)=>{ const c=e.target.value as any; setBuyCur(c); if(c==='TL'){ setBuyFx(''); } else { setBuyFx(''); set('costPrice',''); } }}>
                  <option value="TL">TL</option>
                  {!isMachineGroup(form.categoryId) && <option value="USD">USD</option>}
                  {!isSpareGroup(form.categoryId) && <option value="EUR">EUR</option>}
                </select>
              </div>
              {buyCur!=='TL' && form.costPrice!=='' && <p className="field-hint" style={{margin:'6px 0 0'}}>TL karşılığı: <strong>{form.costPrice} TL</strong> (kur: {buyCur==='USD' ? (rates?.usdAlis || rates?.usdTry) : (rates?.eurAlis || rates?.eurTry) || '...'})</p>}
            </div>
            <div className="field"><label className="field-label">İndirim (%)</label><input className="field-input" type="number" min="0" max="90" placeholder="0" value={form.discountPercent === "" || form.discountPercent === null || form.discountPercent === undefined ? "" : form.discountPercent} onChange={(e) => set("discountPercent", e.target.value)} /></div>
            <div className="field">
              <label className="field-label">Satış fiyatı</label>
              <div style={{display:'flex',gap:8}}>
                <input className="field-input" type="number" step="0.01" placeholder="Tutar" value={sellCur==='TL' ? (form.price === '' || form.price===null || form.price===undefined ? '' : form.price) : sellFx} onChange={(e)=>applyFx(e.target.value, sellCur, 'price')} required={sellCur==='TL'} />
                <select className="field-select" style={{width:110,flex:'0 0 110px'}} value={sellCur} onChange={(e)=>{ const c=e.target.value as any; setSellCur(c); if(c==='TL'){ setSellFx(''); } else { setSellFx(''); set('price',''); } }}>
                  <option value="TL">TL</option>
                  {!isMachineGroup(form.categoryId) && <option value="USD">USD</option>}
                  {!isSpareGroup(form.categoryId) && <option value="EUR">EUR</option>}
                </select>
              </div>
              {sellCur!=='TL' && form.price!=='' && <p className="field-hint" style={{margin:'6px 0 0'}}>TL karşılığı: <strong>{form.price} TL</strong> (kur: {sellCur==='USD' ? (rates?.usdSatis || rates?.usdTry) : (rates?.eurSatis || rates?.eurTry) || '...'})</p>}
            </div>
            <div className="field"><label className="field-label">Stok</label><input className="field-input" type="number" placeholder="0" value={form.stock === "" || form.stock === null || form.stock === undefined ? "" : form.stock} onChange={(e) => set("stock", e.target.value)} /></div>
            <div className="field"><label className="field-label">Kritik stok limiti</label><input className="field-input" type="number" placeholder="5" value={form.lowStockLimit === "" || form.lowStockLimit === null || form.lowStockLimit === undefined ? "" : form.lowStockLimit} onChange={(e) => set("lowStockLimit", e.target.value)} /></div>
            <div className="field ad-span-2"><label className="field-label">Açıklama</label><textarea className="field-textarea" value={form.description} onChange={(e) => set("description", e.target.value)} /></div>
            <div className="field ad-span-2">
              <label className="field-label">Ürün görselleri ({form.images?.length || 0})</label>
              <div className="upload-row">
                <label className="btn btn-outline btn-sm upload-btn">
                  <Upload size={15} /> Görsel yükle (çoklu)
                  <input type="file" accept="image/*" multiple hidden onChange={(e) => { const files = e.target.files; if (files && files.length) upload(files).catch((er) => setMsg(er.message)); e.target.value = ""; }} />
                </label>
                <span className="field-hint" style={{ marginTop: 0 }}>JPG, PNG, WEBP · 4K/8K destekli</span>
              </div>
              {form.images?.length > 0 && (
                <div className="thumb-grid">
                  {form.images.map((src: string, idx: number) => (
                    <div key={`${src}-${idx}`} className="thumb">
                      <img src={src} alt={`Görsel ${idx + 1}`} />
                      <button type="button" className="thumb-remove" aria-label="Görseli kaldır" onClick={() => removeImage(idx)}><X size={12} /></button>
                      {idx === 0 && <span className="thumb-main">Ana</span>}
                    </div>
                  ))}
                </div>
              )}
              <p className="field-hint">Orijinal dosya <code>public/uploads/originals</code> altında tam çözünürlükte saklanır; sayfada yüksek kaliteli optimize kopya gösterilir.</p>
            </div>
            <div className="field checks">
              <label className="check"><input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} /> Öne çıkan</label>
              <label className="check"><input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} /> Aktif</label>
            </div>
            {msg && <p className="form-err ad-span-2">{msg}</p>}
            <div className="ad-span-2">
              <AdminBadgePicker value={form.badgesJson || "[]"} onChange={(json) => set("badgesJson", json)} previewImage={form.imageUrl || (form.images && form.images[0]) || null} />
            </div>
            <div className="ad-form-actions ad-span-2">
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Kaydediliyor..." : (editing ? "Güncelle" : "Ürünü ekle")}</button>
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>İptal</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-market-rates" style={{margin:'8px 0 12px'}}>
        <MarketRatesLive compact />
      </div>
      <div className="ad-panel">
        <div className="ad-panel-head" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <h2 className="ad-panel-title">Ürün listesi ({filtered.length} / {items.length})</h2>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <span style={{fontSize:12,fontWeight:700,color:'#444'}}>Gösterim:</span>
            <button type="button" className={`btn btn-sm ${listCur==='ORIGINAL' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setListCur('ORIGINAL')}>Orijinal (girdiğim kur)</button>
            <button type="button" className={`btn btn-sm ${listCur==='USD' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setListCur('USD')}>USD</button>
            <button type="button" className={`btn btn-sm ${listCur==='EUR' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setListCur('EUR')}>EUR</button>
            <button type="button" className={`btn btn-sm ${listCur==='TL' ? 'btn-primary' : 'btn-outline'}`} onClick={()=>setListCur('TL')}>TL</button>
            <button type="button" className="btn btn-sm btn-outline" onClick={()=>setShowCost(v=>!v)} style={{marginLeft:8}}>{showCost ? 'Alış Gizle' : 'Alış Göster'}</button>
          </div>
        </div>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th><input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Tümünü seç" /></th><th>Ürün</th><th>Barkod</th><th>Kategori</th><th>Alış</th><th>Satış</th><th>Stok</th><th>Durum</th><th></th></tr></thead>
            <tbody>
              {filtered.map((p) => {
                const discounted = p.discountPercent > 0 ? p.price * (1 - p.discountPercent / 100) : p.price;
                const low = p.stock <= (p.lowStockLimit ?? 5);
                return (
                <tr key={p.id}>
                  <td><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} aria-label={`${p.name} seç`} /></td>
                  <td><div className="p-cell"><span className="p-cell-name">{p.name}</span>{p.featured && <span className="badge badge-brass">Öne çıkan</span>}</div></td>
                  <td className="mono">{p.sku}</td>
                  <td>{p.category?.name}</td>
                  <td className="muted">
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <span>{(() => {
                        if (!showCost) return '*****';
                        const cur2 = (p.currency || 'USD').toUpperCase();
                        const o2 = Number((p as any).costOriginal || 0);
                        const usd = Number(rates?.usdSatis||rates?.usdTry||0);
                        const eur = Number(rates?.eurSatis||rates?.eurTry||0);
                        const tl2 = (o2 > 0 && cur2==='USD' && usd) ? o2*usd : (o2 > 0 && cur2==='EUR' && eur) ? o2*eur : (o2 > 0 && cur2==='TL' ? o2 : Number(p.costPrice||0));
                        if (listCur==='ORIGINAL') {
                          if (o2 > 0 && cur2==='USD') return '$' + o2.toFixed(2);
                          if (o2 > 0 && cur2==='EUR') return '€' + o2.toFixed(2);
                          if (o2 > 0 && cur2==='TL') return formatPrice(o2);
                          return formatPrice(p.costPrice);
                        }
                        if (listCur==='USD') {
                          if (o2 > 0 && cur2 === 'USD') return '$' + o2.toFixed(2); // sabit
                          if (usd && tl2 > 0) return '$' + (tl2/usd).toFixed(2);
                          return '$0.00';
                        }
                        if (listCur==='EUR') {
                          if (o2 > 0 && cur2 === 'EUR') return '€' + o2.toFixed(2); // sabit
                          if (eur && tl2 > 0) return '€' + (tl2/eur).toFixed(2);
                          return '€0.00';
                        }
                        // TL
                        return formatPrice(tl2);
                      })()}</span>
                      <button type="button" className="btn btn-outline btn-sm" onClick={()=>setShowCost(v=>!v)} style={{padding:'2px 8px',minHeight:24,fontSize:11}}>{showCost ? 'Gizle' : 'Göster'}</button>
                    </div>
                  </td>
                  <td>{(() => {
                    const fmtVal = (v:number, orig?: number | null) => {
                      const cur = (p.currency || 'USD').toUpperCase();
                      const o = Number(orig || 0);
                      const usd = Number(rates?.usdSatis || rates?.usdTry || 0);
                      const eur = Number(rates?.eurSatis || rates?.eurTry || 0);
                      // Her zaman USD/EUR SATIŞ kurunu baz al (canlı)
                      const liveTl = (val:number) => {
                        if (val > 0 && cur === 'USD' && usd) return val * usd;
                        if (val > 0 && cur === 'EUR' && eur) return val * eur;
                        if (val > 0 && cur === 'TL') return val;
                        return Number(v || 0);
                      };
                      if (listCur === 'ORIGINAL' || listCur === 'TL') {
                        const tl = liveTl(o);
                        if (listCur === 'ORIGINAL') {
                          if (o > 0 && cur === 'USD') return '$' + o.toFixed(2);
                          if (o > 0 && cur === 'EUR') return '€' + o.toFixed(2);
                          if (o > 0 && cur === 'TL') return formatPrice(o);
                        }
                        return formatPrice(tl);
                      }
                      if (listCur === 'USD') {
                        if (o > 0 && cur === 'USD') return '$' + o.toFixed(2);
                        const tl = liveTl(o);
                        if (usd && tl > 0) return '$' + (tl / usd).toFixed(2);
                        return '$0.00';
                      }
                      if (listCur === 'EUR') {
                        if (o > 0 && cur === 'EUR') return '€' + o.toFixed(2);
                        const tl = liveTl(o);
                        if (eur && tl > 0) return '€' + (tl / eur).toFixed(2);
                        return '€0.00';
                      }
                      return formatPrice(v);
                    };
                    {
                      const origPrice = Number(p.priceOriginal || 0);
                      const origDisc = (p.discountPercent > 0 && origPrice > 0) ? origPrice * (1 - p.discountPercent / 100) : origPrice;
                      if (p.discountPercent > 0) return <div><div>{fmtVal(discounted, origDisc)}</div><div className="muted" style={{fontSize:12,textDecoration:"line-through"}}>{fmtVal(p.price, origPrice)}</div></div>;
                      return fmtVal(p.price, origPrice);
                    }
                  })()}</td>
                  <td><span>{p.stock}</span></td>
                  <td><span className={`status-pill ${p.active ? "s-tamamlandi" : "s-iptal"}`}>{p.active ? "Aktif" : "Pasif"}</span></td>
                  <td className="actions">
                    <button className="icon-btn" aria-label="Kurları yenile" title="Kurları yenile" onClick={() => { void refreshRates(); }} style={{display:'inline-flex',alignItems:'center',justifyContent:'center'}}>
                      <RefreshCw size={15} style={{animation: ratesLoading ? 'spin 0.8s linear infinite' : 'none'}} />
                    </button>
                    <button className="icon-btn" aria-label="Şerit ayarı" title="Şerit ayarı" onClick={() => openStrip(p)} style={{fontSize:11,fontWeight:800,width:'auto',padding:'0 8px'}}>Şerit</button>
                    <button className="icon-btn" aria-label="Etiket yazdır" onClick={() => printLabels([p])}><Printer size={15} /></button>
                    <button className="icon-btn" aria-label="Düzenle" onClick={() => openEdit(p)}><Pencil size={15} /></button>
                    <button className="icon-btn danger" aria-label="Sil" onClick={() => del(p.id)}><Trash2 size={15} /></button>
                  </td>
                </tr>
              );})}
              {filtered.length === 0 && <tr><td colSpan={9} className="ad-empty">Filtreye uygun ürün yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {labelRows && (
        <div className="lb-overlay" onClick={() => setLabelRows(null)}>
          <div className="lb-modal" role="dialog" aria-modal="true" aria-label="Etiket çıkar" onClick={(e) => e.stopPropagation()}>
            <div className="lb-head">
              <div><p className="lb-kicker">Etiket</p><h3 className="lb-title">Etiket çıkar · {labelRows.length} ürün</h3></div>
              <button type="button" className="icon-btn" onClick={() => setLabelRows(null)} aria-label="Kapat"><X size={18} /></button>
            </div>
            <div className="lb-body">
              <div className="lb-opts">
                <label className="check"><input type="checkbox" checked={labelOpts.logo} onChange={(e) => setLabelOpt("logo", e.target.checked)} /> Logo / mağaza adı</label>
                <label className="check"><input type="checkbox" checked={labelOpts.name} onChange={(e) => setLabelOpt("name", e.target.checked)} /> Ürün adı</label>
                <label className="check"><input type="checkbox" checked={labelOpts.sku} onChange={(e) => setLabelOpt("sku", e.target.checked)} /> SKU / barkod metni</label>
                <label className="check"><input type="checkbox" checked={labelOpts.barcode} onChange={(e) => setLabelOpt("barcode", e.target.checked)} /> Barkod çizgisi (Code39)</label>
                <label className="check"><input type="checkbox" checked={labelOpts.brand} onChange={(e) => setLabelOpt("brand", e.target.checked)} /> Marka</label>
                <label className="check"><input type="checkbox" checked={labelOpts.price} onChange={(e) => setLabelOpt("price", e.target.checked)} /> Fiyat</label>

                <div className="field" style={{ marginTop: 10 }}>
                  <label className="field-label">Åablon</label>
                  <select className="field-select" value={labelOpts.template} onChange={(e) => setLabelOpt("template", e.target.value)}>
                    <option value="classic">Klasik</option>
                    <option value="compact">Kompakt</option>
                    <option value="barcode">Barkod odaklı</option>
                  </select>
                </div>
                <div className="field-grid-2" style={{ marginTop: 10 }}>
                  <div className="field">
                    <label className="field-label">Genişlik (mm)</label>
                    <input className="field-input" type="number" min={30} max={120} value={labelOpts.widthMm} onChange={(e) => setLabelOpt("widthMm", e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field-label">Yükseklik (mm)</label>
                    <input className="field-input" type="number" min={20} max={120} value={labelOpts.heightMm} onChange={(e) => setLabelOpt("heightMm", e.target.value)} />
                  </div>
                </div>
                <p className="field-hint" style={{ marginTop: 6 }}>Örn: 70 x 40 mm. Her ürün için yazdırmadan önce değiştirebilirsin.</p>
              </div>

              <div className="lb-preview">
                <p className="lb-preview-label">Önizleme</p>
                {(() => {
                  const p0 = labelRows[0];
                  const w = Math.max(30, Number(labelOpts.widthMm) || 70);
                  const h = Math.max(20, Number(labelOpts.heightMm) || 40);
                  return (
                    <div className={`label-card label-tpl-${labelOpts.template}`} style={{ fontFamily: labelFont, width: `${w}mm`, minHeight: `${h}mm`, maxWidth: "100%" }}>
                      {labelOpts.logo && <div className="label-brand">{storeLogo ? <img src={storeLogo} alt="" style={{maxHeight:24,maxWidth:90,objectFit:"contain"}} /> : storeName}</div>}
                      {labelOpts.name && <p className="label-name">{p0.name}</p>}
                      {labelOpts.brand && p0.brand && <p className="label-sku">Marka: {p0.brand}</p>}
                      {labelOpts.price && <p className="label-price">{formatPrice(p0.price)}</p>}
                      {labelOpts.sku && <p className="label-sku">{p0.sku}</p>}
                      {labelOpts.barcode && p0.sku && <div className="label-barcode"><Barcode39 value={p0.sku} height={labelOpts.template === "barcode" ? 42 : 30} /></div>}
                    </div>
                  );
                })()}
              </div>
            </div>
            <div className="lb-foot">
              <button type="button" className="btn btn-outline" onClick={() => setLabelRows(null)}>İptal</button>
              <button type="button" className="btn btn-primary" onClick={doPrint}><Printer size={15} /> Yazdır</button>
            </div>
          </div>
        </div>
      )}

      <div className="label-print" aria-hidden="true">
        {labels.map((p) => {
          const w = Math.max(30, Number(labelOpts.widthMm) || 70);
          const h = Math.max(20, Number(labelOpts.heightMm) || 40);
          return (
          <div key={p.id} className={`label-card label-tpl-${labelOpts.template}`} style={{ fontFamily: labelFont, width: `${w}mm`, minHeight: `${h}mm` }}>
            {labelOpts.logo && <div className="label-brand">{storeLogo ? <img src={storeLogo} alt="" style={{maxHeight:24,maxWidth:90,objectFit:"contain"}} /> : storeName}</div>}
            {labelOpts.name && <p className="label-name">{p.name}</p>}
            {labelOpts.brand && p.brand && <p className="label-sku">Marka: {p.brand}</p>}
            {labelOpts.price && <p className="label-price">{formatPrice(p.price)}</p>}
            {labelOpts.sku && <p className="label-sku">{p.sku}</p>}
            {labelOpts.barcode && p.sku && <div className="label-barcode"><Barcode39 value={p.sku} height={labelOpts.template === "barcode" ? 42 : 30} /></div>}
          </div>
        );})}
      </div>

      <style>{`
        .ad-form-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 24px; margin-bottom: 20px; }
        .ad-form-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 20px; }
        .ad-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 20px; }
        .ad-span-2 { grid-column: span 2; }
        .ad-form-actions { display: flex; gap: 10px; padding-top: 8px; }
        .filters { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)) auto; gap: 12px; padding: 18px; border-bottom: 1px solid var(--line); background: #FCFCFA; align-items: end; }
        .filter-search { display: flex; align-items: center; gap: 10px; border: 1px solid var(--line-strong); border-radius: 6px; padding: 0 12px; background: #fff; color: var(--ink-3); }
        .filter-input { border: none; outline: none; background: transparent; width: 100%; min-height: 42px; font-size: 14px; color: var(--ink); }
        .bulk-bar { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 18px; background: #F7F6F3; flex-wrap: wrap; }
        .bulk-count { font-size: 13px; font-weight: 600; color: var(--ink); }
        .bulk-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .p-cell { display: flex; align-items: center; gap: 10px; }
        .p-cell-name { font-weight: 500; color: var(--ink); }
        .actions { display: flex; gap: 4px; justify-content: flex-end; }
        .icon-btn { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; color: var(--ink-2); border: none; background: transparent; cursor: pointer; }
        .icon-btn:hover { background: rgba(24,25,24,0.05); color: var(--ink); }
        .icon-btn.danger:hover { color: var(--danger); background: var(--danger-pale); }
        .upload-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .upload-btn { cursor: pointer; }
        .upload-ok { font-size: 13px; color: var(--accent); }
        .thumb-grid { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
        .thumb { position: relative; width: 96px; height: 76px; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: #EFEEEA; }
        .thumb img { width: 100%; height: 100%; object-fit: cover; }
        .thumb-remove { position: absolute; top: 4px; right: 4px; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: rgba(24,25,24,0.72); color: #fff; }
        .thumb-remove:hover { background: var(--danger); }
        .thumb-main { position: absolute; bottom: 4px; left: 4px; padding: 2px 6px; border-radius: 3px; background: rgba(30,91,71,0.9); color: #fff; font-size: 9px; font-family: var(--font-mono), monospace; text-transform: uppercase; letter-spacing: 0.06em; }
        .checks { display: flex; gap: 18px; align-items: center; padding-top: 28px; }
        .check { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: var(--ink); }
        .form-err { color: var(--danger); font-size: 14px; margin: 0; }
        .quick-cat { margin-top: 10px; display: grid; gap: 8px; padding: 12px; border: 1px solid var(--line); border-radius: 10px; background: #FBFAF7; }
        .quick-cat-actions { display: flex; gap: 8px; }
        .lb-overlay { position: fixed; inset: 0; background: rgba(24,25,24,0.42); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .lb-modal { width: min(560px, 100%); max-height: 90vh; overflow-y: auto; background: var(--bg); border-radius: 16px; box-shadow: 0 24px 60px rgba(24,25,24,0.24); }
        .lb-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 20px 22px; background: #fff; border-bottom: 1px solid var(--line); }
        .lb-kicker { margin: 0; font-family: var(--font-mono), monospace; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-3); }
        .lb-title { margin: 6px 0 0; font-size: 20px; font-weight: 600; color: var(--ink); }
        .lb-body { padding: 20px 22px; }
        .lb-opts { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
        .lb-size { display: flex; align-items: center; gap: 10px; margin-left: auto; }
        .lb-size .field-select { min-height: 38px; width: auto; }
        .lb-preview { margin-top: 18px; }
        .lb-preview-label { margin: 0 0 8px; font-family: var(--font-mono), monospace; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); }
        .lb-preview .label-card { width: 300px; max-width: 100%; border: 1px solid var(--line); border-radius: 8px; padding: 16px; background: #fff; }
        .label-brand { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; margin-bottom: 8px; font-family: var(--font-mono), monospace; color: #111; }
        .label-name { font-size: 16px; font-weight: 700; margin: 0 0 6px; color: #111; line-height: 1.3; }
        .label-sku { font-size: 12px; font-family: var(--font-mono), monospace; margin: 0 0 4px; color: #444; }
        .label-price { font-size: 18px; font-weight: 700; margin: 8px 0 0; color: #111; }
        .label-sm .label-name { font-size: 13px; } .label-sm .label-price { font-size: 15px; } .label-sm .label-brand { font-size: 10px; }
        .label-lg .label-name { font-size: 20px; } .label-lg .label-price { font-size: 22px; } .label-lg .label-brand { font-size: 13px; }
        .lb-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 22px; background: #fff; border-top: 1px solid var(--line); }
        @media (max-width: 1100px) { .filters { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 800px) { .ad-form-grid { grid-template-columns: 1fr; } .ad-span-2 { grid-column: span 1; } .filters { grid-template-columns: 1fr; } }
        .stock-warn { color: #D60000; font-weight: 800; display: inline-flex; align-items: center; gap: 4px; }
        .stock-blink { animation: stockBlink 0.9s ease-in-out infinite; background: #FFE1E1; border: 2px solid #FF3B3B; border-radius: 8px; padding: 4px 10px; box-shadow: 0 0 0 2px rgba(255,59,59,0.12); }
        @keyframes stockBlink { 0%,100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 rgba(255,59,59,0.0); } 50% { opacity: .35; transform: scale(1.04); box-shadow: 0 0 0 6px rgba(255,59,59,0.18); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
