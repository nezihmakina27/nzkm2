"use client";
import React, { useState } from "react";
import { Pencil, Trash2, Plus, X, ArrowUp, ArrowDown, Upload, ImageIcon } from "lucide-react";
import { CATEGORY_ICON_NAMES, CATEGORY_ICONS } from "@/components/category-icon";

type C = { id: string; name: string; slug: string; description: string; icon: string; image: string; order: number; count: number; parentId: string; parentName: string };
const empty = { name: "", slug: "", description: "", icon: "", image: "", order: 0, parentId: "" };

export function AdminCategories({ initial }: { initial: C[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [quickCatalog, setQuickCatalog] = useState("");
  const [quickBusy, setQuickBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [machineName, setMachineName] = useState("");
  const [machineBusy, setMachineBusy] = useState(false);
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const uploadImage = async (file: File) => {
    setUploading(true); setMsg("");
    try {
      const fd = new FormData(); fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Yükleme başarısız");
      set("image", data.imageUrl);
    } catch (e: any) { setMsg(e.message || "Görsel yüklenemedi"); }
    finally { setUploading(false); }
  };

  const catalogs = items.filter((i) => !i.parentId);
  const parentOptions = catalogs.filter((i) => i.id !== editing);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    const url = editing ? `/api/categories/${editing}` : "/api/categories";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error || "Hata"); return; }
    const normalized: C = {
      ...data,
      description: data.description || "",
      icon: data.icon || "",
      image: data.image || "",
      parentId: data.parentId || "",
      parentName: items.find((i) => i.id === (data.parentId || ""))?.name || (data.parentId ? "" : ""),
      count: editing ? (items.find((i) => i.id === editing)?.count || 0) : 0,
    };
    setItems((prev) => {
      const next = editing ? prev.map((p) => (p.id === editing ? normalized : p)) : [...prev, normalized];
      // parent adı değişmiş olabilir
      return next.map((c) => ({ ...c, parentName: c.parentId ? (next.find((p) => p.id === c.parentId)?.name || c.parentName) : "" }))
        .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "tr"));
    });
    setOpen(false); setEditing(null); setForm(empty);
  };

  const del = async (id: string) => {
    if (!confirm("Bu kaydı silmek istiyor musunuz?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { alert(data.error || "Silinemedi"); return; }
    setItems((prev) => prev.filter((p) => p.id !== id && p.parentId !== id).map((c) => c.parentId === id ? { ...c, parentId: "", parentName: "" } : c));
  };

  const move = async (id: string, dir: -1 | 1) => {
    const row = items.find((x) => x.id === id);
    if (!row) return;
    // aynı seviyede sırala (kataloglar kendi aralarında, bir katalogun alt kategorileri kendi aralarında)
    const siblings = items.filter((c) => (c.parentId || "") === (row.parentId || "")).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "tr"));
    const idx = siblings.findIndex((c) => c.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= siblings.length) return;
    const a = siblings[idx], b = siblings[target];
    const aOrder = a.order, bOrder = b.order;
    const newA = { ...a, order: bOrder === aOrder ? bOrder + dir : bOrder };
    const newB = { ...b, order: aOrder === bOrder ? aOrder - dir : aOrder };
    await Promise.all([
      fetch(`/api/categories/${a.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newA) }),
      fetch(`/api/categories/${b.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newB) }),
    ]);
    setItems((prev) => prev.map((c) => c.id === newA.id ? { ...c, order: newA.order } : c.id === newB.id ? { ...c, order: newB.order } : c).sort((x, y) => x.order - y.order || x.name.localeCompare(y.name, "tr")));
  };

  const addQuickCatalog = async () => {
    const name = quickCatalog.trim();
    if (!name) return;
    setQuickBusy(true); setMsg("");
    const res = await fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, parentId: "" }) });
    const data = await res.json();
    setQuickBusy(false);
    if (!res.ok) { setMsg(data.error || "Katalog eklenemedi"); return; }
    const normalized: C = { ...data, description: data.description || "", icon: data.icon || "", image: data.image || "", parentId: "", parentName: "", count: 0 };
    setItems((prev) => [...prev, normalized].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "tr")));
    setForm((f: any) => ({ ...f, parentId: data.id }));
    setQuickCatalog("");
  };

  const sorted = [...items].sort((a, b) => {
    const aTop = a.parentId ? (items.find((x) => x.id === a.parentId)?.order ?? 9999) : a.order;
    const bTop = b.parentId ? (items.find((x) => x.id === b.parentId)?.order ?? 9999) : b.order;
    if (aTop !== bTop) return aTop - bTop;
    if (!!a.parentId !== !!b.parentId) return a.parentId ? 1 : -1;
    return a.order - b.order || a.name.localeCompare(b.name, "tr");
  });

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1 className="ad-title">Katalog ve Kategoriler</h1>
          <p className="ad-lead">Önce katalog (üst grup), sonra onun altına kategori ekleyin. Ürünler kategorilere bağlanır.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus size={16} /> Yeni kayıt</button>
      </div>

      {open && (
        <div className="ad-form-card">
          <div className="ad-form-head">
            <h2 className="ad-panel-title">{editing ? "Kaydı düzenle" : "Yeni katalog / kategori"}</h2>
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Kapat"><X size={18} /></button>
          </div>
          <form onSubmit={save} className="ad-form-grid">
            <div className="field">
              <label className="field-label">Ad</label>
              <input className="field-input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder={form.parentId ? "Örn. Bilyalı Rulman" : "Örn. Rulmanlar"} required />
            </div>
            <div className="field">
              <label className="field-label">Katalog (üst grup)</label>
              <select className="field-select" value={form.parentId || ""} onChange={(e) => set("parentId", e.target.value)}>
                <option value="">— Bu bir katalogdur (üst seviye)</option>
                {parentOptions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
              <p className="field-hint">Boş bırakırsanız katalog oluşur. Katalog seçerseniz bunun altına kategori oluşur.</p>
            </div>
            <div className="field">
              <label className="field-label">Hızlı katalog ekle</label>
              <div className="quick-add">
                <input className="field-input" value={quickCatalog} onChange={(e) => setQuickCatalog(e.target.value)} placeholder="Yeni katalog adı" />
                <button type="button" className="btn btn-outline btn-sm" onClick={addQuickCatalog} disabled={quickBusy || !quickCatalog.trim()}>{quickBusy ? "..." : "Ekle"}</button>
              </div>
              <p className="field-hint">Listede yoksa katalog adını yazıp ekleyin; otomatik seçilir.</p>
            </div>
            <div className="field">
              <label className="field-label">Sıra</label>
              <input className="field-input" type="number" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">Slug (boş bırakılabilir)</label>
              <input className="field-input" value={form.slug} onChange={(e) => set("slug", e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">Açıklama</label>
              <input className="field-input" value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>
            <div className="field ad-span-2">
              <span className="field-label">İkon</span>
              <div className="icon-picker" role="listbox" aria-label="Kategori ikonu">
                {CATEGORY_ICON_NAMES.map((name) => {
                  const Icon = CATEGORY_ICONS[name];
                  const active = form.icon === name;
                  return (
                    <button key={name} type="button" className={`icon-option ${active ? "active" : ""}`} onClick={() => set("icon", active ? "" : name)} aria-pressed={active} title={name}>
                      <Icon size={18} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
              <p className="field-hint">{form.icon ? `Seçili ikon: ${form.icon}` : "İkon seçilmezse ada göre otomatik atanır."}</p>
            </div>

            <div className="field ad-span-2">
              <span className="field-label">Kategori görseli (opsiyonel)</span>
              <div className="logo-row">
                <div className="logo-box" aria-label="Kategori görseli">
                  {form.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.image} alt={form.name || "Kategori görseli"} className="logo-img" />
                  ) : (
                    <span className="logo-empty"><ImageIcon size={20} /></span>
                  )}
                </div>
                <div className="logo-actions">
                  <label className="btn btn-outline btn-sm upload-btn">
                    <Upload size={14} /> {uploading ? "Yükleniyor..." : "Görsel yükle"}
                    <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f).catch(()=>{}); e.target.value=""; }} />
                  </label>
                  {form.image && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("image", "")}>Görseli kaldır</button>}
                  <p className="field-hint" style={{ margin: 0 }}>İkon yerine veya yanında görsel kullanılabilir.</p>
                </div>
              </div>
            </div>
            {msg && <p className="form-err ad-span-2">{msg}</p>}
            <div className="ad-form-actions ad-span-2">
              <button className="btn btn-primary" type="submit">{editing ? "Güncelle" : "Kaydet"}</button>
              <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>İptal</button>
            </div>
          </form>
        </div>
      )}

      <div className="ad-panel">
        <div className="ad-panel-head"><h2 className="ad-panel-title">Liste ({catalogs.length} katalog, {items.length - catalogs.length} kategori)</h2></div>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Sıra</th><th>İkon</th><th>Ad</th><th>Tür</th><th>Katalog</th><th>Ürün</th><th></th></tr></thead>
            <tbody>
              {sorted.map((c) => {
                const Icon = CATEGORY_ICONS[c.icon] || CATEGORY_ICONS["package"];
                const isCatalog = !c.parentId;
                const siblings = items.filter((x) => (x.parentId || "") === (c.parentId || ""));
                const pos = siblings.sort((a,b)=>a.order-b.order).findIndex((x)=>x.id===c.id);
                return (
                  <React.Fragment key={c.id}>
                  <tr className={isCatalog ? "row-catalog" : ""}>
                    <td>
                      <div className="order-cell">
                        <span className="order-val">{c.order}</span>
                        <button className="mini-btn" aria-label="Yukarı taşı" disabled={pos === 0} onClick={() => move(c.id, -1)}><ArrowUp size={13} /></button>
                        <button className="mini-btn" aria-label="Aşağı taşı" disabled={pos === siblings.length - 1} onClick={() => move(c.id, 1)}><ArrowDown size={13} /></button>
                      </div>
                    </td>
                    <td><span className="cat-icon-cell">{c.image ? <img src={c.image} alt="" className="cat-img-cell" /> : <Icon size={17} aria-hidden="true" />}</span></td>
                    <td style={{ color: "var(--ink)", fontWeight: 600 }}>{isCatalog ? c.name : <span className="cat-child-name"><span className="cat-branch" aria-hidden="true">↳</span>{c.name}</span>}</td>
                    <td>{isCatalog ? <span className="type-pill catalog">Katalog</span> : <span className="type-pill">Kategori</span>}</td>
                    <td>{isCatalog ? <span className="muted">—</span> : <span className="parent-pill">{c.parentName || "Katalog"}</span>}</td>
                    <td><span className="count-pill">{c.count} ürün</span></td>
                    <td className="actions">
                      {isCatalog && <button className="btn btn-outline btn-sm" style={{height:32,padding:'0 10px',fontSize:12}} onClick={() => { setDetailId(detailId===c.id?null:c.id); setMachineName(""); }}>Detay</button>}
                      <button className="icon-btn" aria-label="Düzenle" onClick={() => { setEditing(c.id); setForm({ name: c.name, slug: c.slug, description: c.description, icon: c.icon, image: c.image || "", order: c.order, parentId: c.parentId }); setOpen(true); }}><Pencil size={15} /></button>
                      {!["shima-yedek-parcalari","shima-makinalari","stoll-yedek-parcalari","stoll-makinalari"].includes(c.slug) ? (
                        <button className="icon-btn danger" aria-label="Sil" onClick={() => del(c.id)}><Trash2 size={15} /></button>
                      ) : <span style={{fontSize:11,color:'#666',fontWeight:700,padding:'0 6px'}}>Sabit</span>}
                    </td>
                  </tr>
                  {detailId === c.id && isCatalog && (
                    <tr>
                      <td colSpan={7} style={{ background:'#F8FAFC', padding:16 }}>
                        <div style={{ display:'flex', gap:16, flexWrap:'wrap', alignItems:'flex-start', justifyContent:'space-between' }}>
                          <div style={{ minWidth:260, flex:1 }}>
                            <div style={{ fontWeight:700, marginBottom:8, color:'#111' }}>Makina adları ({items.filter(x=>x.parentId===c.id).length})</div>
                            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                              {items.filter(x=>x.parentId===c.id).sort((a,b)=>a.order-b.order||a.name.localeCompare(b.name,'tr')).map(m => (
                                <span key={m.id} style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'8px 10px', background:'#fff', border:'1px solid #d9d9d4', borderRadius:8, fontSize:13, color:'#111' }}>
                                  {m.name}
                                  <button className="icon-btn danger" style={{width:26,height:26}} aria-label="Sil" onClick={() => del(m.id)}><Trash2 size={13} /></button>
                                </span>
                              ))}
                              {items.filter(x=>x.parentId===c.id).length === 0 && <span style={{fontSize:13,color:'#555'}}>Henüz makina eklenmedi.</span>}
                            </div>
                          </div>
                          <div style={{ minWidth:280 }}>
                            <div style={{ fontWeight:700, marginBottom:8, color:'#111' }}>Makina ekle</div>
                            <div style={{ display:'flex', gap:8 }}>
                              <input className="field-input" value={machineName} onChange={(e)=>setMachineName(e.target.value)} placeholder="Makina adı (örn. SSG 122)" />
                              <button type="button" className="btn btn-primary btn-sm" disabled={machineBusy || !machineName.trim()} onClick={async ()=>{
                                const name = machineName.trim(); if(!name) return;
                                setMachineBusy(true); setMsg("");
                                const res = await fetch('/api/categories', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, parentId: c.id }) });
                                const data = await res.json();
                                setMachineBusy(false);
                                if(!res.ok){ setMsg(data.error || 'Makina eklenemedi'); return; }
                                const normalized = { ...data, description:data.description||'', icon:data.icon||'', image:data.image||'', parentId:data.parentId||c.id, parentName:c.name, count:0 };
                                setItems(prev => [...prev, normalized].sort((a,b)=>a.order-b.order || a.name.localeCompare(b.name,'tr')));
                                setMachineName('');
                              }}>{machineBusy ? '...' : 'Ekle'}</button>
                            </div>
                            <p style={{margin:'8px 0 0',fontSize:12,color:'#555'}}>Eklediğiniz makinalar ürün sayfasında sol menüde görünür.</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                );
              })}
              {items.length === 0 && <tr><td colSpan={7} className="ad-empty">Henüz katalog yok. Önce bir katalog, sonra altına kategori ekleyin.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .ad-form-card { background:#fff; border:1px solid rgba(24,25,24,0.10); border-radius:16px; padding:24px; margin-bottom:20px; }
        .ad-form-head { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; }
        .ad-form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 20px; }
        .ad-span-2 { grid-column:span 2; } .ad-form-actions { display:flex; gap:10px; padding-top:8px; }
        .quick-add { display:flex; gap:8px; align-items:center; }
        .quick-add .field-input { flex:1; }
        .icon-picker { display:grid; grid-template-columns:repeat(auto-fill, minmax(42px, 1fr)); gap:6px; padding:12px; border:1px solid var(--line); border-radius:10px; background:#FBFAF7; max-height:260px; overflow-y:auto; }
        .icon-option { width:100%; aspect-ratio:1; display:flex; align-items:center; justify-content:center; border-radius:8px; border:1px solid transparent; color:var(--ink-2); background:transparent; cursor:pointer; }
        .icon-option:hover { background:#fff; border-color:var(--line); color:var(--ink); }
        .icon-option.active { background:var(--accent-pale); border-color:rgba(30,91,71,0.3); color:var(--accent); }
        .logo-row { display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
        .logo-box { width:120px; height:72px; border:1px solid var(--line); border-radius:10px; background:#FBFAF7; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .logo-img { width:100%; height:100%; object-fit:contain; padding:8px; }
        .logo-empty { color:var(--ink-3); display:flex; }
        .logo-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
        .upload-btn { cursor:pointer; }
        .cat-img-cell { width:28px; height:28px; object-fit:contain; border-radius:6px; }
        .order-cell { display:flex; align-items:center; gap:4px; }
        .order-val { font-family:var(--font-mono), monospace; font-size:12px; color:var(--ink-3); min-width:18px; }
        .mini-btn { width:24px; height:24px; display:inline-flex; align-items:center; justify-content:center; border-radius:4px; color:var(--ink-2); background:transparent; border:1px solid var(--line); cursor:pointer; }
        .mini-btn:hover:not(:disabled) { background:rgba(24,25,24,.05); color:var(--ink); }
        .mini-btn:disabled { opacity:0.35; cursor:default; }
        .cat-icon-cell { width:32px; height:32px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; background:#FBFAF7; border:1px solid var(--line); color:var(--accent); }
        .cat-child-name { display:inline-flex; align-items:center; gap:8px; font-weight:500; }
        .cat-branch { color:var(--brass, #A97A28); font-size:13px; }
        .row-catalog td { background:#FCFCFA; }
        .type-pill { display:inline-flex; padding:4px 9px; border-radius:4px; background:#F0EFEB; color:var(--ink-2); font-size:11px; font-weight:600; }
        .type-pill.catalog { background:#F5F0E3; color:#7A5618; }
        .count-pill { display:inline-flex; padding:4px 9px; border-radius:999px; background:#E7EFEB; color:#1E5B47; font-size:12px; font-weight:500; }
        .parent-pill { display:inline-flex; padding:3px 8px; border-radius:4px; background:#FBFAF7; border:1px solid var(--line); color:var(--ink-2); font-size:12px; }
        .actions{display:flex;gap:4px;justify-content:flex-end;} .icon-btn{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;color:var(--ink-2);border:none;background:transparent;cursor:pointer;}
        .icon-btn:hover{background:rgba(24,25,24,.05);color:var(--ink);} .icon-btn.danger:hover{color:var(--danger);background:var(--danger-pale);}
        .form-err{color:var(--danger);font-size:14px;margin:0;}
        @media (max-width:800px){.ad-form-grid{grid-template-columns:1fr;}.ad-span-2{grid-column:span 1;}}
      `}</style>
    </div>
  );
}
