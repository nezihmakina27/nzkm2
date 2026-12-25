"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Save } from "lucide-react";
import MarketRatesLive from "@/components/market-rates-live";

type Category = { id: string; name: string; slug: string; parentId: string };
type Product = any;

function num(v: any, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeCurrency(v: any): "TL" | "USD" | "EUR" {
  const c = String(v || "USD").toUpperCase();
  return c === "TL" || c === "EUR" ? c : "USD";
}

function groupSlugForCategory(categories: Category[], categoryId: string) {
  const cat = categories.find((c) => c.id === categoryId);
  if (!cat) return "";
  if (!cat.parentId) return String(cat.slug || "");
  const parent = categories.find((c) => c.id === cat.parentId);
  return String(parent?.slug || cat.slug || "");
}

function isMachineGroup(categories: Category[], categoryId: string) {
  return groupSlugForCategory(categories, categoryId).includes("makina");
}
function isSpareGroup(categories: Category[], categoryId: string) {
  return groupSlugForCategory(categories, categoryId).includes("yedek");
}

export function AdminStock({
  initialProducts,
  categories,
  brands,
}: {
  initialProducts: Product[];
  categories: Category[];
  brands: any[];
}) {
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [draftGroup, setDraftGroup] = useState("all");
  const [draftMachine, setDraftMachine] = useState("all");
  const [draftStatus, setDraftStatus] = useState("all");
  const [draftBrand, setDraftBrand] = useState("all");
  const [q, setQ] = useState("");

  const [appliedGroup, setAppliedGroup] = useState("all");
  const [appliedMachine, setAppliedMachine] = useState("all");
  const [appliedStatus, setAppliedStatus] = useState("all");
  const [appliedBrand, setAppliedBrand] = useState("all");
  const [appliedQ, setAppliedQ] = useState("");

  const [savingId, setSavingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [rates, setRates] = useState<any>(null);
  const [showCost, setShowCost] = useState(false);
  const [listCur, setListCur] = useState<"TL" | "USD" | "EUR" | "ORIGINAL">("ORIGINAL");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/market-rates", { cache: "no-store" });
        const d = await res.json().catch(() => ({}));
        const usdSatis = Number(String(d?.rates?.usd?.satis ?? "").replace(",", "."));
        const usdAlis = Number(String(d?.rates?.usd?.alis ?? "").replace(",", "."));
        const eurSatis = Number(String(d?.rates?.eur?.satis ?? "").replace(",", "."));
        const eurAlis = Number(String(d?.rates?.eur?.alis ?? "").replace(",", "."));
        if (alive) setRates({ usdTry: usdSatis || usdAlis, eurTry: eurSatis || eurAlis, usdSatis, usdAlis, eurSatis, eurAlis });
      } catch {}
    };
    load();
    return () => { alive = false; };
  }, []);

  const mainGroups = useMemo(() => categories.filter((c) => !c.parentId), [categories]);
  const machinesForGroup = useMemo(
    () => (draftGroup === "all" ? [] : categories.filter((c) => c.parentId === draftGroup)),
    [categories, draftGroup]
  );

  const applyFilters = () => {
    setAppliedGroup(draftGroup);
    setAppliedMachine(draftMachine);
    setAppliedStatus(draftStatus);
    setAppliedBrand(draftBrand);
    setAppliedQ(q.trim());
  };

  const groupCategoryIds = (groupId: string) => {
    const ids = new Set<string>();
    ids.add(groupId);
    categories.filter((c) => c.parentId === groupId).forEach((c) => ids.add(c.id));
    return ids;
  };

  const filtered = useMemo(() => {
    const query = appliedQ.toLowerCase();
    return items.filter((p) => {
      const catId = String(p.categoryId || "");
      const pCat = categories.find((c) => c.id === catId);
      const inGroup =
        appliedGroup === "all" ? true : groupCategoryIds(appliedGroup).has(catId);
      const inMachine = appliedMachine === "all" ? true : catId === appliedMachine;
      const inStatus =
        appliedStatus === "all" ? true : appliedStatus === "active" ? !!p.active : !p.active;
      const inBrand =
        appliedBrand === "all"
          ? true
          : String(p.brand || "").toLowerCase() === appliedBrand.toLowerCase();
      const inQ =
        !query ||
        String(p.name || "").toLowerCase().includes(query) ||
        String(p.sku || "").toLowerCase().includes(query) ||
        String(p.brand || "").toLowerCase().includes(query);
      return inGroup && inMachine && inStatus && inBrand && inQ;
    });
  }, [items, appliedGroup, appliedMachine, appliedStatus, appliedBrand, appliedQ, categories]);

  const updateLocal = (id: string, patch: Partial<Product>) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const getPriceInput = (p: Product) => {
    const cur = normalizeCurrency(p.currency);
    if (cur === "TL") return p.price ?? 0;
    // foreign currency: use priceOriginal when present
    const o = num(p.priceOriginal, 0);
    return o > 0 ? o : (p.price ?? 0);
  };

  const applyPriceInput = (p: Product, raw: string) => {
    const cur = normalizeCurrency(p.currency);
    const val = raw;
    if (cur === "TL") {
      const n = num(val, 0);
      updateLocal(p.id, { price: val, priceOriginal: n });
      return;
    }
    const amount = num(val, 0);
    const rate = cur === "USD" ? Number(rates?.usdSatis || rates?.usdTry || 0) : Number(rates?.eurSatis || rates?.eurTry || 0);
    const tl = amount > 0 && rate > 0 ? Number((amount * rate).toFixed(2)) : num(p.price, 0);
    // keep the typed original in a transient field for input control
    updateLocal(p.id, { _priceInput: val, priceOriginal: amount, price: tl });
  };

  const changeCurrency = (p: Product, next: "TL" | "USD" | "EUR") => {
    if (next === "TL") {
      const tl = num(p.price, 0);
      updateLocal(p.id, { currency: next, _priceInput: String(tl || ""), priceOriginal: tl, price: tl });
      return;
    }
    // switching to foreign currency: keep original if same currency, else clear original and keep TL
    const prev = normalizeCurrency(p.currency);
    const prevOriginal = num(p.priceOriginal, 0);
    const amount = prev === next && prevOriginal > 0 ? prevOriginal : 0;
    const rate = next === "USD" ? Number(rates?.usdSatis || rates?.usdTry || 0) : Number(rates?.eurSatis || rates?.eurTry || 0);
    const tl = amount > 0 && rate > 0 ? Number((amount * rate).toFixed(2)) : num(p.price, 0);
    updateLocal(p.id, { currency: next, _priceInput: amount > 0 ? String(amount) : "", priceOriginal: amount, price: tl });
  };

  const fmtMoney = (p: Product, kind: "price" | "cost") => {
    const cur = normalizeCurrency(p.currency);
    const original = num(kind === "cost" ? p.costOriginal : p.priceOriginal, 0);
    const tlStored = num(kind === "cost" ? p.costPrice : p.price, 0);
    const usd = Number(rates?.usdSatis || rates?.usdTry || 0);
    const eur = Number(rates?.eurSatis || rates?.eurTry || 0);
    const tl = (original > 0 && cur === "USD" && usd) ? original * usd
      : (original > 0 && cur === "EUR" && eur) ? original * eur
      : (original > 0 && cur === "TL") ? original
      : tlStored;
    if (listCur === "ORIGINAL") {
      if (original > 0 && cur === "USD") return "$" + original.toFixed(2);
      if (original > 0 && cur === "EUR") return "€" + original.toFixed(2);
      if (original > 0 && cur === "TL") return tl.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
      return tlStored.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
    }
    if (listCur === "USD") {
      if (original > 0 && cur === "USD") return "$" + original.toFixed(2);
      if (usd && tl > 0) return "$" + (tl / usd).toFixed(2);
      return "$0.00";
    }
    if (listCur === "EUR") {
      if (original > 0 && cur === "EUR") return "€" + original.toFixed(2);
      if (eur && tl > 0) return "€" + (tl / eur).toFixed(2);
      return "€0.00";
    }
    return tl.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
  };

  const save = async (p: Product) => {
    setSavingId(p.id);
    setMsg(null);
    try {
      const machine = isMachineGroup(categories, String(p.categoryId || ""));
      const spare = isSpareGroup(categories, String(p.categoryId || ""));
      let cur = normalizeCurrency(p.currency);
      if (machine && cur === "USD") cur = "EUR";
      if (spare && cur === "EUR") cur = "USD";
      const originalAmount = cur === "TL" ? num(p.price, 0) : num(p.priceOriginal, 0);
      let priceTl = num(p.price, 0);
      if (cur !== "TL") {
        const rate = cur === "USD" ? Number(rates?.usdSatis || rates?.usdTry || 0) : Number(rates?.eurSatis || rates?.eurTry || 0);
        if (originalAmount > 0 && rate > 0) priceTl = Number((originalAmount * rate).toFixed(2));
      } else {
        priceTl = originalAmount;
      }

      const originalCost = cur === "TL" ? num(p.costPrice, 0) : num(p.costOriginal, 0);
      let costTl = num(p.costPrice, 0);
      if (cur !== "TL") {
        const rate = cur === "USD" ? Number(rates?.usdAlis || rates?.usdTry || 0) : Number(rates?.eurAlis || rates?.eurTry || 0);
        if (originalCost > 0 && rate > 0) costTl = Number((originalCost * rate).toFixed(2));
      } else {
        costTl = originalCost;
      }

      // PUT endpoint expects full product payload
      const payload = {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        description: p.description || "",
        price: priceTl,
        discountPercent: num(p.discountPercent, 0),
        costPrice: costTl,
        stock: Math.max(0, parseInt(String(p.stock ?? 0), 10) || 0),
        lowStockLimit: Math.max(0, parseInt(String(p.lowStockLimit ?? 5), 10) || 0),
        brand: p.brand || "",
        featured: !!p.featured,
        active: p.active !== false,
        imageUrl: p.imageUrl || null,
        originalUrl: p.originalUrl || null,
        images: (() => {
          try {
            const extra = typeof p.images === "string" ? JSON.parse(p.images || "[]") : Array.isArray(p.images) ? p.images : [];
            const main = p.imageUrl ? [p.imageUrl] : [];
            return [...main, ...(Array.isArray(extra) ? extra : [])];
          } catch {
            return p.imageUrl ? [p.imageUrl] : [];
          }
        })(),
        badgesJson: p.badgesJson || "[]",
        categoryId: p.categoryId,
        currency: cur,
        priceOriginal: originalAmount,
        costOriginal: originalCost,
        taxRate: num(p.taxRate, 0),
        stockType: p.stockType || "Adet",
        catalogOrder: parseInt(String(p.catalogOrder ?? 0), 10) || 0,
        barcodes: (() => {
          try { const b = typeof p.barcodes === "string" ? JSON.parse(p.barcodes || "[]") : p.barcodes; return Array.isArray(b) ? b : []; } catch { return []; }
        })(),
      };
      const res = await fetch(`/api/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Kaydedilemedi");
      setItems((prev) => prev.map((x) => (x.id === p.id ? { ...x, ...data } : x)));
      setMsg({ type: "ok", text: `"${p.name}" güncellendi.` });
    } catch (e: any) {
      setMsg({ type: "err", text: e?.message || "Hata oluştu." });
    } finally {
      setSavingId(null);
      setTimeout(() => setMsg(null), 2000);
    }
  };

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Yönetim</p>
          <h1 className="ad-title">Stok</h1>
          <p className="ad-lead">Ürünlerin alış fiyatı, satış fiyatı ve stok bilgilerini buradan hızlıca düzenleyin.</p>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <MarketRatesLive compact />
      </div>

      {msg && (
        <div style={{ marginBottom: 14, padding: "12px 14px", borderRadius: 10, fontWeight: 700, fontSize: 14, border: "1px solid", borderColor: msg.type === "ok" ? "#9CC7AE" : "#E7B8B0", background: msg.type === "ok" ? "#EDF7F1" : "#FBEAEA", color: msg.type === "ok" ? "#1E5B47" : "#9F2F2F" }}>
          {msg.text}
        </div>
      )}

      <div className="ad-panel" style={{ marginBottom: 18 }}>
        <div className="filters">
          <select className="field-select" value={draftGroup} onChange={(e) => { setDraftGroup(e.target.value); setDraftMachine("all"); }} style={{ background: "#EAE6DC", color: "#000000" }}>
            <option value="all">Stok</option>
            {mainGroups.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="field-select" value={draftMachine} onChange={(e) => setDraftMachine(e.target.value)} style={{ background: "#EAE6DC", color: "#000000" }} disabled={draftGroup === "all"}>
            <option value="all">{draftGroup === "all" ? "Önce katalog seçin" : "Tüm makinalar"}</option>
            {machinesForGroup.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="field-select" value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)} style={{ background: "#EAE6DC", color: "#000000" }}>
            <option value="all">Aktif / Pasif (Tümü)</option>
            <option value="active">Aktif</option>
            <option value="passive">Pasif</option>
          </select>
          <select className="field-select" value={draftBrand} onChange={(e) => setDraftBrand(e.target.value)} style={{ background: "#EAE6DC", color: "#000000" }}>
            <option value="all">Tüm markalar</option>
            {brands.map((b: any) => <option key={b.id || b.name} value={b.name}>{b.name}</option>)}
          </select>
          <div className="filter-search"><Search size={16} /><input className="filter-input" placeholder="Ürün adı, barkod veya marka ara" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") applyFilters(); }} /></div>
          <button type="button" className="btn btn-primary" onClick={applyFilters} style={{ minHeight: 42 }}>Ara / Filtrele</button>
        </div>

        <div style={{ padding: "10px 18px", borderBottom: "1px solid var(--line)", background: "#FCFCFA", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>Stok listesi ({filtered.length} / {items.length})</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#444" }}>Gösterim:</span>
            <button type="button" className={`btn btn-sm ${listCur === "ORIGINAL" ? "btn-primary" : "btn-outline"}`} onClick={() => setListCur("ORIGINAL")}>Orijinal (girdiğim kur)</button>
            <button type="button" className={`btn btn-sm ${listCur === "USD" ? "btn-primary" : "btn-outline"}`} onClick={() => setListCur("USD")}>USD</button>
            <button type="button" className={`btn btn-sm ${listCur === "EUR" ? "btn-primary" : "btn-outline"}`} onClick={() => setListCur("EUR")}>EUR</button>
            <button type="button" className={`btn btn-sm ${listCur === "TL" ? "btn-primary" : "btn-outline"}`} onClick={() => setListCur("TL")}>TL</button>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setShowCost((v) => !v)} style={{ marginLeft: 8 }}>{showCost ? "Alış Gizle" : "Alış Göster"}</button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 860 }}>
            <thead>
              <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #e5e7eb", textAlign: "left" }}>
                <th style={{ padding: "12px 14px", fontSize: 12, color: "#475569" }}>Ürün</th>
                <th style={{ padding: "12px 14px", fontSize: 12, color: "#475569" }}>Marka / Kategori</th>
                <th style={{ padding: "12px 14px", fontSize: 12, color: "#475569", width: 220 }}>Alış fiyatı / Para birimi</th>
                <th style={{ padding: "12px 14px", fontSize: 12, color: "#475569", width: 220 }}>Satış fiyatı / Para birimi</th>
                <th style={{ padding: "12px 14px", fontSize: 12, color: "#475569", width: 120 }}>Stok</th>
                <th style={{ padding: "12px 14px", fontSize: 12, color: "#475569", width: 120 }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                const machine = isMachineGroup(categories, String(p.categoryId || ""));
                const spare = isSpareGroup(categories, String(p.categoryId || ""));
                const rawCur = normalizeCurrency(p.currency);
                const cur = machine && rawCur === "USD" ? "EUR" : spare && rawCur === "EUR" ? "USD" : rawCur;
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid #eef2f7" }}>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 8, background: "#f3f4f6", border: "1px solid #e5e7eb", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {p.imageUrl ? <img src={String(p.imageUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 10, color: "#94a3b8" }}>Yok</span>}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 320 }}>{p.name}</div>
                          <div style={{ fontSize: 12, color: "#64748b" }}>{p.sku || "-"}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px", fontSize: 13, color: "#334155" }}>
                      <div>{p.brand || "-"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{cat?.name || "-"}</div>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 13, color: "#334155", fontWeight: 600 }}>{showCost ? fmtMoney(p, "cost") : "*****"}</span>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowCost((v) => !v)} style={{ padding: "2px 8px", minHeight: 24, fontSize: 11 }}>{showCost ? "Gizle" : "Göster"}</button>
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <input
                          className="field-input"
                          type="number"
                          min={0}
                          step="0.01"
                          value={p._priceInput ?? (cur === "TL" ? (p.price ?? 0) : (num(p.priceOriginal, 0) > 0 ? p.priceOriginal : (p.price ?? 0)))}
                          onChange={(e) => applyPriceInput({ ...p, currency: cur }, e.target.value)}
                          style={{ width: 110 }}
                        />
                        <select
                          className="field-select"
                          value={cur}
                          onChange={(e) => changeCurrency({ ...p, currency: cur }, normalizeCurrency(e.target.value))}
                          style={{ width: 84, minWidth: 84 }}
                        >
                          <option value="TL">TL</option>
                          {!machine && <option value="USD">USD</option>}
                          {!spare && <option value="EUR">EUR</option>}
                        </select>
                      </div>
                      {(listCur !== "ORIGINAL" || cur !== "TL") && (
                        <div style={{ marginTop: 4, fontSize: 12, fontWeight: 600, color: "#334155" }}>
                          {listCur === "ORIGINAL"
                            ? `TL karşılığı: ${num(p.price, 0).toLocaleString("tr-TR", { maximumFractionDigits: 2 })} TL`
                            : `Gösterim (${listCur}): ${fmtMoney(p, "price")}`}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <input
                        className="field-input"
                        type="number"
                        min={0}
                        step="1"
                        value={p.stock ?? 0}
                        onChange={(e) => updateLocal(p.id, { stock: e.target.value })}
                        style={{ width: 96 }}
                      />
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => save(p)} disabled={savingId === p.id}>
                        <Save size={14} /> {savingId === p.id ? "Kaydediliyor..." : "Kaydet"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: 24, textAlign: "center", color: "#64748b" }}>Sonuç bulunamadı.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .filters { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)) auto; gap: 12px; padding: 18px; border-bottom: 1px solid var(--line); background: #FCFCFA; align-items: end; }
        .filter-search { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 12px; border: 1px solid var(--line); background: #fff; color: var(--muted); }
        .filter-input { border: 0; outline: none; background: transparent; width: 100%; min-width: 0; color: var(--ink); font: inherit; }
        @media (max-width: 1100px) { .filters { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 800px) { .filters { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
