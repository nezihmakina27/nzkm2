import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function BrandsPreviewPage() {
  const settings = await getSettings();
  let workBrandList: any[] = [];
  try {
    const v = JSON.parse((settings as any).workBrands || "null");
    workBrandList = Array.isArray(v) ? v : [];
  } catch {
    workBrandList = [];
  }

  return (
    <main style={{ margin: 0, padding: 16, background: "#f6f8fb", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div className="brand-logo-grid" id="brand-logo-grid">
          {workBrandList.map((b: any, i: number) => {
            const bg = String(b?.bg || "").trim() || "#FFFFFF";
            const extraScale: Record<number, number> = { 0: 1.55, 1: 1.35, 4: 1.35 };
            const defaultShift: Record<number, { x: number; y: number }> = { 7: { x: 0, y: -4 } };
            const s = extraScale[i] ?? 1;
            const shiftX = b?.imgShiftX !== "" && b?.imgShiftX !== undefined ? (parseInt(String(b.imgShiftX), 10) || 0) : (defaultShift[i]?.x ?? 0);
            const shiftY = b?.imgShiftY !== "" && b?.imgShiftY !== undefined ? (parseInt(String(b.imgShiftY), 10) || 0) : (defaultShift[i]?.y ?? 0);
            const customW = b?.imgWidth ? (parseInt(String(b.imgWidth), 10) || undefined) : undefined;
            const customH = b?.imgHeight ? (parseInt(String(b.imgHeight), 10) || undefined) : undefined;
            const customScale = b?.imgScale ? (parseFloat(String(b.imgScale)) || undefined) : undefined;
            const imgColor = String((b as any).imgColor || "").trim();
            const hasCustomSize = !!(customW || customH);
            const finalScale = (customScale ?? (1.18 * s));
            const transforms = [
              (shiftX !== 0 || shiftY !== 0) ? `translate(${shiftX}px, ${shiftY}px)` : "",
              finalScale !== 1 ? `scale(${finalScale})` : "",
            ].filter(Boolean).join(" ");
            const common: any = {
              width: customW ?? (hasCustomSize ? "auto" : "100%"),
              height: customH ?? (hasCustomSize ? "auto" : "100%"),
              maxWidth: hasCustomSize ? "none" : "100%",
              maxHeight: hasCustomSize ? "none" : "100%",
              transform: transforms || undefined,
            };
            return (
              <div key={i} className="brand-logo-card" style={{ background: bg }}>
                {b?.image ? (
                  imgColor ? (
                    <div aria-label={b.name || "Marka"} role="img" className="brand-logo-card__img" style={{ ...common, backgroundColor: imgColor, WebkitMaskImage: `url(${b.image})`, WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center", WebkitMaskSize: "contain", maskImage: `url(${b.image})`, maskRepeat: "no-repeat", maskPosition: "center", maskSize: "contain" } as any} />
                  ) : (
                    <img
                      src={b.image}
                      alt={b.name || "Marka"}
                      className="brand-logo-card__img"
                      style={{ ...common, objectFit: "contain", objectPosition: "center" }}
                      loading="lazy"
                    />
                  )
                ) : null}
              </div>
            );
          })}
        </div>
        <style>{`
          .brand-logo-grid{display:flex;flex-wrap:wrap;gap:14px;margin-top:0;align-items:stretch}
          .brand-logo-card{width:176px;height:76px;border:1px solid #D7DFE8;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:10px 14px;box-shadow:0 1px 2px rgba(15,23,42,0.04)}
          .brand-logo-card__img{display:block;width:100%;height:100%;object-fit:contain;object-position:center;transform:scale(1.18);transform-origin:center}
          @media (max-width: 700px){.brand-logo-grid{gap:10px}.brand-logo-card{width:calc(50% - 5px);height:72px;padding:10px 12px}}
        `}</style>
      </div>
    </main>
  );
}
