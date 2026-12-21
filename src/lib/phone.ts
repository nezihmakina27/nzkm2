const digitsOnly = (v: unknown) => String(v ?? "").replace(/\D/g, "");

/** Telefonun son 10 hanesi (ülke/alan kodu yazılsa da aynı anahtar çıkar). */
export function phoneLast10(v: unknown): string {
  const d = digitsOnly(v);
  return d.length >= 10 ? d.slice(-10) : d;
}

/** İki telefon, son 10 hane birebir aynıysa eşleşir (her ikisi de en az 10 haneli olmalı). */
export function phonesMatch(a: unknown, b: unknown): boolean {
  const da = digitsOnly(a);
  const db = digitsOnly(b);
  return da.length >= 10 && db.length >= 10 && da.slice(-10) === db.slice(-10);
}
