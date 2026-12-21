"use client";
import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { Search, Percent, RotateCcw, Save, Trash2 } from "lucide-react";

type P = { id: string; name: string; sku: string; price: number; discountPercent: number; categoryName: string };

export function AdminDiscounts({ initial }: { initial: P[] }) {
  const [items, setItems] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [bulk, setBulk] = useState("10");
  const [msg, setMsg] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const filtered = useMemo(() => items.filter((p) => `${p.name} ${p.sku} ${p.categoryName}`.toLowerCase().includes(q.toLowerCase())), [items, q]);
  const allSelected = filtered.length > 0 && filtered.every((p) => selected.includes(p.id));
  const toggleAll = () => setSelected(allSelected ? [] : filtered.map((p) => p.id));
  const toggleOne = (id: string) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  const val = (p: P) => drafts[p.id] ?? String(p.discountPercent ?? 0);
  const setDraft = (id: string, v: string) => setDrafts((d) => ({ ...d, [id]: v }));

  const saveOne = async (p: P, value: number) => {
    const res = await fetch(`/api/products/${p.id}/discount`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ discountPercent: value }) });
    if (!res.ok) return false;
    setItems((prev) => prev.map((x) => x.id === p.id ? { ...x, discountPercent: value } : x));
    setDrafts((d) => { const n = { ...d }; delete n[p.id]; return n; });
    return true;
  };

  const saveRow = async (p: P) => {
    const value = Math.max(0, Math.min(90, Number(val(p)) || 0));
    setSavingId(p.id); setMsg("");
    const ok = await saveOne(p, value);
    if (!ok) setMsg("Kaydedilemedi.");
    setSavingId(null);
  };

  const removeRow = async (p: P) => {
    setSavingId(p.id); setMsg("");
    const ok = await saveOne(p, 0);
    if (!ok) setMsg("İndirim kaldırılamadı.");
    setSavingId(null);
  };

  const applyBulk = async (valueRaw?: number) => {
    if (selected.length === 0) return;
    const value = Math.max(0, Math.min(90, valueRaw ?? (Number(bulk) || 0)));
    setBulkBusy(true); setMsg("");
    for (const id of selected) {
      const p = items.find((x) => x.id === id);
      if (p) {
        const ok = await saveOne(p, value);
        if (!ok) { setMsg("Bazı ürünler güncellenemedi."); break; }
      }
    }
    setSelected([]);
    setBulkBusy(false);
  };

  const discounted = items.filter((p) => p.discountPercent > 0);

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Pazarlama</p>
          <h1 className="ad-title">İndirimler</h1>
          <p className="ad-lead">{discounted.length} üründe indirim var. Yüzdeyi düzenle, kaydet veya kaldır.</p>
        </div>
      </div>

      <div className="ad-panel" style={{ marginBottom: 18 }}>
        <div className="filters">
          <div className="filter-search"><Search size={16} /><input className="filter-input" placeholder="Ürün adı, barkod veya kategori ara" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="bulk-inline">
            <div className="bulk-input"><Percent size={14} /><input className="filter-input" type="number" min={0} max={90} value={bulk} onChange={(e) => setBulk(e.target.value)} aria-label="Toplu indirim yüzdesi" /></div>
            <button className="btn btn-outline btn-sm" onClick={() => applyBulk()} disabled={selected.length === 0 || bulkBusy}>Seçililere uygula ({selected.length})</button>
            <button className="btn btn-ghost btn-sm" onClick={() => applyBulk(0)} disabled={selected.length === 0 || bulkBusy}><RotateCcw size={14} /> Seçilenleri kaldır</button>
          </div>
        </div>
        {msg && <p className="form-err" style={{ padding: "0 18px 14px" }}>{msg}</p>}
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th><input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Tümünü seç" /></th><th>Ürün</th><th>Barkod</th><th>Kategori</th><th>Fiyat</th><th>İndirim %</th><th>İndirimli</th><th></th></tr></thead>
            <tbody>
              {filtered.map((p) => {
                const draft = Number(val(p)) || 0;
                const final = draft > 0 ? p.price * (1 - draft / 100) : p.price;
                const dirty = String(draft) !== String(p.discountPercent ?? 0);
                const busy = savingId === p.id;
                return (
                  <tr key={p.id}>
                    <td><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} aria-label={`${p.name} seç`} /></td>
                    <td style={{ color: "var(--ink)", fontWeight: 500 }}>{p.name}</td>
                    <td className="mono">{p.sku}</td>
                    <td>{p.categoryName}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>
                      <input className="disc-input" type="number" min={0} max={90} value={val(p)} onChange={(e) => setDraft(p.id, e.target.value)} aria-label={`${p.name} indirim yüzdesi`} />
                    </td>
                    <td style={{ color: draft > 0 ? "#1E5B47" : "var(--ink-3)", fontWeight: draft > 0 ? 600 : 400 }}>{draft > 0 ? formatPrice(final) : "-"}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn" aria-label="Kaydet" title="Kaydet" onClick={() => saveRow(p)} disabled={busy || !dirty}><Save size={15} /></button>
                        <button type="button" className="icon-btn danger" aria-label="İndirimi kaldır" title="İndirimi kaldır" onClick={() => removeRow(p)} disabled={busy || (p.discountPercent === 0 && !dirty)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={8} className="ad-empty">Ürün bulunamadı.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`
        .filters { display:grid; grid-template-columns: minmax(0,1.2fr) minmax(0,1fr); gap:12px; padding:18px; border-bottom:1px solid var(--line); background:#FCFCFA; align-items:center; }
        .filter-search { display:flex; align-items:center; gap:10px; border:1px solid var(--line-strong); border-radius:8px; padding:0 12px; background:#fff; color:var(--ink-3); }
        .filter-input { border:none; outline:none; background:transparent; width:100%; min-height:42px; font-size:14px; color:var(--ink); }
        .bulk-inline { display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:flex-end; }
        .bulk-input { display:flex; align-items:center; gap:6px; border:1px solid var(--line-strong); border-radius:8px; padding:0 10px; background:#fff; color:var(--ink-3); }
        .bulk-input .filter-input { min-height:40px; width:64px; }
        .disc-input { width: 72px; padding: 7px 9px; border: 1px solid var(--line-strong); border-radius: 6px; font-size: 13px; font-family: var(--font-mono), monospace; background: #fff; color: var(--ink); }
        .row-actions { display:flex; gap:4px; justify-content:flex-end; }
        .icon-btn { width:32px; height:32px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; color:var(--ink-2); background:transparent; border:1px solid transparent; cursor:pointer; }
        .icon-btn:hover:not(:disabled) { background:rgba(24,25,24,.05); color:var(--ink); border-color:var(--line); }
        .icon-btn.danger:hover:not(:disabled) { color:var(--danger); background:var(--danger-pale); border-color:transparent; }
        .icon-btn:disabled { opacity:0.35; cursor:default; }
        .form-err { color: var(--danger); font-size: 13px; margin: 0; }
        @media (max-width: 900px) { .filters { grid-template-columns: 1fr; } .bulk-inline { justify-content:flex-start; } }
      `}</style>
    </div>
  );
}
