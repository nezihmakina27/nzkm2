export type WaBlock = {
  key: string;
  label: string;
  desc: string;
  render: (vars: Record<string, string>) => string;
};

export type BlockState = { key: string; on: boolean };

export const WA_ORDER_BLOCKS: WaBlock[] = [
  {
    key: "header",
    label: "Başlık",
    desc: "Mağaza adıyla “YENİ SİPARİŞ” başlığı",
    render: (v) => `*YENİ SİPARİŞ* · ${v.storeName || ""}`,
  },
  {
    key: "orderNo",
    label: "Sipariş numarası",
    desc: "Sistemin ürettiği sipariş kodu",
    render: (v) => `*Sipariş No:* ${v.orderNo || ""}`,
  },
  {
    key: "date",
    label: "Tarih",
    desc: "Siparişin oluşturulma zamanı",
    render: (v) => `*Tarih:* ${v.date || ""}`,
  },
  {
    key: "customer",
    label: "Müşteri bilgileri",
    desc: "Ad soyad, telefon ve teslimat adresi",
    render: (v) => `*MÜŞTERİ BİLGİLERİ*\nAd Soyad: ${v.customer || ""}\nTelefon: ${v.phone || ""}\nAdres: ${v.address || "-"}`,
  },
  {
    key: "items",
    label: "Ürün listesi",
    desc: "Sepetteki her ürün, adet ve satır tutarı",
    render: (v) => `*SİPARİŞ DETAYI*\n${v.items || ""}`,
  },
  {
    key: "totals",
    label: "Toplam ve indirim",
    desc: "Ara toplam, indirim, kupon ve genel toplam",
    render: (v) => `Ara toplam: ${v.subtotal || ""}\nİndirim: ${v.discount || "-"}\nKupon: ${v.coupon || "-"}\n*TOPLAM: ${v.total || ""}*`,
  },
  {
    key: "note",
    label: "Sipariş notu",
    desc: "Müşterinin yazdığı not",
    render: (v) => `*Sipariş Notu:* ${v.note || "-"}`,
  },
  {
    key: "track",
    label: "Takip bağlantısı",
    desc: "Müşterinin sipariş durumunu görebileceği bağlantı",
    render: (v) => `Sipariş durumu: ${v.trackUrl || ""}`,
  },
];

export const WA_PRODUCT_BLOCKS: WaBlock[] = [
  {
    key: "greeting",
    label: "Karşılama",
    desc: "“Merhaba …” satırı",
    render: (v) => `Merhaba ${v.storeName || ""},`,
  },
  {
    key: "intro",
    label: "Konu satırı",
    desc: "Ürün hakkında bilgi isteği",
    render: () => `*Ürün hakkında bilgi almak istiyorum.*`,
  },
  {
    key: "product",
    label: "Ürün adı",
    desc: "Görüntülenen ürünün adı",
    render: (v) => `Ürün: ${v.product || ""}`,
  },
  {
    key: "sku",
    label: "Barkod / parça kodu",
    desc: "Ürünün barkod veya parça kodu",
    render: (v) => `Barkod: ${v.sku || ""}`,
  },
  {
    key: "qty",
    label: "Adet",
    desc: "Seçilen adet",
    render: (v) => `Adet: ${v.qty || ""}`,
  },
  {
    key: "footer",
    label: "Kapanış",
    desc: "“Teşekkürler.” satırı",
    render: () => `Teşekkürler.`,
  },
];

export function parseBlockState(json: string | undefined | null, blocks: WaBlock[]): BlockState[] {
  let arr: unknown = null;
  try {
    arr = JSON.parse(json || "");
  } catch {
    arr = null;
  }
  if (Array.isArray(arr)) {
    const out: BlockState[] = [];
    for (const item of arr) {
      const key = typeof item === "string" ? item : (item as BlockState)?.key;
      const on = typeof item === "string" ? true : (item as BlockState)?.on !== false;
      if (key && blocks.some((b) => b.key === key) && !out.some((o) => o.key === key)) out.push({ key, on });
    }
    for (const b of blocks) if (!out.some((o) => o.key === b.key)) out.push({ key: b.key, on: false });
    return out;
  }
  return blocks.map((b) => ({ key: b.key, on: true }));
}

export function serializeBlockState(state: BlockState[]) {
  return JSON.stringify(state);
}

export function buildMessage(state: BlockState[], blocks: WaBlock[], vars: Record<string, string>) {
  return state
    .filter((s) => s.on)
    .map((s) => blocks.find((b) => b.key === s.key))
    .filter((b): b is WaBlock => Boolean(b))
    .map((b) => b.render(vars))
    .join("\n\n");
}

export function defaultBlockState(blocks: WaBlock[]) {
  return serializeBlockState(blocks.map((b) => ({ key: b.key, on: true })));
}
