"use client";
import { useEffect, useRef, useState } from "react";
import { Upload, Save, ChevronDown, ChevronUp } from "lucide-react";

type B = { name?: string; url?: string; image?: string; bg?: string; imgWidth?: string; imgHeight?: string; imgScale?: string; imgShiftX?: string; imgShiftY?: string; imgColor?: string };

const empty: B = { name: "", url: "", image: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", imgColor: "" };
const defaults = (): B[] => Array.from({ length: 18 }, () => ({ ...empty }));

export function AdminHomepageBrands() {
  const [items, setItems] = useState<B[]>(defaults());
  const [open, setOpen] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const [bulkBg, setBulkBg] = useState("#005099");

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/settings", { cache: "no-store" });
        const d = await r.json();
        const raw = d?.workBrands;
        const list = typeof raw === "string" ? JSON.parse(raw || "[]") : Array.isArray(raw) ? raw : [];
        const next = defaults();
        for (let i = 0; i < Math.min(list.length, 18); i++) next[i] = { ...empty, ...(list[i] || {}) };
        setItems(next);
        if (d?.brandLogoBg) setBulkBg(String(d.brandLogoBg));
      } catch {}
    })();
  }, []);

  const save = async (next: B[], extra: Record<string, string> = {}) => {
    setItems(next); setSaving(true); setMsg("");
    try {
      const r = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workBrands: JSON.stringify(next), ...extra }) });
      if (!r.ok) throw new Error("Kaydedilemedi");
      setMsg("Kaydedildi");
    } catch (e: any) { setMsg(e?.message || "Hata"); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 1500); }
  };

  const patch = (idx: number, p: Partial<B>) => items.map((b, i) => i === idx ? { ...b, ...p } : b);

  const upload = async (idx: number, file: File) => {
    setUploading(idx);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || "Yükleme başarısız");
      await save(patch(idx, { image: d.imageUrl || d.url || "" }));
    } catch (e: any) { setMsg(e?.message || "Yükleme hatası"); }
    finally { setUploading(null); }
  };

  const Field = ({ label, value, onChange, onBlur, placeholder = "", style }: any) => {
    const [local, setLocal] = useState(value ?? "");
    const timer = useRef<any>(null);
    useEffect(() => { setLocal(value ?? ""); }, [value]);
    return (
      <label style={{ display: "grid", gap: 6, minWidth: 140, ...style }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{label}</span>
        <input className="field-input" value={local} placeholder={placeholder}
          onChange={(e) => { const v = e.target.value; setLocal(v); clearTimeout(timer.current); timer.current = setTimeout(() => onChange(v), 250); }}
          onBlur={() => { clearTimeout(timer.current); onChange(local); onBlur?.(); }} />
      </label>
    );
  };

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Vitrin</p>
          <h1 className="ad-title">Markalar</h1>
          <p className="ad-lead">Anasayfadaki “Çalıştığımız markalar” logoları. Marka adı girersen ana sayfada logoya tıklayınca o markanın ürünleri açılır.</p>
        </div>
      </div>

      <div className="ad-panel" style={{ marginBottom: 16 }}>
        <div className="ad-panel-head" style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div>
            <h2 className="ad-panel-title">Toplu arka plan</h2>
            <p className="ad-note" style={{ margin: 0 }}>Tüm marka kutularına aynı arka planı uygular.</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(bulkBg) ? bulkBg : "#005099"} onChange={(e) => setBulkBg(e.target.value)} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
            <input className="field-input" value={bulkBg} onChange={(e) => setBulkBg(e.target.value)} style={{ width: 110 }} />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { const c = /^#[0-9a-fA-F]{6}$/.test(bulkBg) ? bulkBg : "#FFFFFF"; void save(items.map((b) => ({ ...b, bg: c })), { brandLogoBg: c }); }}>18 kutuya uygula</button>
            {saving ? <span className="ad-note">Kaydediliyor...</span> : msg ? <span className="ad-note">{msg}</span> : null}
          </div>
        </div>
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head">
          <h2 className="ad-panel-title">Marka kutuları (18)</h2>
        </div>
        <div style={{ display: "grid" }}>
          {items.map((b, idx) => {
            const isOpen = open === idx;
            return (
              <div key={idx} style={{ borderBottom: "1px solid #e5e7eb", padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ width: 72, height: 44, border: "1px solid #d7dfe8", borderRadius: 8, background: b.bg || "#fff", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
                    {b.image ? <img src={b.image} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }} /> : <span style={{ fontSize: 11, color: "#94a3b8" }}>Boş</span>}
                  </div>
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>Marka {idx + 1}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{b.name || "İsim girilmedi"}</div>
                  </div>
                  <label className="btn btn-outline btn-sm" style={{ cursor: "pointer", margin: 0 }}>
                    <Upload size={14} /> {uploading === idx ? "Yükleniyor..." : "Logo yükle"}
                    <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(idx, f); e.target.value = ""; }} />
                  </label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(isOpen ? null : idx)}>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {isOpen ? "Kapat" : "Düzenle"}
                  </button>
                </div>

                {isOpen && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px dashed #e5e7eb", display: "grid", gap: 14 }}>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                      <Field label="Marka adı (ürün filtresi)" value={b.name || ""} placeholder="Örn. YASKAWA" onChange={(v: string) => setItems(patch(idx, { name: v }))} onBlur={undefined} />
                      <Field label="Logo URL" value={b.image || ""} placeholder="/uploads/logo.png" onChange={(v: string) => setItems(patch(idx, { image: v }))} onBlur={undefined} />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
                      <Field label="Genişlik (px)" value={String(b.imgWidth ?? "")} placeholder="örn 140" onChange={(v: string) => setItems(patch(idx, { imgWidth: v }))} onBlur={undefined} />
                      <Field label="Yükseklik (px)" value={String(b.imgHeight ?? "")} placeholder="örn 46" onChange={(v: string) => setItems(patch(idx, { imgHeight: v }))} onBlur={undefined} />
                      <Field label="Ölçek" value={String(b.imgScale ?? "")} placeholder="örn 1.2" onChange={(v: string) => setItems(patch(idx, { imgScale: v }))} onBlur={undefined} />
                      <Field label="Yatay (px)" value={String(b.imgShiftX ?? "")} placeholder="0" onChange={(v: string) => setItems(patch(idx, { imgShiftX: v }))} onBlur={undefined} />
                      <Field label="Dikey (px)" value={String(b.imgShiftY ?? "")} placeholder="0" onChange={(v: string) => setItems(patch(idx, { imgShiftY: v }))} onBlur={undefined} />
                    </div>
                    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 6 }}>Canlı önizleme</div>
                        <div style={{ width: 176, height: 76, border: "1px solid #D7DFE8", borderRadius: 12, overflow: "hidden", padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "center", background: b.bg || "#FFFFFF", boxShadow: "0 1px 2px rgba(15,23,42,0.04)" }}>
                          {b.image ? (() => {
                            const customW = b.imgWidth ? (parseInt(String(b.imgWidth), 10) || undefined) : undefined;
                            const customH = b.imgHeight ? (parseInt(String(b.imgHeight), 10) || undefined) : undefined;
                            const customScale = b.imgScale ? (parseFloat(String(b.imgScale)) || undefined) : undefined;
                            const imgColor = String((b as any).imgColor || "").trim();
                            const extraScale: Record<number, number> = { 0: 1.55, 1: 1.35, 4: 1.35 };
                            const defaultShift: Record<number, { x: number; y: number }> = { 7: { x: 0, y: -4 } };
                            const sc = extraScale[idx] ?? 1;
                            const shiftX = b.imgShiftX !== "" && b.imgShiftX !== undefined ? (parseInt(String(b.imgShiftX), 10) || 0) : (defaultShift[idx]?.x ?? 0);
                            const shiftY = b.imgShiftY !== "" && b.imgShiftY !== undefined ? (parseInt(String(b.imgShiftY), 10) || 0) : (defaultShift[idx]?.y ?? 0);
                            const hasCustomSize = !!(customW || customH);
                            const finalScale = customScale ?? (1.18 * sc);
                            const transforms = [ (shiftX !== 0 || shiftY !== 0) ? `translate(${shiftX}px, ${shiftY}px)` : "", finalScale !== 1 ? `scale(${finalScale})` : "" ].filter(Boolean).join(" ");
                            const common: any = { display: "block", width: customW ?? (hasCustomSize ? "auto" : "100%"), height: customH ?? (hasCustomSize ? "auto" : "100%"), maxWidth: hasCustomSize ? "none" : "100%", maxHeight: hasCustomSize ? "none" : "100%", transform: transforms || undefined };
                            if (imgColor) return <div aria-label={b.name || "Marka"} role="img" style={{ ...common, backgroundColor: imgColor, WebkitMaskImage: `url(${b.image})`, WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", WebkitMaskSize: "contain", maskImage: `url(${b.image})`, maskRepeat: "no-repeat", maskPosition: "center", maskSize: "contain" } as any} />;
                            return <img src={b.image} alt={b.name || "Marka"} style={{ ...common, objectFit: "contain", objectPosition: "center" }} />;
                          })() : <span style={{ fontSize: 11, color: "#94a3b8" }}>Logo yok</span>}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Konum</span>
                      <div style={{ display: "grid", gridTemplateColumns: "36px 36px 36px", gridTemplateRows: "36px 36px 36px", gap: 4 }}>
                        <span />
                        <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} onClick={() => { const y = (parseInt(String(items[idx].imgShiftY || 0),10)||0) - 2; void save(patch(idx,{imgShiftY:String(y)})); }}>↑</button>
                        <span />
                        <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} onClick={() => { const x = (parseInt(String(items[idx].imgShiftX || 0),10)||0) - 2; void save(patch(idx,{imgShiftX:String(x)})); }}>←</button>
                        <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Ortala" onClick={() => void save(patch(idx,{imgShiftX:"0",imgShiftY:"0"}))}>•</button>
                        <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} onClick={() => { const x = (parseInt(String(items[idx].imgShiftX || 0),10)||0) + 2; void save(patch(idx,{imgShiftX:String(x)})); }}>→</button>
                        <span />
                        <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} onClick={() => { const y = (parseInt(String(items[idx].imgShiftY || 0),10)||0) + 2; void save(patch(idx,{imgShiftY:String(y)})); }}>↓</button>
                        <span />
                      </div>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => void save(patch(idx,{imgShiftX:"",imgShiftY:""}))}>Konumu sıfırla</button>
                    </div>

                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-end" }}>
                      <label style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Arka plan</span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <input type="color" value={(b.bg || "#FFFFFF").slice(0, 7)} onChange={(e) => setItems(patch(idx, { bg: e.target.value }))} onBlur={() => void save(items)} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
                          <input className="field-input" value={b.bg || ""} onChange={(e) => setItems(patch(idx, { bg: e.target.value }))} onBlur={() => { let v=(items[idx].bg||"").trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; void save(patch(idx, { bg: v })); }} placeholder="#FFFFFF" style={{ width: 110 }} />
                        </div>
                      </label>
                      <label style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Resim rengi</span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <input type="color" value={String((b as any).imgColor || "#FFFFFF").slice(0, 7)} onChange={(e) => setItems(patch(idx, { imgColor: e.target.value } as any))} onBlur={() => void save(items)} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
                          <input className="field-input" value={String((b as any).imgColor || "")} onChange={(e) => setItems(patch(idx, { imgColor: e.target.value } as any))} onBlur={() => { let v=String((items[idx] as any).imgColor||"").trim(); if(v && !v.startsWith("#")) v="#"+v; if(!/^#[0-9a-fA-F]{6}$/.test(v)) v=""; void save(patch(idx, { imgColor: v } as any)); }} placeholder="#FFFFFF" style={{ width: 110 }} />
                        </div>
                      </label>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => void save(items)}><Save size={14} /> Kaydet</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => void save(patch(idx, { image: "", name: "", url: "", bg: "", imgWidth: "", imgHeight: "", imgScale: "", imgShiftX: "", imgShiftY: "", imgColor: "" }))}>Kutuyu temizle</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
