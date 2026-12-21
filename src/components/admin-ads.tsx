"use client";
import { useState } from "react";
import { Megaphone, Pencil, Trash2, Plus, X } from "lucide-react";

type A = { id: string; title: string; text: string; link: string; placement: string; active: boolean; createdAt: string };
const empty = { title: "", text: "", link: "", placement: "ust", active: true };

export function AdminAds({ initial }: { initial: A[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg("");
    const res = await fetch(editing ? `/api/ads/${editing}` : "/api/ads", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error || "Hata"); return; }
    setItems((prev) => editing ? prev.map((a) => a.id === editing ? data : a) : [data, ...prev]);
    setOpen(false); setEditing(null); setForm(empty);
  };
  const del = async (id: string) => {
    if (!confirm("Reklamı silmek istiyor musunuz?")) return;
    const res = await fetch(`/api/ads/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((a) => a.id !== id));
  };
  const toggle = async (a: A) => {
    const res = await fetch(`/api/ads/${a.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...a, active: !a.active }) });
    if (res.ok) setItems((prev) => prev.map((x) => x.id === a.id ? { ...x, active: !x.active } : x));
  };

  return (
    <div>
      <div className="ad-head">
        <div><p className="eyebrow">Pazarlama</p><h1 className="ad-title">Reklamlar</h1><p className="ad-lead">Vitrinde görünen duyuru şeritleri. Aktif olanlar sitede yayınlanır.</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus size={16} /> Yeni reklam</button>
      </div>

      {open && (
        <div className="ad-form-card">
          <div className="ad-form-head"><h2 className="ad-panel-title">{editing ? "Reklamı düzenle" : "Yeni reklam"}</h2><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Kapat"><X size={18} /></button></div>
          <form onSubmit={save} className="ad-form-grid">
            <div className="field"><label className="field-label">Başlık</label><input className="field-input" value={form.title} style={{ background: "#FFFFFF", color: "#000000" }} onChange={(e) => set("title", e.target.value)} required placeholder="Kampanya adı" /></div>
            <div className="field"><label className="field-label">Konum</label>
              <select className="field-select" value={form.placement} onChange={(e) => set("placement", e.target.value)} style={{ background: "#FFFFFF", color: "#000000" }}>
                <option value="ust">Üst duyuru şeridi</option>
                <option value="orta">Orta bölüm</option>
              </select>
            </div>
            <div className="field ad-span-2"><label className="field-label">Metin</label><input className="field-input" value={form.text} style={{ background: "#FFFFFF", color: "#000000" }} onChange={(e) => set("text", e.target.value)} placeholder="Kış bakım parçalarında %10 indirim" /></div>
            <div className="field ad-span-2"><label className="field-label">Bağlantı (opsiyonel)</label><input className="field-input" value={form.link} style={{ background: "#FFFFFF", color: "#000000" }} onChange={(e) => set("link", e.target.value)} placeholder="/urunler veya https://..." /></div>
            <div className="field checks"><label className="check"><input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} /> Aktif</label></div>
            {msg && <p className="form-err ad-span-2">{msg}</p>}
            <div className="ad-form-actions ad-span-2"><button className="btn btn-primary" type="submit">{editing ? "Güncelle" : "Ekle"}</button><button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>İptal</button></div>
          </form>
        </div>
      )}

      <div className="ad-panel">
        <div className="ad-panel-head"><h2 className="ad-panel-title">Reklam listesi ({items.length})</h2></div>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>Başlık</th><th>Metin</th><th>Konum</th><th>Durum</th><th>Tarih</th><th></th></tr></thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td style={{ color: "var(--ink)", fontWeight: 500 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Megaphone size={14} /> {a.title}</span></td>
                  <td>{a.text || "-"}</td>
                  <td>{a.placement === "ust" ? "Üst şerit" : "Orta bölüm"}</td>
                  <td><button className={`status-pill ${a.active ? "s-tamamlandi" : "s-iptal"}`} onClick={() => toggle(a)} style={{ cursor: "pointer" }}>{a.active ? "Aktif" : "Pasif"}</button></td>
                  <td className="muted">{new Date(a.createdAt).toLocaleDateString("tr-TR")}</td>
                  <td className="actions">
                    <button className="icon-btn" aria-label="Düzenle" onClick={() => { setEditing(a.id); setForm({ title: a.title, text: a.text, link: a.link, placement: a.placement, active: a.active }); setOpen(true); }}><Pencil size={15} /></button>
                    <button className="icon-btn danger" aria-label="Sil" onClick={() => del(a.id)}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={6} className="ad-empty">Henüz reklam yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`
        .actions{display:flex;gap:4px;justify-content:flex-end;}
        .icon-btn{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;color:var(--ink-2);border:none;background:transparent;cursor:pointer;}
        .icon-btn:hover{background:rgba(24,25,24,.05);color:var(--ink);} .icon-btn.danger:hover{color:var(--danger);background:var(--danger-pale);}
        .form-err{color:var(--danger);font-size:14px;margin:0;}
      `}</style>
    </div>
  );
}
