/** Dosya içeriğinin gerçek görsel olup olmadığını ilk baytlardan doğrular (uzantı/MIME'a güvenilmez). */
export function sniffImageExt(b: Buffer): string | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b.length >= 6 && b.toString("ascii", 0, 4) === "GIF8") return "gif";
  if (b.length >= 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b.length >= 2 && b.toString("ascii", 0, 2) === "BM") return "bmp";
  if (b.length >= 12 && b.toString("ascii", 4, 8) === "ftyp") {
    const brand = b.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return "avif";
    if (["heic", "heix", "mif1", "msf1", "heim"].includes(brand)) return "heic";
  }
  return null;
}
