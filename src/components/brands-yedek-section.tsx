import { DEFAULT_BRANDS_YEDEK_IMAGES } from "@/lib/theme";

type SettingsMap = Record<string, string>;
type BrandBox = {
  image: string;
  bg?: string;
  textColor?: string;
  shiftX?: string;
  shiftY?: string;
  imgWidth?: string;
  imgHeight?: string;
  imgScale?: string;
};

function px(value: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function color(value: string | undefined, fallback: string): string {
  const v = String(value ?? "").trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : fallback;
}

function parseBoxes(raw: string | undefined): BrandBox[] {
  const fallback: BrandBox[] = DEFAULT_BRANDS_YEDEK_IMAGES.map((image) => ({ image }));
  try {
    const parsed = JSON.parse(raw || "null");
    if (!Array.isArray(parsed)) return fallback;
    const list = parsed.slice(0, 18).map((x: any) => {
      if (typeof x === "string") return { image: x };
      return {
        image: String(x?.image || ""),
        bg: String(x?.bg || ""),
        textColor: String(x?.textColor || ""),
        shiftX: String(x?.shiftX ?? ""),
        shiftY: String(x?.shiftY ?? ""),
        imgWidth: String(x?.imgWidth ?? ""),
        imgHeight: String(x?.imgHeight ?? ""),
        imgScale: String(x?.imgScale ?? ""),
      };
    });
    return list.length ? list : fallback;
  } catch { return fallback; }
}

// "Çalıştığımız markalar" bölümü: admin > Markalar sayfasından tüm genel ve kutu kutu özellikler yönetilir.
export function BrandsYedekSection({ settings }: { settings?: SettingsMap }) {
  const s = settings || {};
  const boxes = parseBoxes(s.brandsYedekImages);

  const vars = {
    "--by-w": `${px(s.brandsYedekCardWidth, 176, 40, 800)}px`,
    "--by-h": `${px(s.brandsYedekCardHeight, 76, 30, 500)}px`,
    "--by-gap": `${px(s.brandsYedekGap, 14, 0, 200)}px`,
    "--by-py": `${px(s.brandsYedekPaddingY, 10, 0, 150)}px`,
    "--by-px": `${px(s.brandsYedekPaddingX, 14, 0, 200)}px`,
    "--by-bg": color(s.brandsYedekBg, "#000000"),
    "--by-border": color(s.brandsYedekBorderColor, "#958e71"),
    "--by-radius": `${px(s.brandsYedekRadius, 12, 0, 150)}px`,
    "--by-sec-pad": `${px(s.brandsYedekSectionPadding, 44, 0, 400)}px`,
  } as React.CSSProperties;

  return (
    <section className="section sponsor-section brands-section" aria-label="Markalarımız" style={vars}>
      <div className="container">
        <div className="section-head sponsor-head brands-head" style={{ textAlign: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%' }}>
            <h2 className="section-title section-title-lg brands-title-centered" style={{ textAlign: 'center', width: '100%', whiteSpace: 'nowrap' }}>Çalıştığımız markalar</h2>
          </div>
        </div>
        <div className="brand-logo-grid" id="brand-logo-grid">
          {boxes.map((box, i) => {
            const dx = px(box.shiftX, 0, -300, 300);
            const dy = px(box.shiftY, 0, -300, 300);
            const ownBg = color(box.bg, "");
            const tint = color(box.textColor, "");
            const customW = box.imgWidth ? px(box.imgWidth, 0, 5, 1000) : 0;
            const customH = box.imgHeight ? px(box.imgHeight, 0, 5, 600) : 0;
            const scale = px(box.imgScale, 1, 0.1, 50);
            const cardStyle: React.CSSProperties = {
              ...(ownBg ? { background: ownBg } : {}),
              ...(tint ? { color: tint } : {}),
            };
            // Konum ve ölçek resme uygulanır; kutu yerinde kalır, resim kutu içinde kayar.
            const transforms = [
              ...(dx || dy ? [`translate(${dx}px, ${dy}px)`] : []),
              ...(scale !== 1 ? [`scale(${scale})`] : []),
            ];
            const imgStyle: React.CSSProperties = {
              width: customW ? `${customW}px` : "100%",
              height: customH ? `${customH}px` : "100%",
              maxWidth: customW ? "none" : "100%",
              maxHeight: customH ? "none" : "100%",
              ...(transforms.length ? { transform: transforms.join(" ") } : {}),
            };
            const src = box.image ? encodeURI(box.image) : "";
            return (
              <div key={i} className="brand-logo-card" style={cardStyle}>
                {src ? (
                  tint ? (
                    <div
                      aria-label="Marka"
                      role="img"
                      className="brand-logo-card__img"
                      style={{
                        ...imgStyle,
                        backgroundColor: tint,
                        WebkitMaskImage: `url("${src}")`,
                        WebkitMaskRepeat: "no-repeat",
                        WebkitMaskPosition: "center",
                        WebkitMaskSize: "contain",
                        maskImage: `url("${src}")`,
                        maskRepeat: "no-repeat",
                        maskPosition: "center",
                        maskSize: "contain",
                      } as React.CSSProperties}
                    />
                  ) : (
                    <img src={src} alt="Marka" className="brand-logo-card__img" style={imgStyle} loading="lazy" />
                  )
                ) : null}
              </div>
            );
          })}
        </div>
        <style>{`
          .brands-section{padding:var(--by-sec-pad) 0;}
          .brand-logo-grid{display:flex;flex-wrap:wrap;gap:var(--by-gap);margin-top:20px;align-items:stretch;justify-content:center}
          .brands-title-centered{padding-left:0;}
          @media (min-width: 1100px){.brands-title-centered{padding-left:30%;}}
          .brand-logo-card{width:var(--by-w);height:var(--by-h);border:1.5px solid var(--by-border);border-radius:var(--by-radius);display:flex;align-items:center;justify-content:center;overflow:hidden;padding:var(--by-py) var(--by-px);background:var(--by-bg);box-shadow:0 1px 2px rgba(15,23,42,0.04)}
          .brand-logo-card__img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
          @media (max-width: 700px){.brand-logo-grid{gap:calc(var(--by-gap) * 0.7);justify-content:center}.brand-logo-card{width:calc(50% - var(--by-gap) * 0.35);height:var(--by-h);padding:var(--by-py) var(--by-px)}.brands-title-centered{padding-left:0 !important;white-space:normal !important;}}
        `}</style>
      </div>
    </section>
  );
}
