"use client";

import { useMemo, useState } from "react";
import { BADGE_PRESETS, BADGE_ICONS, makeBadge, parseBadges, type ProductBadge, type BadgeShape, type BadgePosition, type BadgeAnim } from "@/lib/badges";
import { ProductBadgeOverlay } from "@/components/product-badge-overlay";
import { Plus, Trash2, Download, Eye, EyeOff, Copy } from "lucide-react";

const SHAPES: { key: BadgeShape; label: string }[] = [
  { key: "pill", label: "Oval" }, { key: "ribbon", label: "Kurdele" }, { key: "tag", label: "Etiket" }, { key: "burst", label: "Patlama" }, { key: "circle", label: "Daire" },
];
const POS: { key: BadgePosition; label: string }[] = [
  { key: "top-left", label: "Sol üst" }, { key: "top-right", label: "Sağ üst" }, { key: "bottom-left", label: "Sol alt" }, { key: "bottom-right", label: "Sağ alt" },
];
const ANIMS: { key: BadgeAnim; label: string }[] = [
  { key: "none", label: "Yok" }, { key: "pulse", label: "Nabız" }, { key: "float", label: "Yüzme" }, { key: "shine", label: "Parıltı" },
];

function downloadSvg(b: ProductBadge) {
  const text = b.text.toUpperCase();
  const w = Math.max(120, Math.min(260, 60 + text.length * 8));
  const h = 44;
  const icon = ({fire:"🔥",trophy:"🏆",star:"⭐",new:"🆕",bolt:"💥",percent:"%",crown:"👑",box:"📦",rocket:"🚀",diamond:"💎",heart:"❤",check:"✓"} as Record<string, string>)[b.icon] || "★";
  const inner = b.shape === "circle"
    ? `<circle cx="50" cy="50" r="46" fill="${b.bg}"/><circle cx="50" cy="50" r="39" fill="none" stroke="${b.color}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 3"/><text x="50" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="${b.color}">${icon}</text><text x="50" y="62" text-anchor="middle" font-size="8" font-weight="800" fill="${b.color}" letter-spacing="0.5">${text}</text>`
    : b.shape === "burst"
    ? (()=>{ const pts=[]; for(let i=0;i<24;i++){const a=(Math.PI*2*i)/24; const rad=i%2===0?44:37; pts.push(`${50+Math.cos(a)*rad},${50+Math.sin(a)*rad}`);} return `<polygon points="${pts.join(' ')}" fill="${b.bg}"/><text x="50" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="${b.color}">${icon}</text><text x="50" y="62" text-anchor="middle" font-size="8" font-weight="800" fill="${b.color}">${text.slice(0,12)}</text>`; })()
    : b.shape === "ribbon"
    ? `<path d="M0 0 H${w} V34 L${w-12} 28 L0 28 Z" fill="${b.bg}"/><text x="12" y="18" font-size="11" font-weight="800" fill="${b.color}" letter-spacing="0.6">${icon} ${text}</text>`
    : b.shape === "tag"
    ? `<path d="M0 4 H${w-14} L${w} 22 L${w-14} 40 H0 Z" fill="${b.bg}"/><circle cx="${w-16}" cy="22" r="2.5" fill="${b.color}" fill-opacity="0.7"/><text x="10" y="26" font-size="11" font-weight="800" fill="${b.color}">${icon} ${text}</text>`
    : `<rect x="0" y="0" rx="22" ry="22" width="${w}" height="${h}" fill="${b.bg}"/><text x="${w/2}" y="27" text-anchor="middle" font-size="11" font-weight="800" fill="${b.color}" letter-spacing="0.4">${icon} ${text}</text>`;
  const box = (b.shape === "circle" || b.shape === "burst") ? '0 0 100 100' : `0 0 ${w} ${b.shape==='tag'?44:h}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${(b.shape==='circle'||b.shape==='burst')?100:w}" height="${(b.shape==='circle'||b.shape==='burst')?100:(b.shape==='tag'?44:h)}">${inner}</svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `rozet-${b.preset || "ozel"}.svg`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function AdminBadgePicker({ value, onChange, previewImage }: { value: string; onChange: (json: string) => void; previewImage?: string | null }) {
  const badges = useMemo(() => parseBadges(value), [value]);
  const [sel, setSel] = useState(0);
  const current = badges[sel];

  const commit = (next: ProductBadge[]) => onChange(JSON.stringify(next));

  const addPreset = (key: string) => {
    const b = makeBadge(key);
    const next = [...badges, b];
    commit(next);
    setSel(next.length - 1);
  };

  const addCustom = () => {
    const b = makeBadge("flash");
    b.preset = "custom";
    b.text = "ÖZEL ROZET";
    b.bg = "#111827";
    b.color = "#FFFFFF";
    b.icon = "star";
    b.anim = "none";
    const next = [...badges, b];
    commit(next);
    setSel(next.length - 1);
  };

  const update = (patch: Partial<ProductBadge>) => {
    if (!current) return;
    const next = badges.map((b, i) => (i === sel ? { ...b, ...patch } : b));
    commit(next);
  };

  const remove = (i: number) => {
    const next = badges.filter((_, idx) => idx !== i);
    commit(next);
    setSel(Math.max(0, Math.min(sel, next.length - 1)));
  };

  const duplicate = (i: number) => {
    const src = badges[i];
    if (!src) return;
    const copy = { ...src, id: "b_" + Math.random().toString(36).slice(2, 10) };
    const next = [...badges.slice(0, i + 1), copy, ...badges.slice(i + 1)];
    commit(next);
    setSel(i + 1);
  };

  return (
    <div className="abp">
      <div className="abp-head">
        <div>
          <p className="abp-title">Ürün Rozetleri</p>
          <p className="abp-desc">Hazır rozet ekle veya kendi rozetini tasarla. Rozetler ürün fotoğrafının üzerinde görünür.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={addCustom}><Plus size={14} /> Özel rozet</button>
      </div>

      <div className="abp-presets">
        {BADGE_PRESETS.map((p) => (
          <button key={p.preset} type="button" className="abp-preset" onClick={() => addPreset(p.preset)} title={p.label}>
            <span className="abp-preset-dot" style={{ background: p.bg, color: p.color }}>{({fire:"🔥",trophy:"🏆",star:"⭐",new:"🆕",bolt:"💥",percent:"%",crown:"👑",box:"📦",rocket:"🚀",diamond:"💎"} as any)[p.icon] || "★"}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <div className="abp-body">
        <div className="abp-preview">
          <div className="abp-preview-box">
            {previewImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewImage} alt="Önizleme" className="abp-preview-img" />
            ) : (
              <div className="abp-preview-empty">Ürün görseli seçilince önizleme burada görünür</div>
            )}
            <ProductBadgeOverlay badges={badges} />
          </div>
          <p className="abp-preview-note">Önizleme (liste/detay sayfasında aynı rozetler görünür)</p>
        </div>

        <div className="abp-editor">
          <div className="abp-list">
            {badges.map((b, i) => (
              <button key={b.id} type="button" className={`abp-list-item ${i===sel?"active":""}`} onClick={() => setSel(i)}>
                <span className="abp-list-dot" style={{ background: b.bg }} />
                <span className="abp-list-name">{b.text}</span>
                <span className={`abp-list-state ${b.enabled?"on":"off"}`}>{b.enabled ? "Açık" : "Kapalı"}</span>
              </button>
            ))}
            {badges.length === 0 && <p className="abp-empty">Henüz rozet yok. Yukarıdan hazır rozet seç veya özel rozet oluştur.</p>}
          </div>

          {current && (
            <div className="abp-form">
              <div className="abp-form-head">
                <p className="abp-form-title">Rozet ayarları</p>
                <div className="abp-form-actions">
                  <button type="button" className="icon-btn" title={current.enabled ? "Kapat" : "Aç"} onClick={() => update({ enabled: !current.enabled })}>{current.enabled ? <Eye size={15} /> : <EyeOff size={15} />}</button>
                  <button type="button" className="icon-btn" title="Kopyala" onClick={() => duplicate(sel)}><Copy size={15} /></button>
                  <button type="button" className="icon-btn" title="SVG indir" onClick={() => downloadSvg(current)}><Download size={15} /></button>
                  <button type="button" className="icon-btn danger" title="Sil" onClick={() => remove(sel)}><Trash2 size={15} /></button>
                </div>
              </div>

              <div className="abp-grid">
                <div className="field"><label className="field-label">Yazı</label><input className="field-input" value={current.text} onChange={(e) => update({ text: e.target.value })} maxLength={40} /></div>
                <div className="field"><label className="field-label">İkon</label>
                  <select className="field-select" value={current.icon} onChange={(e) => update({ icon: e.target.value })}>
                    {BADGE_ICONS.map((ic) => <option key={ic.key} value={ic.key}>{ic.label} {ic.key}</option>)}
                  </select>
                </div>
                <div className="field"><label className="field-label">Arka plan rengi</label><div className="abp-color"><input type="color" value={current.bg} onChange={(e)=>update({bg:e.target.value})} /><input className="field-input" value={current.bg} onChange={(e)=>update({bg:e.target.value})} /></div></div>
                <div className="field"><label className="field-label">Yazı rengi</label><div className="abp-color"><input type="color" value={current.color} onChange={(e)=>update({color:e.target.value})} /><input className="field-input" value={current.color} onChange={(e)=>update({color:e.target.value})} /></div></div>
                <div className="field"><label className="field-label">Şekil</label>
                  <select className="field-select" value={current.shape} onChange={(e) => update({ shape: e.target.value as BadgeShape })}>
                    {SHAPES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
                <div className="field"><label className="field-label">Konum</label>
                  <select className="field-select" value={current.position} onChange={(e) => update({ position: e.target.value as BadgePosition })}>
                    {POS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
                <div className="field"><label className="field-label">Boyut ({current.size.toFixed(2)}x)</label>
                  <input type="range" min="0.7" max="1.6" step="0.05" value={current.size} onChange={(e)=>update({size: Number(e.target.value)})} />
                </div>
                <div className="field"><label className="field-label">Animasyon</label>
                  <select className="field-select" value={current.anim} onChange={(e) => update({ anim: e.target.value as BadgeAnim })}>
                    {ANIMS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .abp { border: 1px solid var(--line); border-radius: 14px; background: #FCFCFA; padding: 18px; margin-top: 8px; }
        .abp-head { display:flex; justify-content:space-between; gap:16px; align-items:flex-start; margin-bottom:14px; flex-wrap:wrap; }
        .abp-title { margin:0; font-size:16px; font-weight:700; color:var(--ink); }
        .abp-desc { margin:4px 0 0; font-size:13px; color:var(--ink-3); line-height:1.6; }
        .abp-presets { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
        .abp-preset { display:inline-flex; align-items:center; gap:8px; padding:8px 10px; border:1px solid var(--line); border-radius:999px; background:#fff; font-size:12px; color:var(--ink-2); cursor:pointer; }
        .abp-preset:hover { border-color:var(--line-strong); color:var(--ink); }
        .abp-preset-dot { width:22px; height:22px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; font-size:11px; flex-shrink:0; }
        .abp-body { display:grid; grid-template-columns: 280px minmax(0,1fr); gap:18px; align-items:start; }
        .abp-preview-box { position:relative; aspect-ratio: 4/3.6; background:linear-gradient(180deg,#F4F3EF,#ECEAE5); border:1px solid var(--line); border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center; }
        .abp-preview-img { width:100%; height:100%; object-fit:contain; padding:14px; }
        .abp-preview-empty { padding:24px; text-align:center; font-size:13px; color:var(--ink-3); line-height:1.6; }
        .abp-preview-note { margin:8px 0 0; font-size:12px; color:var(--ink-3); }
        .abp-list { display:flex; flex-direction:column; gap:8px; margin-bottom:14px; }
        .abp-list-item { display:flex; align-items:center; gap:10px; padding:10px 12px; border:1px solid var(--line); border-radius:10px; background:#fff; cursor:pointer; text-align:left; }
        .abp-list-item.active { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-pale); }
        .abp-list-dot { width:10px; height:10px; border-radius:999px; flex-shrink:0; }
        .abp-list-name { font-size:13px; font-weight:600; color:var(--ink); flex:1; min-width:0; }
        .abp-list-state { font-size:11px; color:var(--ink-3); }
        .abp-list-state.on { color:#1E5B47; }
        .abp-empty { margin:0; padding:14px; font-size:13px; color:var(--ink-3); border:1px dashed var(--line-strong); border-radius:10px; background:#fff; }
        .abp-form { border:1px solid var(--line); border-radius:12px; background:#fff; padding:14px; }
        .abp-form-head { display:flex; justify-content:space-between; gap:12px; align-items:center; margin-bottom:12px; }
        .abp-form-title { margin:0; font-size:14px; font-weight:700; color:var(--ink); }
        .abp-form-actions { display:flex; gap:4px; }
        .abp-grid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 14px; }
        .abp-color { display:flex; gap:8px; align-items:center; }
        .abp-color input[type="color"] { width:42px; height:42px; padding:0; border:1px solid var(--line); border-radius:8px; background:#fff; flex-shrink:0; }
        .icon-btn { width:32px; height:32px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; color:var(--ink-2); border:none; background:transparent; cursor:pointer; }
        .icon-btn:hover { background:rgba(24,25,24,.05); color:var(--ink); }
        .icon-btn.danger:hover { color:var(--danger); background:var(--danger-pale); }
        @media (max-width: 980px) { .abp-body { grid-template-columns: 1fr; } }
        @media (max-width: 700px) { .abp-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
