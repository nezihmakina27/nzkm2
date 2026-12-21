import type { Lang } from "./i18n";

// Bilinen sanayi terimleri için sözlük çevirisi (uzundan kısaya sıralı).
// DB'deki ürün/kategori adları tek dilde girildiği için bilinen terimler çevrilir, kalan özgün adlar aynen kalır.
const TERMS: { tr: string; en: string; ar: string; pt: string }[] = [
  { tr: "Silindirik Makaralı Rulman", en: "Cylindrical Roller Bearing", ar: "محمل أسطواني", pt: "Rolamento Cilíndrico de Rolos" },
  { tr: "Konik Makaralı Rulman", en: "Tapered Roller Bearing", ar: "محمل مدبب الأسطوانات", pt: "Rolamento Cónico de Rolos" },
  { tr: "Sabitleme Yataklı Rulman", en: "Pillow Block Bearing", ar: "محمل يثبت بقاعدة", pt: "Chumaceira com Rolamento" },
  { tr: "Endüktif Yaklaşım Sensörü", en: "Inductive Proximity Sensor", ar: "حساس تقارب حثي", pt: "Sensor de Proximidade Indutivo" },
  { tr: "Poliüretan Kaplin Lastiği", en: "Polyurethane Coupling Element", ar: "عنصر وصلة بولي يوريثين مرن", pt: "Elemento Elástico de Poliuretano para Acoplamento" },
  { tr: "Yağlayıcı Sprey", en: "Lubricant Spray", ar: "بخاخ تزييت", pt: "Spray Lubrificante" },
  { tr: "Kayış ve Aktarma", en: "Belts & Transmission", ar: "أحزمة ونقل حركة", pt: "Correias e Transmissão" },
  { tr: "Hidrolik Parçalar", en: "Hydraulic Parts", ar: "قطع هيدروليكية", pt: "Peças Hidráulicas" },
  { tr: "Elektrik ve Sensör", en: "Electrical & Sensors", ar: "كهرباء وحساسات", pt: "Elétrica e Sensores" },
  { tr: "Çok Amaçlı", en: "Multi-Purpose", ar: "متعدد الاستخدامات", pt: "Multiuso" },
  { tr: "Rulmanlar", en: "Bearings", ar: "محامل", pt: "Rolamentos" },
  { tr: "Yağlayıcılar", en: "Lubricants", ar: "مواد تزييت", pt: "Lubrificantes" },
  { tr: "Rulman", en: "Bearing", ar: "محمل", pt: "Rolamento" },
  { tr: "Kayış", en: "Belt", ar: "حزام", pt: "Correia" },
  { tr: "KAYIŞ", en: "BELT", ar: "حزام", pt: "CORREIA" },
  { tr: "Çark", en: "Gear", ar: "ترس", pt: "Engrenagem" },
  { tr: "çark", en: "gear", ar: "ترس", pt: "engrenagem" },
];

export function localizeProductText(text: string | null | undefined, lang: Lang): string {
  const out = String(text || "");
  if (!out || lang === "tr") return out;
  let result = out;
  for (const term of TERMS) {
    result = result.split(term.tr).join(term[lang]);
  }
  return result;
}
