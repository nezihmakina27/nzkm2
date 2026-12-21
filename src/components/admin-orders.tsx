"use client";
import { useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { Search, Printer, Check, Truck, PackageCheck, XCircle, Package } from "lucide-react";

type Item = { name: string; sku: string; quantity: number; price: number };
type Log = { status: string; note: string; createdAt: string };
type O = {
  id: string; orderNo: string; customerName: string; phone: string; address: string; note: string;
  status: string; total: number; costTotal: number; subtotal: number; discountAmount: number; couponCode: string;
  createdAt: string; dueAt: string; usdRate: number; eurRate: number; items: Item[]; logs: Log[];
};
const statuses = ["beklemede", "onaylandi", "hazirlaniyor", "kargoda", "tamamlandi", "iptal"];
const statusLabel: Record<string, string> = {
  beklemede: "Beklemede", onaylandi: "Onaylandı", hazirlaniyor: "Hazırlanıyor", kargoda: "Kargoda", tamamlandi: "Tamamlandı", iptal: "İptal",
};

function dueInfo(o: O) {
  if (!o.dueAt) return { text: "-", tone: "neutral" };
  const due = new Date(o.dueAt).getTime();
  const days = Math.ceil((due - Date.now()) / 86400000);
  const done = o.status === "tamamlandi" || o.status === "iptal";
  if (done) return { text: new Date(o.dueAt).toLocaleDateString("tr-TR"), tone: "neutral" };
  if (days < 0) return { text: `${Math.abs(days)} gün gecikti`, tone: "late" };
  if (days === 0) return { text: "Bugün teslim", tone: "today" };
  return { text: `${days} gün kaldı`, tone: days <= 1 ? "today" : "ok" };
}

type PrintOrderCfg = { showLogo?: boolean; showStoreName?: boolean; showStoreContact?: boolean; showAddress?: boolean; showNote?: boolean; showUsd?: boolean; showEur?: boolean; showFooter?: boolean; footerText?: string; size?: string; font?: string };
type StoreInfo = { name: string; logo: string; phone: string; email: string; address: string };
const SEEN_KEY = "nm_seen_orders_v1";
function getSeenOrders(): string[] { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch { return []; } }
function markSeenOrder(id: string) { try { const s = new Set(getSeenOrders()); s.add(id); localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(s))); } catch {} }

export function AdminOrders({ initial, printSettings = "{}", store }: { initial: O[]; printSettings?: string; store?: StoreInfo }) {
  const [items, setItems] = useState(initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("onaylandi");
  const [printOrder, setPrintOrder] = useState<O | null>(null);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  useEffect(() => { setSeenIds(getSeenOrders()); }, []);
  const pcfg = (() => { try { return JSON.parse(printSettings || "{}") as PrintOrderCfg; } catch { return {} as PrintOrderCfg; } })();
  const opFont = pcfg.font === "serif" ? "Georgia, serif" : pcfg.font === "mono" ? "ui-monospace, Consolas, monospace" : pcfg.font === "system" ? "system-ui, sans-serif" : "var(--font-sans), sans-serif";
  const opSize = pcfg.size === "sm" ? "12px" : pcfg.size === "lg" ? "15px" : "13px";
  const st = store || { name: "Nezih Makina", logo: "", phone: "", email: "", address: "" };
  const show = (k: keyof PrintOrderCfg, def = true) => (pcfg[k] as boolean | undefined) ?? def;

  const update = async (id: string, status: string) => {
    markSeenOrder(id); setSeenIds(getSeenOrders());
    const res = await fetch(`/api/orders/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (res.ok) {
      setItems((prev) => prev.map((o) => o.id === id ? {
        ...o, status,
        logs: [...o.logs, { status, note: `Durum: ${status}`, createdAt: new Date().toISOString() }],
      } : o));
    }
  };

  const filtered = useMemo(() => items.filter((o) => {
    const hay = `${o.orderNo} ${o.customerName} ${o.phone}`.toLowerCase();
    if (q && !hay.includes(q.toLowerCase())) return false;
    if (statusF !== "all" && o.status !== statusF) return false;
    return true;
  }), [items, q, statusF]);

  const allSelected = filtered.length > 0 && filtered.every((o) => selected.includes(o.id));
  const openOrder = items.find((o) => o.id === openId) || null;

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenId(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);
  const toggleAll = () => setSelected(allSelected ? [] : filtered.map((o) => o.id));
  const toggleOne = (id: string) => setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const applyBulk = async () => {
    for (const id of selected) {
      await fetch(`/api/orders/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: bulkStatus }) });
    }
    setItems((prev) => prev.map((o) => selected.includes(o.id) ? { ...o, status: bulkStatus } : o));
    setSelected([]);
  };

  const print = (o: O) => {
    setPrintOrder(o);
    setTimeout(() => window.print(), 200);
  };

  const valid = items.filter((o) => o.status !== "iptal");
  const revenue = valid.reduce((a, o) => a + o.total, 0);
  const cost = valid.reduce((a, o) => a + o.costTotal, 0);
  const profit = revenue - cost;

  return (
    <div>
      <div className="ad-head">
        <div><p className="eyebrow">Satış</p><h1 className="ad-title">Siparişler</h1><p className="ad-lead">Siparişleri filtreleyin, durum güncelleyin, termin takip edin ve sipariş fişi yazdırın.</p></div>
      </div>

      <div className="order-stats">
        <div className="order-stat"><span className="order-stat-k">Toplam sipariş</span><span className="order-stat-v">{items.length}</span></div>
      </div>

      <div className="ad-panel">
        <div className="filters">
          <div className="filter-search"><Search size={16} /><input className="filter-input" placeholder="Sipariş no, müşteri veya telefon ara" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="field-select" value={statusF} onChange={(e) => setStatusF(e.target.value)} style={{ background: "#FFFFFF", color: "#000000" }}>
            <option value="all">Tüm durumlar</option>
            {statuses.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select>
          <div className="bulk-inline">
            <select className="field-select" value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)} style={{ background: "#FFFFFF", color: "#000000" }}>{statuses.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}</select>
            <button className="btn btn-outline btn-sm" onClick={applyBulk} disabled={selected.length === 0}>Seçililere uygula ({selected.length})</button>
          </div>
        </div>
        <div className="ad-panel-head"><h2 className="ad-panel-title">Sipariş listesi ({filtered.length} / {items.length})</h2></div>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th><input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Tümünü seç" /></th><th>Sipariş</th><th>Müşteri</th><th>Tutar</th><th>Kâr</th><th>Durum</th><th>Veriliş</th><th>Termin (3 gün)</th><th></th></tr></thead>
            <tbody>
              {filtered.map((o) => {
                const p = o.total - o.costTotal;
                const open = openId === o.id;
                const due = dueInfo(o);
                return (
                  <>
                    <tr key={o.id}>
                      <td><input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggleOne(o.id)} aria-label={`${o.orderNo} seç`} /></td>
                      <td className="mono">
                        <span style={{display:'inline-flex', alignItems:'center', gap:8}}>
                          {o.orderNo}
                          {(!seenIds.includes(o.id) && o.status === "beklemede") ? <span style={{display:'inline-flex',alignItems:'center',padding:'2px 8px',borderRadius:999,background:'#E05252',color:'#fff',fontSize:10,fontWeight:700,lineHeight:1}}>YENİ</span> : null}
                        </span>
                      </td>
                      <td style={{ color: "var(--ink)", fontWeight: 500 }}>{o.customerName}<div className="sub-cell">{o.phone}</div></td>
                      <td>
                        {formatPrice(o.total)}
                        <div className="sub-cell">
                          {o.usdRate > 0 ? `≈ $${(o.total / o.usdRate).toLocaleString("tr-TR", { maximumFractionDigits: 0 })}` : ""}
                          {o.eurRate > 0 ? ` · ≈ €${(o.total / o.eurRate).toLocaleString("tr-TR", { maximumFractionDigits: 0 })}` : ""}
                        </div>
                      </td>
                      <td style={{ color: p >= 0 ? "#1E5B47" : "#B84A3A" }}>{formatPrice(p)}</td>
                      <td>
                        <select className="status-select" value={o.status} onChange={(e) => update(o.id, e.target.value)}>
                          {statuses.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                        </select>
                      </td>
                      <td className="muted">{new Date(o.createdAt).toLocaleDateString("tr-TR")}</td>
                      <td><span className={`due-badge ${due.tone}`}>{due.text}</span><div className="sub-cell">{o.dueAt ? new Date(o.dueAt).toLocaleDateString("tr-TR") : "-"}</div></td>
                      <td className="actions">
                        <button className="mini-action" onClick={() => { const next = open ? null : o.id; setOpenId(next); if(next){ markSeenOrder(next); setSeenIds(getSeenOrders()); } }}>{open ? "Kapat" : "Detay"}</button>
                        <button className="icon-btn" aria-label="Sipariş fişi yazdır" onClick={() => print(o)}><Printer size={15} /></button>
                      </td>
                    </tr>
                  </>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={9} className="ad-empty">Filtreye uygun sipariş yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {openOrder && (
        <div className="od-overlay" onClick={() => setOpenId(null)}>
          <div className="od-modal" role="dialog" aria-modal="true" aria-label={`Sipariş ${openOrder.orderNo}`} onClick={(e) => e.stopPropagation()}>
            <div className="od-head">
              <div>
                <p className="od-kicker">Sipariş detayı</p>
                <h3 className="od-title">{openOrder.orderNo}</h3>
                <p className="od-sub">{openOrder.customerName} · {openOrder.phone}</p>
              </div>
              <button type="button" className="mc-close od-close" onClick={() => setOpenId(null)} aria-label="Kapat"><XCircle size={18} /></button>
            </div>

            <div className="od-body">
              <div className="detail-quick">
                <button className="btn btn-outline btn-sm" onClick={() => update(openOrder.id, "onaylandi")}><Check size={14} /> Onayla</button>
                <button className="btn btn-outline btn-sm" onClick={() => update(openOrder.id, "hazirlaniyor")}><Package size={14} /> Hazırla</button>
                <button className="btn btn-outline btn-sm" onClick={() => update(openOrder.id, "kargoda")}><Truck size={14} /> Kargola</button>
                <button className="btn btn-primary btn-sm" onClick={() => update(openOrder.id, "tamamlandi")}><PackageCheck size={14} /> Tamamla</button>
                <button className="btn btn-danger btn-sm" onClick={() => update(openOrder.id, "iptal")}><XCircle size={14} /> İptal</button>
              </div>

              <div className="od-grid">
                <div className="od-cell"><span className="od-k">Durum</span><span className="od-v">{statusLabel[openOrder.status] || openOrder.status}</span></div>
                <div className="od-cell"><span className="od-k">Veriliş</span><span className="od-v">{new Date(openOrder.createdAt).toLocaleString("tr-TR")}</span></div>
                <div className="od-cell"><span className="od-k">Termin</span><span className="od-v">{openOrder.dueAt ? new Date(openOrder.dueAt).toLocaleDateString("tr-TR") : "-"}</span></div>
                <div className="od-cell"><span className="od-k">Net tutar</span><span className="od-v">{formatPrice(openOrder.total)}</span></div>
                <div className="od-cell"><span className="od-k">Maliyet</span><span className="od-v">{formatPrice(openOrder.costTotal)}</span></div>
                <div className="od-cell"><span className="od-k">Kâr</span><span className="od-v" style={{ color: openOrder.total - openOrder.costTotal >= 0 ? "#1E5B47" : "#B84A3A" }}>{formatPrice(openOrder.total - openOrder.costTotal)}</span></div>
                <div className="od-cell"><span className="od-k">Dolar</span><span className="od-v">{openOrder.usdRate > 0 ? `$${(openOrder.total / openOrder.usdRate).toFixed(2)}` : "-"}</span></div>
                <div className="od-cell"><span className="od-k">Euro</span><span className="od-v">{openOrder.eurRate > 0 ? `€${(openOrder.total / openOrder.eurRate).toFixed(2)}` : "-"}</span></div>
              </div>

              <div className="od-block">
                <p className="od-block-title">Müşteri</p>
                <p className="od-line"><strong>Ad:</strong> {openOrder.customerName}</p>
                <p className="od-line"><strong>Telefon:</strong> {openOrder.phone}</p>
                <p className="od-line"><strong>Adres:</strong> {openOrder.address || "-"}</p>
                <p className="od-line"><strong>Not:</strong> {openOrder.note || "-"}</p>
                {openOrder.couponCode && <p className="od-line"><strong>Kupon:</strong> {openOrder.couponCode} (-{formatPrice(openOrder.discountAmount || 0)})</p>}
              </div>

              <div className="od-block">
                <p className="od-block-title">Kalemler</p>
                {openOrder.items.map((it, idx) => (
                  <div key={idx} className="od-item"><span>{it.name} <span className="od-sku">({it.sku})</span> × {it.quantity}</span><span>{formatPrice(it.price * it.quantity)}</span></div>
                ))}
                <div className="od-item od-item-total"><span>Toplam</span><span>{formatPrice(openOrder.total)}</span></div>
              </div>

              <div className="od-block">
                <p className="od-block-title">Durum zaman çizelgesi</p>
                {(openOrder.logs.length > 0 ? openOrder.logs : [{ status: openOrder.status, note: "Kayıt", createdAt: openOrder.createdAt }]).map((l, idx) => (
                  <div key={idx} className="od-log">
                    <span className="od-dot" aria-hidden="true" />
                    <span className="od-log-status">{statusLabel[l.status] || l.status}</span>
                    <span className="od-log-date">{new Date(l.createdAt).toLocaleString("tr-TR")}</span>
                    {l.note && <span className="od-log-note">{l.note}</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="od-foot">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => print(openOrder)}><Printer size={14} /> Sipariş fişi yazdır</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpenId(null)}>Tamam</button>
            </div>
          </div>
        </div>
      )}

            <div className="order-print" aria-hidden="true">
        {printOrder && (
          <div className="op-sheet" style={{ fontFamily: opFont, fontSize: opSize }}>
            <div className="op-head">
              <div>
                {show("showLogo") && (st.logo ? <img src={st.logo} alt="" style={{maxHeight:36,maxWidth:140,objectFit:"contain",marginBottom:6}} /> : null)}
                {show("showStoreName") && <p className="op-brand">{st.name || "Nezih Makina"}</p>}
                {show("showStoreContact") && (st.phone || st.email) && <p className="op-small">{[st.phone, st.email].filter(Boolean).join(" · ")}</p>}
                {show("showStoreContact") && st.address && <p className="op-small">{st.address}</p>}
                <p className="op-small">Sipariş Fişi</p>
              </div>
              <div className="op-head-right">
                <p className="op-no">{printOrder.orderNo}</p>
                <p className="op-small">Veriliş: {new Date(printOrder.createdAt).toLocaleString("tr-TR")}</p>
                <p className="op-small">Termin: {printOrder.dueAt ? new Date(printOrder.dueAt).toLocaleDateString("tr-TR") : "-"}</p>
                <p className="op-small">Durum: {statusLabel[printOrder.status] || printOrder.status}</p>
              </div>
            </div>
            <div className="op-customer">
              <p><strong>Müşteri:</strong> {printOrder.customerName}</p>
              <p><strong>Telefon:</strong> {printOrder.phone}</p>
              {show("showAddress") && <p><strong>Adres:</strong> {printOrder.address || "-"}</p>}
              {show("showNote") && printOrder.note && <p><strong>Not:</strong> {printOrder.note}</p>}
            </div>
            <table className="op-table">
              <thead><tr><th>Ürün</th><th>SKU</th><th>Adet</th><th>Birim</th><th>Toplam</th></tr></thead>
              <tbody>
                {printOrder.items.map((it, idx) => (
                  <tr key={idx}>
                    <td>{it.name}</td>
                    <td>{it.sku}</td>
                    <td>{it.quantity}</td>
                    <td>{formatPrice(it.price)}</td>
                    <td>{formatPrice(it.price * it.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="op-totals">
              <div><span>Ara toplam</span><span>{formatPrice(printOrder.subtotal || printOrder.total)}</span></div>
              {printOrder.discountAmount > 0 && <div><span>İndirim {printOrder.couponCode ? `(${printOrder.couponCode})` : ""}</span><span>-{formatPrice(printOrder.discountAmount)}</span></div>}
              <div className="op-total"><span>TOPLAM</span><span>{formatPrice(printOrder.total)}</span></div>
              {show("showUsd") && printOrder.usdRate > 0 && <div className="op-small"><span>≈ USD</span><span>${(printOrder.total / printOrder.usdRate).toFixed(2)} (1$ = {printOrder.usdRate} TL)</span></div>}
              {show("showEur") && printOrder.eurRate > 0 && <div className="op-small"><span>≈ EUR</span><span>€{(printOrder.total / printOrder.eurRate).toFixed(2)} (1€ = {printOrder.eurRate} TL)</span></div>}
            </div>
            {show("showFooter") && <p className="op-foot">{pcfg.footerText || `${st.name || "Nezih Makina"} · Bu fiş örnek formattadır, resmi fatura yerine geçmez.`}</p>}
          </div>
        )}
      </div>

      <style>{`
        .order-stats { display:grid; grid-template-columns: minmax(0, 1fr); gap:16px; margin-bottom:20px; }
        .order-stat { background:#fff; border:1px solid rgba(24,25,24,0.10); border-radius:16px; padding:18px 20px; box-shadow:0 1px 2px rgba(24,25,24,0.03); text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .order-stat-k { display:block; font-size:12px; color:var(--ink-3); margin-bottom:8px; }
        .order-stat-v { display:block; font-size:24px; font-weight:600; color:var(--ink); letter-spacing:-0.02em; }
        .filters { display:grid; grid-template-columns: minmax(0,1.2fr) minmax(0,0.5fr) minmax(0,0.8fr); gap:12px; padding:18px; border-bottom:1px solid var(--line); background:#FCFCFA; align-items:center; }
        .filter-search { display:flex; align-items:center; gap:10px; border:1px solid var(--line-strong); border-radius:8px; padding:0 12px; background:#fff; color:var(--ink-3); }
        .filter-input { border:none; outline:none; background:transparent; width:100%; min-height:42px; font-size:14px; color:var(--ink); }
        .bulk-inline { display:flex; gap:8px; }
        .status-select{padding:8px 10px;border:1px solid var(--line-strong);border-radius:8px;background:#fff;font-size:13px;color:var(--ink);}
        .sub-cell { margin-top:3px; font-size:11.5px; color:var(--ink-3); font-family:var(--font-mono), monospace; }
        .due-badge { display:inline-flex; padding:3px 8px; border-radius:999px; font-size:11px; font-weight:600; background:#F0EFEB; color:var(--ink-2); }
        .due-badge.ok { background:#E7EFEB; color:#1E5B47; }
        .due-badge.today { background:#F6F0DF; color:#7A5618; }
        .due-badge.late { background:#FFE1E1; color:#D60000; border:1px solid #FF3B3B; font-weight:800; animation: dueBlink .9s ease-in-out infinite; }
        @keyframes dueBlink { 0%,100% { opacity:1; box-shadow:0 0 0 rgba(255,59,59,0); } 50% { opacity:.35; box-shadow:0 0 0 5px rgba(255,59,59,0.16); } }
        .actions { display:flex; gap:6px; justify-content:flex-end; align-items:center; }
        .mini-action { padding:6px 10px; border:1px solid var(--line-strong); border-radius:6px; background:#fff; font-size:12px; color:var(--ink-2); cursor:pointer; }
        .mini-action:hover { background:#F6F5F1; color:var(--ink); }
        .icon-btn { width:32px; height:32px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; color:var(--ink-2); border:1px solid var(--line); background:#fff; cursor:pointer; }
        .icon-btn:hover { background:#F6F5F1; color:var(--ink); }
        .detail-quick { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
        .detail-quick-label { font-size:13px; font-weight:600; color:var(--ink-3); }
        .od-overlay { position: fixed; inset: 0; background: rgba(24,25,24,0.42); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .od-modal { width: min(760px, 100%); max-height: 90vh; display: flex; flex-direction: column; background: var(--bg); border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 24px 60px rgba(24,25,24,0.24); overflow: hidden; }
        .od-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding: 20px 22px; background: #fff; border-bottom: 1px solid var(--line); }
        .od-kicker { margin: 0; font-family: var(--font-mono), monospace; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-3); }
        .od-title { margin: 6px 0 0; font-size: 22px; font-weight: 600; letter-spacing: -0.02em; color: var(--ink); font-family: var(--font-mono), monospace; }
        .od-sub { margin: 4px 0 0; font-size: 13px; color: var(--ink-2); }
        .od-close { width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; color: var(--ink-2); }
        .od-close:hover { background: rgba(24,25,24,0.06); color: var(--ink); }
        .od-body { padding: 20px 22px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; background: #EAE6DC; }
        .od-body .btn, .od-body .btn-outline { background: #FFFFFF; color: #000000; border-color: #CFCFCF; }
        .od-body .btn:hover, .od-body .btn-outline:hover { background: #F5F5F5; color: #000000; }
        .od-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 10px; }
        .od-cell { background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 12px; min-width: 0; }
        .od-k { display: block; font-size: 11px; color: var(--ink-3); margin-bottom: 5px; }
        .od-v { display: block; font-size: 13px; font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .od-block { background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 16px; }
        .od-block-title { margin: 0 0 10px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ink-3); font-family: var(--font-mono), monospace; }
        .od-line { margin: 0 0 4px; font-size: 13.5px; color: var(--ink-2); line-height: 1.6; }
        .od-item { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 13.5px; color: var(--ink-2); }
        .od-item:last-child { border-bottom: none; }
        .od-item-total { font-weight: 600; color: var(--ink); border-top: 1px solid var(--line-strong); margin-top: 4px; }
        .od-sku { color: var(--ink-3); font-family: var(--font-mono), monospace; font-size: 11.5px; }
        .od-log { display: flex; gap: 10px; align-items: flex-start; font-size: 13px; padding: 5px 0; flex-wrap: wrap; }
        .od-dot { width: 8px; height: 8px; border-radius: 99px; background: #1E5B47; margin-top: 5px; flex-shrink: 0; }
        .od-log-status { min-width: 96px; color: var(--ink); font-weight: 500; }
        .od-log-date { color: var(--ink-3); }
        .od-log-note { color: var(--ink-2); }
        .od-foot { display: flex; justify-content: space-between; gap: 12px; padding: 14px 22px; background: #fff; border-top: 1px solid var(--line); }
        @media (max-width: 700px) { .od-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } }
        .order-print { display:none; }
        @media (max-width: 1000px) { .filters { grid-template-columns: 1fr; } .order-stats { grid-template-columns: repeat(2,minmax(0,1fr)); } }
        @media (max-width: 560px) { .order-stats { grid-template-columns: 1fr; } .bulk-inline { flex-direction: column; } }
        @media print {
          body * { visibility: hidden !important; }
          .order-print, .order-print * { visibility: visible !important; }
          .order-print { display:block !important; position: fixed; left: 0; top: 0; width: 100%; background: #fff; }
          .op-sheet { width: 100%; max-width: 720px; padding: 24px; font-family: Arial, sans-serif; color: #111; font-size: 12px; }
          .op-head { display: flex; justify-content: space-between; gap: 20px; border-bottom: 2px solid #111; padding-bottom: 12px; margin-bottom: 12px; }
          .op-brand { font-size: 18px; font-weight: 700; letter-spacing: 0.1em; margin: 0 0 4px; }
          .op-no { font-family: monospace; font-size: 13px; font-weight: 700; margin: 0 0 4px; }
          .op-small { font-size: 11px; color: #444; margin: 2px 0; }
          .op-head-right { text-align: right; }
          .op-customer { margin-bottom: 12px; display: grid; gap: 2px; }
          .op-customer p { margin: 0; }
          .op-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
          .op-table th { text-align: left; font-size: 10px; text-transform: uppercase; border-bottom: 1px solid #111; padding: 6px 4px; }
          .op-table td { border-bottom: 1px solid #ccc; padding: 6px 4px; font-size: 12px; }
          .op-totals { display: grid; gap: 4px; justify-items: end; margin-bottom: 12px; }
          .op-totals > div { display: flex; gap: 24px; justify-content: space-between; min-width: 260px; }
          .op-totals .op-total { font-weight: 700; font-size: 15px; border-top: 1px solid #111; padding-top: 6px; }
          .op-foot { font-size: 10px; color: #666; margin-top: 16px; }
        }
      `}</style>
    </div>
  );
}
