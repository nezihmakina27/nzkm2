export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function formatPrice(value: number, locale = "tr-TR") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatProductPrice(priceTl: number, currency?: string | null, priceOriginal?: number | null, locale = "tr-TR") {
  const cur = (currency || "TL").toUpperCase();
  const original = Number(priceOriginal || 0);
  if ((cur === "USD" || cur === "EUR") && original > 0) {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: cur,
      maximumFractionDigits: 2,
    }).format(original);
  }
  return formatPrice(priceTl, locale);
}

export function formatDate(value: Date | string, locale = "tr-TR") {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(d);
}

export function slugify(input: string) {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u",
    Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u",
  };
  return input
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function orderNo() {
  const d = new Date();
  const y = d.getFullYear().toString().slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `NM-${y}${m}${day}-${rand}`;
}

export function whatsappLink(phone: string, text: string) {
  const clean = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Nezih Makina",
  phone: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "905550000000",
  phoneDisplay: "+90 555 000 00 00",
  email: "info@nezihmakina.com",
  address: "İkitelli OSB, İstanbul",
};
