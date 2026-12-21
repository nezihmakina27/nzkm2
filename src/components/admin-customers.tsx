"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { Copy, FileText, MessageCircle, Plus, Printer, Search, X } from "lucide-react";
import { TR_CITIES, TR_PROVINCES } from "@/lib/tr-cities";

type Cust = {
  id: string; name: string; phone: string; email: string; company: string; address: string; city: string; district: string; iban: string; cariBalance: number; notes: string;
  createdAt: string; orderCount: number; totalSpent: number;
};
type Product = { id: string; name: string; sku: string; price: number };

const digits = (v: string) => v.replace(/\D/g, "");
const empty = { name: "", phone: "", email: "", company: "", address: "", city: "", district: "", iban: "", cariBalance: 0, notes: "", productId: "" };

export function AdminCustomers({ initial, products = [] }: { initial: Cust[]; products?: Product[] }) {
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [printTargets, setPrintTargets] = useState<Cust[]>([]);
  const [msgOpen, setMsgOpen] = useState(false);
  const [message, setMessage] = useState("Merhaba {{ad}}, siparişiniz hakkında bilgi vermek istedik.");
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState<any>(empty);

  const filtered = useMemo(() => items.filter((c) => {
    const hay = `${c.name} ${c.phone} ${c.email} ${c.company} ${c.address} ${c.city} ${c.district} ${c.iban}`.toLowerCase();
    return !q || hay.includes(q.toLowerCase());
  }), [items, q]);

  const selectedCustomers = items.filter((c) => selected.includes(c.id));
  const allSelected = filtered.length > 0 && filtered.every((c) => selected.includes(c.id));
  const toggleAll = () => setSelected(allSelected ? [] : filtered.map((c) => c.id));
  const toggleOne = (id: string) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const doPrint = (rows: Cust[]) => { setPrintTargets(rows); setTimeout(() => window.print(), 150); };
  const personalMessage = (c: Cust) => message.replace(/\{\{\s*ad\s*\}\}/gi, c.name);
  const copyAll = async () => {
    const text = selectedCustomers.map((c) => `${c.name} (${c.phone}): ${personalMessage(c)}`).join("\n\n");
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };
  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setErr("");
    try {
      const selectedProduct = products.find((p) => p.id === form.productId);
      const noteParts = [String(form.notes || "").trim()];
      if (selectedProduct) noteParts.push(`Ürün: ${selectedProduct.name} (${selectedProduct.sku})`);
      const payload = { ...form, notes: noteParts.filter(Boolean).join(" | "), cariBalance: Number(form.cariBalance || 0) };
      const res = await fetch("/api/customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kaydedilemedi");
      const c = data.customer;
      setItems((prev) => {
        const exists = prev.find((x) => x.id === c.id || x.phone === c.phone);
        const mapped: Cust = { id: c.id, name: c.name, phone: c.phone, email: c.email || "", company: c.company || "", address: c.address || "", city: c.city || "", district: c.district || "", iban: c.iban || "", cariBalance: c.cariBalance || 0, notes: c.notes || "", createdAt: c.createdAt || new Date().toISOString(), orderCount: exists?.orderCount || 0, totalSpent: exists?.totalSpent || 0 };
        if (exists) return prev.map((x) => (x.id === c.id || x.phone === c.phone) ? mapped : x);
        return [mapped, ...prev];
      });
      setForm(empty);
      setOpen(false);
    } catch (e: any) { setErr(e.message || "Kaydedilemedi"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="ad-head">
        <div><p className="eyebrow">CRM</p><h1 className="ad-title">Sipariş veren müşteriler</h1><p className="ad-lead">Sipariş veren müşteriler, yeni müşteri ekleme ve hızlı iletişim.</p></div>
        <button className="btn btn-primary" onClick={() => setOpen((v) => !v)}><Plus size={16} /> Yeni müşteri</button>
      </div>

      {open && (
        <div className="ad-panel" style={{ marginBottom: 18 }}>
          <div className="ad-panel-head"><h2 className="ad-panel-title">Yeni müşteri ekle</h2></div>
          <form onSubmit={save} className="crm-form">
            <div className="field"><label className="field-label">Ad Soyad</label><input className="field-input" value={form.name} onChange={(e)=>set("name",e.target.value)} required style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field"><label className="field-label">Telefon</label><input className="field-input" value={form.phone} onChange={(e)=>set("phone",e.target.value)} required style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field"><label className="field-label">E-posta</label><input className="field-input" value={form.email} onChange={(e)=>set("email",e.target.value)} style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field"><label className="field-label">Firma</label><input className="field-input" value={form.company} onChange={(e)=>set("company",e.target.value)} style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field"><label className="field-label">İl</label>
              <select className="field-select" value={form.city} onChange={(e)=>{ set("city", e.target.value); set("district",""); }} style={{background:"#FFFFFF",color:"#000"}}>
                <option value="">İl seçin</option>
                {TR_PROVINCES.map((p:string)=><option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="field"><label className="field-label">İlçe</label>
              <select className="field-select" value={form.district} onChange={(e)=>set("district",e.target.value)} style={{background:"#FFFFFF",color:"#000"}} disabled={!form.city}>
                <option value="">{form.city ? "İlçe seçin" : "Önce il seçin"}</option>
                {((TR_CITIES as any)[form.city] || []).map((d:string)=><option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="field ad-span-2"><label className="field-label">Adres</label><input className="field-input" value={form.address} onChange={(e)=>set("address",e.target.value)} style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field"><label className="field-label">IBAN</label><input className="field-input" value={form.iban} onChange={(e)=>set("iban",e.target.value)} placeholder="TR..." style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field"><label className="field-label">Cari bakiye (TL)</label><input className="field-input" type="number" step="0.01" value={form.cariBalance} onChange={(e)=>set("cariBalance",e.target.value)} style={{background:"#FFFFFF",color:"#000"}} /></div>
            <div className="field ad-span-2"><label className="field-label">Ürün seç</label>
              <select className="field-select" value={form.productId} onChange={(e)=>set("productId",e.target.value)} style={{background:"#FFFFFF",color:"#000"}}>
                <option value="">Ürün seç (opsiyonel)</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku}) - {formatPrice(p.price)}</option>)}
              </select>
            </div>
            <div className="field ad-span-2"><label className="field-label">Not</label><textarea className="field-input" value={form.notes} onChange={(e)=>set("notes",e.target.value)} style={{background:"#FFFFFF",color:"#000", minHeight: 80}} /></div>
            {err && <p className="login-err ad-span-2" style={{margin:0}}>{err}</p>}
            <div className="ad-span-2" style={{display:"flex",gap:10}}>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Kaydediliyor..." : "Müşteri ekle"}</button>
              <button type="button" className="btn btn-outline" onClick={()=>setOpen(false)}>İptal</button>
            </div>
          </form>
        </div>
      )}

      <div className="ad-panel">
        <div className="crm-filters">
          <div className="filter-search"><Search size={16} /><input className="filter-input" placeholder="Ad, telefon, e-posta veya firma ara" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button className="btn btn-outline btn-sm" disabled={selected.length === 0} onClick={() => doPrint(selectedCustomers)}><FileText size={14} /> Seçilenlerin PDF'i ({selected.length})</button>
          <button className="btn btn-primary btn-sm" disabled={selected.length === 0} onClick={() => setMsgOpen(true)}><MessageCircle size={14} /> Toplu mesaj ({selected.length})</button>
        </div>
        <div className="ad-panel-head"><h2 className="ad-panel-title">Müşteri listesi ({filtered.length} / {items.length})</h2></div>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th><input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Tümünü seç" /></th><th>Ad</th><th>Telefon</th><th>Firma</th><th>İl / İlçe</th><th>Cari</th><th>Sipariş</th><th>Toplam ciro</th><th>Kayıt</th><th></th></tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td><input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggleOne(c.id)} aria-label={`${c.name} seç`} /></td>
                  <td style={{ color: "var(--ink)", fontWeight: 500 }}>{c.name}<div className="sub-cell">{c.email || c.address || "-"}</div></td>
                  <td className="mono">{c.phone}</td>
                  <td>{c.company || "-"}</td>
                  <td>{[c.city, c.district].filter(Boolean).join(" / ") || "-"}</td>
                  <td>{formatPrice(c.cariBalance || 0)}</td>
                  <td>{c.orderCount}</td>
                  <td>{formatPrice(c.totalSpent)}</td>
                  <td className="muted">{new Date(c.createdAt).toLocaleDateString("tr-TR")}</td>
                  <td className="actions">
                    <button className="icon-btn" aria-label="Müşteri kartını PDF yap" onClick={() => doPrint([c])}><Printer size={15} /></button>
                    <a className="icon-btn" aria-label="WhatsApp ile yaz" href={`https://wa.me/${digits(c.phone)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /></a>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={10} className="ad-empty">Henüz müşteri yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {msgOpen && (
        <div className="crm-overlay" role="dialog" aria-modal="true">
          <div className="crm-modal">
            <div className="crm-modal-head"><div><p className="eyebrow">Toplu mesaj</p><h2 className="ad-panel-title" style={{ marginTop: 8 }}>{selectedCustomers.length} müşteriye WhatsApp mesajı</h2></div><button className="icon-btn" aria-label="Kapat" onClick={() => setMsgOpen(false)}><X size={18} /></button></div>
            <div className="crm-modal-body">
              <div className="field" style={{ marginBottom: 16 }}><label className="field-label">Mesaj şablonu</label><textarea className="field-input" style={{ minHeight: 90, background: "#FFFFFF", color: "#000" }} value={message} onChange={(e) => setMessage(e.target.value)} /><p className="field-hint"><code>{"{{ad}}"}</code> müşteri adıyla değiştirilir.</p></div>
              <div className="crm-msg-list">
                {selectedCustomers.map((c) => (
                  <div key={c.id} className="crm-msg-row">
                    <div><p className="crm-msg-name">{c.name}</p><p className="crm-msg-phone">{c.phone}</p></div>
                    <a className="btn btn-outline btn-sm" href={`https://wa.me/${digits(c.phone)}?text=${encodeURIComponent(personalMessage(c))}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} /> WhatsApp</a>
                  </div>
                ))}
              </div>
            </div>
            <div className="crm-modal-foot"><button className="btn btn-outline btn-sm" onClick={copyAll}><Copy size={14} /> {copied ? "Kopyalandı" : "Mesajları kopyala"}</button><button className="btn btn-primary btn-sm" onClick={() => setMsgOpen(false)}>Tamam</button></div>
          </div>
        </div>
      )}

      <div className={`print-cards ${printTargets.length ? "ready" : ""}`}>
        {printTargets.map((c) => (
          <div key={c.id} className="cust-card">
            <div className="cust-card-top"><div><p className="cust-card-brand">NEZİH MAKİNA</p><p className="cust-card-title">Müşteri Kartı</p></div><p className="cust-card-date">{new Date().toLocaleDateString("tr-TR")}</p></div>
            <p className="cust-row"><strong>Ad:</strong> {c.name}</p>
            <p className="cust-row"><strong>Telefon:</strong> {c.phone}</p>
            {c.email && <p className="cust-row"><strong>E-posta:</strong> {c.email}</p>}
            {c.company && <p className="cust-row"><strong>Firma:</strong> {c.company}</p>}
            {c.address && <p className="cust-row"><strong>Adres:</strong> {c.address}</p>}
            {c.iban && <p className="cust-row"><strong>IBAN:</strong> {c.iban}</p>}
            <p className="cust-row"><strong>Cari:</strong> {formatPrice(c.cariBalance || 0)}</p>
            <p className="cust-row"><strong>Sipariş:</strong> {c.orderCount} / {formatPrice(c.totalSpent)}</p>
            {c.notes && <p className="cust-row"><strong>Not:</strong> {c.notes}</p>}
          </div>
        ))}
      </div>

      <style>{`
        .crm-filters { display: flex; gap: 12px; padding: 18px; border-bottom: 1px solid var(--line); background: #FCFCFA; flex-wrap: wrap; align-items: center; }
        .crm-form { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 20px; padding: 18px 22px 22px; }
        .crm-form .ad-span-2 { grid-column: span 2; }
        .crm-overlay { position: fixed; inset: 0; background: rgba(24,25,24,0.42); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .crm-modal { width: min(100%, 760px); max-height: calc(100vh - 40px); overflow: auto; background: #FBFAF7; border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 16px 50px rgba(0,0,0,0.16); }
        .crm-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 20px 22px; background: #fff; border-bottom: 1px solid var(--line); }
        .crm-modal-body { padding: 20px 22px; overflow-y: auto; }
        .crm-modal-foot { padding: 14px 22px; border-top: 1px solid var(--line); background: #fff; display: flex; justify-content: flex-end; gap: 10px; }
        .crm-msg-list { display: flex; flex-direction: column; gap: 10px; }
        .crm-msg-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; background: #fff; border: 1px solid var(--line); border-radius: 8px; }
        .crm-msg-name { margin: 0; font-size: 14px; font-weight: 500; color: var(--ink); }
        .crm-msg-phone { margin: 3px 0 0; font-size: 12px; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .actions { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; white-space: nowrap; }
        .actions .icon-btn { display: inline-flex; align-items: center; justify-content: center; }
        .print-cards { display: none; }
        @media print {
          .crm-form, .crm-filters, .ad-head, .ad-panel { display: none !important; }
          .print-cards.ready { display: block !important; }
          .cust-card { width: 340px; border: 1px solid #999; border-radius: 6px; padding: 16px; margin: 0 0 12px; font-family: Arial, sans-serif; color: #111; break-inside: avoid; }
          .cust-card-top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #111; padding-bottom: 8px; margin-bottom: 10px; }
          .cust-card-brand { margin: 0; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; }
          .cust-card-title { margin: 4px 0 0; font-size: 18px; font-weight: 700; }
          .cust-card-date { margin: 0; font-size: 11px; color: #555; }
          .cust-row { margin: 6px 0; font-size: 12px; line-height: 1.5; }
        }
        @media (max-width: 800px) { .crm-form { grid-template-columns: 1fr; } .crm-form .ad-span-2 { grid-column: span 1; } }
      `}</style>
    </div>
  );
}
