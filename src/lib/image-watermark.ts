import sharp from "sharp";

function buildWatermarkSvg(width: number, height: number, text = "NEZİH MAKİNA · nezihmakina27.com"): Buffer {
  const w = Math.max(200, Math.round(width));
  const h = Math.max(200, Math.round(height));
  const fontSize = Math.max(16, Math.min(72, Math.round(Math.min(w, h) * 0.048)));
  const cornerFont = Math.max(12, Math.min(34, Math.round(Math.min(w, h) * 0.026)));
  const safeText = text.replace(/[&<>"']/g, "");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <filter id="wmShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000000" flood-opacity="0.55"/>
      </filter>
    </defs>
    <g transform="translate(${w / 2}, ${h / 2}) rotate(-26)" filter="url(#wmShadow)">
      <text x="0" y="0" text-anchor="middle" dominant-baseline="middle"
        font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${fontSize}"
        letter-spacing="2" fill="rgba(255,255,255,0.26)">${safeText}</text>
    </g>
    <g filter="url(#wmShadow)">
      <text x="${w - Math.round(cornerFont * 0.9)}" y="${h - Math.round(cornerFont * 0.85)}" text-anchor="end"
        font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${cornerFont}"
        letter-spacing="1" fill="rgba(255,255,255,0.52)">nezihmakina27.com</text>
    </g>
  </svg>`;
  return Buffer.from(svg, "utf8");
}

export async function saveWatermarkedWebp(bytes: Buffer, outPath: string, enableWatermark = true): Promise<void> {
  const base = sharp(bytes)
    .rotate()
    .resize({ width: 3840, height: 3840, fit: "inside", withoutEnlargement: true });

  if (!enableWatermark) {
    await base.webp({ quality: 95, effort: 5, smartSubsample: true }).toFile(outPath);
    return;
  }

  const { data, info } = await base.toBuffer({ resolveWithObject: true });
  const wmSvg = buildWatermarkSvg(info.width, info.height);
  await sharp(data)
    .composite([{ input: wmSvg, top: 0, left: 0 }])
    .webp({ quality: 92, effort: 5, smartSubsample: true })
    .toFile(outPath);
}
