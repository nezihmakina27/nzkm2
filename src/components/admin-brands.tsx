"use client";
import { useState } from "react";
import { Pencil, Trash2, Plus, X, Upload, ImageIcon } from "lucide-react";
import { CATEGORY_ICON_NAMES, CATEGORY_ICONS } from "@/components/category-icon";

type B = { id: string; name: string; logo: string; icon: string; order: number };
const empty = { name: "", logo: "", icon: "", order: 0 };

export function AdminBrands({ initial }: { initial: B[] }) {
  const [items, setItems] = useState<B[]>(initial);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const uploadLogo = async (file: File) => {
    setUploading(true); setMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Yükleme başarısız");
      set("logo", data.imageUrl);
    } catch (e: any) {
      setMsg(e.message || "Logo yüklenemedi");
    } finally { setUploading(false); }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    const url = editing ? `/api/brands/${editing}` : "/api/brands";
    const res = await fetch(url, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error || "Hata"); return; }
    const norm = { id: data.id, name: data.name, logo: data.logo || "", icon: data.icon || "", order: data.order || 0 };
    setItems((prev) => editing ? prev.map((b) => b.id === editing ? norm : b) : [...prev, norm].sort((a,b)=>a.order-b.order || a.name.localeCompare(b.name,"tr")));
    setForm(empty); setEditing(null);
  };

  const del = async (id: string) => {
    if (!confirm("Markayı silmek istiyor musunuz?")) return;
    const res = await fetch(`/api/brands/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((b) => b.id !== id));
  };

  const startEdit = (b: B) => {
    setEditing(b.id);
    setForm({ name: b.name, logo: b.logo || "", icon: b.icon || "", order: b.order });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1 className="ad-title">Markalar</h1>
          <p className="ad-lead">Marka adı, ikon ve logo. Ürünlere marka seçerken bu liste kullanılır.</p>
        </div>
      </div>

      <div className="ad-form-card">
        <div className="brand-form-head">
          <h2 className="ad-panel-title">{editing ? "Markayı düzenle" : "Yeni marka"}</h2>
          {editing && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(null); setForm(empty); }}><X size={14} /> İptal</button>}
        </div>
        <form onSubmit={save}>
          <div className="brand-grid">
            <div className="field">
              <label className="field-label">Marka adı</label>
              <input className="field-input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Örn. SKF" required style={{ background: "#FFFFFF", color: "#000000" }} />
            </div>
            <div className="field">
              <label className="field-label">Sıra</label>
              <input className="field-input" type="number" value={form.order} onChange={(e) => set("order", e.target.value)} style={{ background: "#FFFFFF", color: "#000000" }} />
            </div>

            <div className="field ad-span-2">
              <span className="field-label">İkon</span>
              <div className="icon-picker" role="listbox" aria-label="Marka ikonu">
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
              <p className="field-hint">{form.icon ? `Seçili ikon: ${form.icon}` : "İkon seçilmezse varsayılan ikon kullanılır."}</p>
            </div>

            <div className="field ad-span-2">
              <span className="field-label">Logo (opsiyonel)</span>
              <div className="logo-row">
                <div className="logo-box" aria-label="Logo önizleme">
                  {form.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.logo} alt={form.name || "Marka logosu"} className="logo-img" />
                  ) : (
                    <span className="logo-empty"><ImageIcon size={20} /></span>
                  )}
                </div>
                <div className="logo-actions">
                  <label className="btn btn-outline btn-sm upload-btn">
                    <Upload size={14} /> {uploading ? "Yükleniyor..." : "Logo yükle"}
                    <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadLogo(f).catch(()=>{}); e.target.value=""; }} />
                  </label>
                  {form.logo && <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("logo", "")}>Logoyu kaldır</button>}
                  <p className="field-hint" style={{ margin: 0 }}>PNG/JPG/WEBP. Şeffaf PNG önerilir.</p>
                </div>
              </div>
            </div>
          </div>
          {msg && <p className="form-err">{msg}</p>}
          <div className="brand-submit"><button className="btn btn-primary" type="submit"><Plus size={15} /> {editing ? "Güncelle" : "Marka ekle"}</button></div>
        </form>
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head"><h2 className="ad-panel-title">Marka listesi ({items.length})</h2></div>
        <div className="brand-list">
          {items.map((b) => {
            const Icon = (b.icon && CATEGORY_ICONS[b.icon]) || CATEGORY_ICONS["package"] || ImageIcon;
            return (
              <div key={b.id} className="brand-row">
                <div className="brand-main">
                  <div className="brand-logo-sm" aria-hidden="true">
                    {b.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={b.logo} alt="" className="brand-logo-img" />
                    ) : <Icon size={16} />}
                  </div>
                  <span className="brand-name">{b.name}</span>
                  {b.icon && <span className="brand-icon-name">{b.icon}</span>}
                </div>
                <div className="brand-actions">
                  <button className="icon-btn" aria-label="Düzenle" onClick={() => startEdit(b)}><Pencil size={15} /></button>
                  <button className="icon-btn danger" aria-label="Sil" onClick={() => del(b.id)}><Trash2 size={15} /></button>
                </div>
              </div>
            );
          })}
          {items.length === 0 && <p className="ad-empty">Henüz marka yok.</p>}
        </div>
      </div>

      <style>{`
        .brand-form-head { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:18px; }
        .brand-grid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 20px; }
        .ad-span-2 { grid-column: span 2; }
        .brand-submit { padding-top: 6px; }
        .icon-picker { display:grid; grid-template-columns:repeat(auto-fill, minmax(42px, 1fr)); gap:6px; padding:12px; border:1px solid var(--line); border-radius:10px; background:#FBFAF7; max-height:260px; overflow-y:auto; }
        .icon-option { width:42px; height:42px; display:inline-flex; align-items:center; justify-content:center; border:1px solid var(--line); border-radius:10px; background:#FFFFFF; color:#000000; cursor:pointer; }
        .icon-option:hover { border-color:var(--line-strong); color:var(--ink); }
        .icon-option.active { border-color:var(--accent); background:var(--accent-pale, #eef5f1); color:var(--accent-text, var(--accent)); }
        .logo-row { display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
        .logo-box { width:120px; height:72px; border:1px solid var(--line); border-radius:10px; background:#FBFAF7; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .logo-img { width:100%; height:100%; object-fit:contain; padding:8px; }
        .logo-empty { color:var(--ink-3); display:flex; }
        .logo-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
        .upload-btn { cursor:pointer; }
        .brand-list { display:flex; flex-direction:column; }
        .brand-row { display:flex; justify-content:space-between; gap:16px; padding:12px 20px; border-bottom:1px solid var(--line); align-items:center; }
        .brand-row:last-child { border-bottom:none; }
        .brand-main { display:flex; align-items:center; gap:14px; min-width:0; }
        .brand-logo-sm { width:56px; height:38px; border:1px solid var(--line); border-radius:8px; background:#FBFAF7; display:flex; align-items:center; justify-content:center; overflow:hidden; color:var(--ink-3); flex-shrink:0; }
        .brand-logo-img { width:100%; height:100%; object-fit:contain; padding:5px; }
        .brand-name { font-size:14px; font-weight:600; color:var(--ink); }
        .brand-icon-name { font-size:12px; color:var(--ink-3); font-family: var(--font-mono), monospace; }
        .brand-actions { display:flex; gap:4px; flex-shrink: 0; }
        .icon-btn { width:34px; height:34px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; color:var(--ink-2); border:none; background:transparent; cursor:pointer; }
        .icon-btn:hover { background:rgba(24,25,24,.05); color:var(--ink); }
        .icon-btn.danger:hover { color:var(--danger); background:var(--danger-pale); }
        .form-err { color:var(--danger); font-size:14px; margin:0 0 10px; }
        @media (max-width: 800px) { .brand-grid { grid-template-columns: 1fr; } .ad-span-2 { grid-column: span 1; } }
      `}</style>
    </div>
  );
}
