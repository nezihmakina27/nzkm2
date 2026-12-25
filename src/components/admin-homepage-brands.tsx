"use client";
import { useEffect, useRef, useState } from "react";
import { Upload, Save, ChevronDown, ChevronUp } from "lucide-react";

type Box = {
  image: string;
  bg: string;
  textColor: string;
  shiftX: string;
  shiftY: string;
  imgWidth: string;
  imgHeight: string;
  imgScale: string;
};

const DEFAULT_IMAGES = [
  "/uploads/1797599990297-gemini_generated_image_5e2cc923cf3c5574.webp",
  "/uploads/1797600873975-gemini_generated_image_dba9fb47d16df94d.webp",
  "/uploads/1797601713459-gemini_generated_image_7e2a8aeb4e8ec909.webp",
  "/uploads/1797602539850-gemini_generated_image_1e56ddac358dbf91.webp",
  "/uploads/1797604531116-gemini_generated_image_4b6e17b2338b7db1.webp",
  "/uploads/1797604640942-gemini_generated_image_2498b6815f0658bb.webp",
  "/uploads/1797604867423-gemini_generated_image_849f1ff6ba85e4cb.webp",
  "/uploads/1797605080557-gemini_generated_image_b967a02ab247a1c2.webp",
  "/uploads/1797605819237-gemini_generated_image_3a3b6f7cd05af967.webp",
  "/uploads/1797606559873-gemini_generated_image_4e7234e9ff449ddb.webp",
  "/uploads/1797606832805-gemini_generated_image_95d99eba09a8e50b.webp",
  "/uploads/1797607315710-gemini_generated_image_c070b147b9c9635e.webp",
  "/uploads/1797608082841-gemini_generated_image_c24983c137587204.webp",
  "/uploads/1797608374385-gemini_generated_image_c0031f0cda18d019.webp",
  "/uploads/1797851852893-71ed49f23e6a6b56.webp",
  "/uploads/1797853668076-ba37fdba5081ca11.webp",
  "/uploads/Gemini_Generated_Image_a4a1ca072061361a.png",
  "/uploads/Gemini_Generated_Image_bd75414fd546f3a9 (1).png",
];

const emptyBox = (): Box => ({ image: "", bg: "", textColor: "", shiftX: "", shiftY: "", imgWidth: "", imgHeight: "", imgScale: "" });
const defaultBoxes = (): Box[] => DEFAULT_IMAGES.map((image) => ({ ...emptyBox(), image }));

const LAYOUT_DEFAULTS: Record<string, string> = {
  brandsYedekCardWidth: "176",
  brandsYedekCardHeight: "76",
  brandsYedekGap: "14",
  brandsYedekPaddingY: "10",
  brandsYedekPaddingX: "14",
  brandsYedekRadius: "12",
  brandsYedekSectionPadding: "44",
  brandsYedekBg: "#000000",
  brandsYedekBorderColor: "#958e71",
};

const LAYOUT_FIELDS: Array<[string, string, string]> = [
  ["brandsYedekCardWidth", "Kutu genişliği (px)", "176"],
  ["brandsYedekCardHeight", "Kutu yüksekliği (px)", "76"],
  ["brandsYedekGap", "Kutular arası boşluk (px)", "14"],
  ["brandsYedekPaddingY", "Kutu üst/alt iç boşluk (px)", "10"],
  ["brandsYedekPaddingX", "Kutu sağ/sol iç boşluk (px)", "14"],
  ["brandsYedekRadius", "Köşe yuvarlaklığı (px)", "12"],
  ["brandsYedekSectionPadding", "Bölüm üst/alt boşluğu (px)", "44"],
];

export function AdminHomepageBrands() {
  const [boxes, setBoxes] = useState<Box[]>(defaultBoxes);
  const boxesRef = useRef<Box[]>(boxes);
  const [layout, setLayout] = useState<Record<string, string>>(LAYOUT_DEFAULTS);
  const [bannerImage, setBannerImage] = useState("/uploads/home-banner-gemini-ecd172.jpg");
  const [bannerBg, setBannerBg] = useState("#FFFFFF");
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const [bulkBg, setBulkBg] = useState("#000000");
  const putQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/settings", { cache: "no-store" });
        const d = await r.json();
        const nextLayout = { ...LAYOUT_DEFAULTS };
        for (const k of Object.keys(LAYOUT_DEFAULTS)) {
          if (d?.[k] !== undefined && d[k] !== "") nextLayout[k] = String(d[k]);
        }
        setLayout(nextLayout);
        setBulkBg(nextLayout.brandsYedekBg || "#000000");
        if (d?.homeBannerImage) setBannerImage(String(d.homeBannerImage));
        if (d?.homeBannerBg) setBannerBg(String(d.homeBannerBg));
        const raw = d?.brandsYedekImages;
        const list = typeof raw === "string" ? JSON.parse(raw || "null") : Array.isArray(raw) ? raw : null;
        if (Array.isArray(list)) {
          const next = Array.from({ length: 18 }, (_, i) => {
            const x = list[i];
            if (typeof x === "string") return { ...emptyBox(), image: x || DEFAULT_IMAGES[i] || "" };
            return {
              image: String(x?.image ?? DEFAULT_IMAGES[i] ?? ""),
              bg: String(x?.bg || ""),
              textColor: String(x?.textColor || ""),
              shiftX: String(x?.shiftX ?? ""),
              shiftY: String(x?.shiftY ?? ""),
              imgWidth: String(x?.imgWidth ?? ""),
              imgHeight: String(x?.imgHeight ?? ""),
              imgScale: String(x?.imgScale ?? ""),
            };
          });
          boxesRef.current = next;
          setBoxes(next);
        }
      } catch { /* keep defaults */ }
    })();
  }, []);

  // Ardışık değişikliklerin yarış durumunu önlemek için PUT isteklerini sıraya al.
  const put = (patch: Record<string, string>): Promise<void> => {
    const task = putQueueRef.current.then(async () => {
      setSaving(true); setMsg("");
      try {
        const r = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
        if (!r.ok) throw new Error("Kaydedilemedi");
        setMsg("Kaydedildi");
      } catch (e: any) { setMsg(e?.message || "Hata"); }
      finally { setSaving(false); setTimeout(() => setMsg(""), 1500); }
    });
    putQueueRef.current = task.catch(() => undefined);
    return task;
  };

  const saveBoxes = (next: Box[]) => {
    boxesRef.current = next;
    setBoxes(next);
    void put({ brandsYedekImages: JSON.stringify(next) });
  };

  const updateBox = (idx: number, patch: Partial<Box>, saveNow = true) => {
    const next = boxesRef.current.map((b, i) => (i === idx ? { ...b, ...patch } : b));
    if (saveNow) saveBoxes(next);
    else { boxesRef.current = next; setBoxes(next); }
  };

  const saveLayout = (key: string, value: string) => {
    setLayout((p) => ({ ...p, [key]: value }));
    void put({ [key]: value });
  };

  const uploadBanner = async (file: File) => {
    setUploadingBanner(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || "Yükleme başarısız");
      const url = d.imageUrl || d.url || "";
      setBannerImage(url);
      void put({ homeBannerImage: url });
    } catch (e: any) { setMsg(e?.message || "Yükleme hatası"); }
    finally { setUploadingBanner(false); }
  };

  const upload = async (idx: number, file: File) => {
    setUploading(idx);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || "Yükleme başarısız");
      updateBox(idx, { image: d.imageUrl || d.url || "" });
    } catch (e: any) { setMsg(e?.message || "Yükleme hatası"); }
    finally { setUploading(null); }
  };

  const cardStyle = {
    width: `${Math.min(800, Math.max(40, Number(layout.brandsYedekCardWidth) || 176))}px`,
    height: `${Math.min(500, Math.max(30, Number(layout.brandsYedekCardHeight) || 76))}px`,
    border: `1.5px solid ${layout.brandsYedekBorderColor || "#958e71"}`,
    borderRadius: `${Number(layout.brandsYedekRadius) || 0}px`,
    padding: `${layout.brandsYedekPaddingY ?? "10"}px ${layout.brandsYedekPaddingX ?? "14"}px`,
    background: layout.brandsYedekBg || "#000000",
  };

  const thumbImg = (box: Box) => {
    const src = box.image ? encodeURI(box.image) : "";
    if (!src) return <span style={{ fontSize: 11, color: "#94a3b8" }}>Boş</span>;
    const tint = /^#[0-9a-fA-F]{3,8}$/.test(box.textColor.trim()) ? box.textColor.trim() : "";
    const realW = Math.min(800, Math.max(40, Number(layout.brandsYedekCardWidth) || 176));
    const realH = Math.min(500, Math.max(30, Number(layout.brandsYedekCardHeight) || 76));
    // Önizleme gerçek kutu oranını korusun (maks 140px genişlik).
    const previewW = Math.min(140, realW);
    const factor = previewW / realW;
    const w = box.imgWidth ? Math.min(1000, Math.max(5, Number(box.imgWidth) || 0)) : 0;
    const h = box.imgHeight ? Math.min(600, Math.max(5, Number(box.imgHeight) || 0)) : 0;
    const scale = Math.min(50, Math.max(0.1, Number(box.imgScale) || 1));
    const dx = Number(box.shiftX) || 0;
    const dy = Number(box.shiftY) || 0;
    const transforms = [
      ...(dx || dy ? [`translate(${dx * factor}px, ${dy * factor}px)`] : []),
      ...(scale !== 1 ? [`scale(${scale})`] : []),
    ];
    const st: any = {
      width: w ? `${w * factor}px` : "100%",
      height: h ? `${h * factor}px` : "100%",
      maxWidth: w ? "none" : "100%",
      maxHeight: h ? "none" : "100%",
      objectFit: "contain",
      display: "block",
      transform: transforms.length ? transforms.join(" ") : undefined,
      transformOrigin: "center center",
    };
    const inner = tint
      ? <div style={{ ...st, backgroundColor: tint, WebkitMaskImage: `url("${src}")`, WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", WebkitMaskSize: "contain", maskImage: `url("${src}")`, maskRepeat: "no-repeat", maskPosition: "center", maskSize: "contain" }} />
      : <img src={src} alt="" style={st} />;
    return { inner, previewW, previewH: Math.max(36, realH * factor) };
  };

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Vitrin</p>
          <h1 className="ad-title">Markalar</h1>
          <p className="ad-lead">Anasayfadaki “Çalıştığımız markalar” alanı. Boyut, aralık, renk ve her markanın kendi konumu/arka planı/yazı rengi/resim boyutu buradan düzenlenir; değişiklikler anında kaydedilir.</p>
        </div>
        {saving ? <span className="ad-note">Kaydediliyor...</span> : msg ? <span className="ad-note">{msg}</span> : null}
      </div>

      <div className="ad-panel" style={{ marginBottom: 16 }}>
        <div className="ad-panel-head">
          <h2 className="ad-panel-title">Anasayfa tanıtım bannerı</h2>
          <p className="ad-note" style={{ marginTop: 4 }}>Anasayfadaki büyük tanıtım görseli (markalar/kargo bölümü üstündeki banner). 1 fotoğraf yükleyebilir ve arka plan rengini ayarlayabilirsiniz.</p>
        </div>
        <div style={{ padding: "14px 16px", display: "grid", gap: 14 }}>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ width: 320, maxWidth: "100%", height: 150, border: "1px solid #d1d5db", borderRadius: 10, background: bannerBg || "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              {bannerImage ? <img src={encodeURI(bannerImage)} alt="Banner" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} /> : <span style={{ fontSize: 12, color: "#94a3b8" }}>Görsel yok</span>}
            </div>
            <div style={{ display: "grid", gap: 10, minWidth: 260, flex: "1 1 260px" }}>
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Görsel URL</span>
                <input className="field-input" value={bannerImage} onChange={(e) => setBannerImage(e.target.value)} onBlur={(e) => { const v = e.target.value.trim(); setBannerImage(v); void put({ homeBannerImage: v }); }} placeholder="/uploads/banner.jpeg" />
              </label>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <label className="btn btn-outline btn-sm" style={{ cursor: "pointer", margin: 0 }}>
                  <Upload size={14} /> {uploadingBanner ? "Yükleniyor..." : "Fotoğraf yükle"}
                  <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadBanner(f); e.target.value = ""; }} />
                </label>
                {bannerImage ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setBannerImage(""); void put({ homeBannerImage: "" }); }}>Kaldır</button> : null}
              </div>
              <label style={{ display: "grid", gap: 6, maxWidth: 260 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Arka plan rengi</span>
                <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input type="color" value={(bannerBg || "#FFFFFF").slice(0, 7)} onChange={(e) => { setBannerBg(e.target.value); void put({ homeBannerBg: e.target.value }); }} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
                  <input className="field-input" value={bannerBg} onChange={(e) => setBannerBg(e.target.value)} onBlur={(e) => void put({ homeBannerBg: e.target.value.trim() || "#FFFFFF" })} placeholder="#FFFFFF" style={{ maxWidth: 130 }} />
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="ad-panel" style={{ marginBottom: 16 }}>
        <div className="ad-panel-head">
          <h2 className="ad-panel-title">Bölüm boyut ve aralık ayarları</h2>
          <p className="ad-note" style={{ marginTop: 4 }}>Anasayfadaki 18 kutunun ölçüleri ve kutular arası mesafe.</p>
        </div>
        <div style={{ padding: "14px 16px", display: "flex", flexWrap: "wrap", gap: 12 }}>
          {LAYOUT_FIELDS.map(([key, label, def]) => (
            <label key={key} style={{ display: "grid", gap: 6, minWidth: 140, flex: "1 1 150px" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{label}</span>
              <input className="field-input" type="number" min={0} value={layout[key] ?? def} onChange={(e) => setLayout((p) => ({ ...p, [key]: e.target.value }))} onBlur={(e) => saveLayout(key, e.target.value)} />
            </label>
          ))}
          {([
            ["brandsYedekBg", "Kutu arka plan rengi", "#000000"],
            ["brandsYedekBorderColor", "Kutu kenar rengi", "#958e71"],
          ] as [string, string, string][]).map(([key, label, def]) => (
            <label key={key} style={{ display: "grid", gap: 6, minWidth: 180, flex: "1 1 180px" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{label}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input type="color" value={(layout[key] || def).slice(0, 7)} onChange={(e) => { if (key === "brandsYedekBg") setBulkBg(e.target.value); saveLayout(key, e.target.value); }} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
                <input className="field-input" value={layout[key] ?? ""} onChange={(e) => setLayout((p) => ({ ...p, [key]: e.target.value }))} onBlur={(e) => saveLayout(key, e.target.value)} placeholder={def} style={{ maxWidth: 130 }} />
              </span>
            </label>
          ))}
        </div>
        <div className="ad-panel-head" style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center", borderTop: "1px solid #e5e7eb", marginTop: 4, paddingTop: 12 }}>
          <div>
            <h2 className="ad-panel-title">Toplu arka plan</h2>
            <p className="ad-note" style={{ margin: 0 }}>Tüm marka kutularına aynı arka planı uygular.</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(bulkBg) ? bulkBg : "#000000"} onChange={(e) => setBulkBg(e.target.value)} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
            <input className="field-input" value={bulkBg} onChange={(e) => setBulkBg(e.target.value)} style={{ width: 110 }} />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => saveLayout("brandsYedekBg", /^#[0-9a-fA-F]{6}$/.test(bulkBg) ? bulkBg : "#000000")}>18 kutuya uygula</button>
          </div>
        </div>
      </div>

      <div className="ad-panel">
        <div className="ad-panel-head">
          <h2 className="ad-panel-title">Marka kutuları (18)</h2>
          <p className="ad-note" style={{ marginTop: 4 }}>Her markanın kendi konumu, arka planı, yazı/logo rengi ve resim boyutu ayrı ayrı ayarlanır. Oklar resmi kutu içinde kaydırır, kutu yerinde kalır.</p>
        </div>
        <div style={{ display: "grid" }}>
          {boxes.map((box, idx) => {
            const isOpen = open === idx;
            const dx = Number(box.shiftX) || 0;
            const dy = Number(box.shiftY) || 0;
            const ownBg = /^#[0-9a-fA-F]{3,8}$/.test(box.bg.trim()) ? box.bg.trim() : "";
            const ownColor = /^#[0-9a-fA-F]{3,8}$/.test(box.textColor.trim()) ? box.textColor.trim() : "";
            return (
              <div key={idx} style={{ borderBottom: "1px solid #e5e7eb", padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  {(() => {
                    const t = thumbImg(box) as any;
                    const pw = t && typeof t === "object" && "previewW" in t ? t.previewW : 140;
                    const ph = t && typeof t === "object" && "previewH" in t ? t.previewH : 60;
                    const inner = t && typeof t === "object" && "inner" in t ? t.inner : t;
                    const realW = Math.min(800, Math.max(40, Number(layout.brandsYedekCardWidth) || 176));
                    const pad = Math.max(2, Math.round((Number(layout.brandsYedekPaddingY) || 10) * (pw / realW)));
                    return (
                      <div style={{ ...cardStyle, width: pw, height: ph, padding: pad, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0, background: ownBg || cardStyle.background }}>
                        {inner}
                      </div>
                    );
                  })()}
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>Marka {idx + 1}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                      {box.image ? box.image.split("/").pop() : "Logo yok"}
                      {(dx || dy || ownBg || ownColor || box.imgWidth || box.imgHeight || box.imgScale) ? ` · konum ${dx},${dy}${ownBg ? " · zemin " + ownBg : ""}${ownColor ? " · yazı " + ownColor : ""}` : ""}
                    </div>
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
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px dashed #e5e7eb", display: "grid", gap: 12 }}>
                    <label style={{ display: "grid", gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Logo URL</span>
                      <input className="field-input" value={box.image} placeholder="/uploads/logo.webp" onChange={(e) => updateBox(idx, { image: e.target.value }, false)} onBlur={(e) => updateBox(idx, { image: e.target.value.trim() })} />
                    </label>

                    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                      <div>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>Bu markanın konumu (yukarı / aşağı / sağa / sola)</span>
                        <div style={{ display: "grid", gridTemplateColumns: "36px 36px 36px", gridTemplateRows: "36px 36px 36px", gap: 4 }}>
                          <span />
                          <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Yukarı" onClick={() => updateBox(idx, { shiftY: String(dy - 4) })}>↑</button>
                          <span />
                          <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Sola" onClick={() => updateBox(idx, { shiftX: String(dx - 4) })}>←</button>
                          <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Ortala" onClick={() => updateBox(idx, { shiftX: "0", shiftY: "0" })}>•</button>
                          <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Sağa" onClick={() => updateBox(idx, { shiftX: String(dx + 4) })}>→</button>
                          <span />
                          <button type="button" className="btn btn-outline btn-sm" style={{ padding: 0 }} title="Aşağı" onClick={() => updateBox(idx, { shiftY: String(dy + 4) })}>↓</button>
                          <span />
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
                        <label style={{ display: "grid", gap: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Yatay kaydırma (px)</span>
                          <input className="field-input" type="number" value={box.shiftX} placeholder="0" onChange={(e) => updateBox(idx, { shiftX: e.target.value }, false)} onBlur={(e) => updateBox(idx, { shiftX: e.target.value })} style={{ width: 100 }} />
                        </label>
                        <label style={{ display: "grid", gap: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Dikey kaydırma (px)</span>
                          <input className="field-input" type="number" value={box.shiftY} placeholder="0" onChange={(e) => updateBox(idx, { shiftY: e.target.value }, false)} onBlur={(e) => updateBox(idx, { shiftY: e.target.value })} style={{ width: 100 }} />
                        </label>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateBox(idx, { shiftX: "0", shiftY: "0" })}>Konumu sıfırla</button>
                      </div>
                      <div style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Bu markanın kutu rengi</span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <input type="color" value={ownBg || (layout.brandsYedekBg || "#000000").slice(0, 7)} onChange={(e) => updateBox(idx, { bg: e.target.value })} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
                          <input className="field-input" value={box.bg} placeholder={layout.brandsYedekBg || "#000000"} onChange={(e) => updateBox(idx, { bg: e.target.value }, false)} onBlur={(e) => { let v = e.target.value.trim(); if (v && !v.startsWith("#")) v = "#" + v; if (v && !/^#[0-9a-fA-F]{6}$/.test(v)) v = ""; updateBox(idx, { bg: v }); }} style={{ width: 110 }} />
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateBox(idx, { bg: "" })}>Genel rengi kullan</button>
                        </div>
                      </div>
                      <div style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Bu markanın yazı / logo rengi</span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <input type="color" value={ownColor || "#FFFFFF"} onChange={(e) => updateBox(idx, { textColor: e.target.value })} style={{ width: 42, height: 38, padding: 2, border: "1px solid #d1d5db", borderRadius: 8, background: "#fff" }} />
                          <input className="field-input" value={box.textColor} placeholder="Varsayılan" onChange={(e) => updateBox(idx, { textColor: e.target.value }, false)} onBlur={(e) => { let v = e.target.value.trim(); if (v && !v.startsWith("#")) v = "#" + v; if (v && !/^#[0-9a-fA-F]{6}$/.test(v)) v = ""; updateBox(idx, { textColor: v }); }} style={{ width: 110 }} />
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateBox(idx, { textColor: "" })}>Rengi temizle</button>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Bu markanın resim boyutu</span>
                      <label style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, color: "#475569" }}>Genişlik (px)</span>
                        <input className="field-input" type="number" min={5} value={box.imgWidth} placeholder="Otomatik" onChange={(e) => updateBox(idx, { imgWidth: e.target.value }, false)} onBlur={(e) => updateBox(idx, { imgWidth: e.target.value })} style={{ width: 110 }} />
                      </label>
                      <label style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, color: "#475569" }}>Yükseklik (px)</span>
                        <input className="field-input" type="number" min={5} value={box.imgHeight} placeholder="Otomatik" onChange={(e) => updateBox(idx, { imgHeight: e.target.value }, false)} onBlur={(e) => updateBox(idx, { imgHeight: e.target.value })} style={{ width: 110 }} />
                      </label>
                      <label style={{ display: "grid", gap: 6 }}>
                        <span style={{ fontSize: 12, color: "#475569" }}>Büyütme / ölçek</span>
                        <input className="field-input" type="number" min={0.1} step={0.1} value={box.imgScale} placeholder="1 (sınırsız)" onChange={(e) => updateBox(idx, { imgScale: e.target.value }, false)} onBlur={(e) => updateBox(idx, { imgScale: e.target.value })} style={{ width: 110 }} />
                      </label>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateBox(idx, { imgWidth: "", imgHeight: "", imgScale: "" })}>Boyutu sıfırla</button>
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => saveBoxes(boxesRef.current)}><Save size={14} /> Kaydet</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateBox(idx, { ...emptyBox() })}>Kutuyu temizle</button>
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
