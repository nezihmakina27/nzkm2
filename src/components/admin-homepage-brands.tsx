"use client";
import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";

export function AdminHomepageBrands() {
  const [bannerImage, setBannerImage] = useState("/uploads/home-banner-gemini-ecd172.jpg");
  const [bannerBg, setBannerBg] = useState("#FFFFFF");
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const putQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/settings", { cache: "no-store" });
        const d = await r.json();
        if (d?.homeBannerImage !== undefined) setBannerImage(String(d.homeBannerImage));
        if (d?.homeBannerBg) setBannerBg(String(d.homeBannerBg));
      } catch { /* keep defaults */ }
    })();
  }, []);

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

  return (
    <div>
      <div className="ad-head">
        <div>
          <p className="eyebrow">Vitrin</p>
          <h1 className="ad-title">Markalar</h1>
          <p className="ad-lead">Anasayfa tanıtım bannerı ayarları; değişiklikler anında kaydedilir.</p>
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
    </div>
  );
}
