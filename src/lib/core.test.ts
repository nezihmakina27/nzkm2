import { afterEach, describe, expect, it, vi } from "vitest";
import { rateLimited } from "./rate-limit";
import { sniffImageExt } from "./image-sniff";
import { phoneLast10, phonesMatch } from "./phone";
import { calcDiscount } from "./order-calc";
import { isAllowedOriginHost } from "./csrf";
import { allowedCorsOrigin } from "./cors";
import { formatDate, formatPrice, orderNo, slugify, whatsappLink } from "./utils";

afterEach(() => {
  vi.useRealTimers();
});

describe("rateLimited", () => {
  it("izin verilen sayıya kadar geçirir, sonrasını bloklar", () => {
    const key = "test-limit";
    expect(rateLimited(key, 3, 60_000)).toBe(false);
    expect(rateLimited(key, 3, 60_000)).toBe(false);
    expect(rateLimited(key, 3, 60_000)).toBe(false);
    expect(rateLimited(key, 3, 60_000)).toBe(true);
  });

  it("farklı anahtarlar birbirini etkilemez", () => {
    expect(rateLimited("test-a", 1, 60_000)).toBe(false);
    expect(rateLimited("test-b", 1, 60_000)).toBe(false);
    expect(rateLimited("test-a", 1, 60_000)).toBe(true);
  });

  it("pencere dolunca sıfırlanır", () => {
    vi.useFakeTimers();
    const key = "test-window";
    expect(rateLimited(key, 1, 1000)).toBe(false);
    expect(rateLimited(key, 1, 1000)).toBe(true);
    vi.setSystemTime(Date.now() + 1001);
    expect(rateLimited(key, 1, 1000)).toBe(false);
  });
});

describe("sniffImageExt", () => {
  const buf = (...bytes: number[]) => Buffer.from(bytes);
  it("gerçek görsel başlıklarını tanır", () => {
    expect(sniffImageExt(buf(0xff, 0xd8, 0xff, 0xe0))).toBe("jpg");
    expect(sniffImageExt(buf(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe("png");
    expect(sniffImageExt(Buffer.from("GIF89a....", "ascii"))).toBe("gif");
    expect(sniffImageExt(Buffer.from("RIFFxxxxWEBP", "ascii"))).toBe("webp");
    expect(sniffImageExt(Buffer.from("BMxxxx", "ascii"))).toBe("bmp");
    const avif = Buffer.alloc(12);
    avif.write("xxxxftypavif", "ascii");
    expect(sniffImageExt(avif)).toBe("avif");
    const heic = Buffer.alloc(12);
    heic.write("xxxxftypheic", "ascii");
    expect(sniffImageExt(heic)).toBe("heic");
  });

  it("sahte görselleri reddeder", () => {
    expect(sniffImageExt(Buffer.from("<html><script>alert(1)</script>", "utf8"))).toBeNull();
    expect(sniffImageExt(Buffer.from("<svg onload=alert(1)>", "utf8"))).toBeNull();
    expect(sniffImageExt(Buffer.from("bu resim degil", "utf8"))).toBeNull();
    expect(sniffImageExt(buf(0xff))).toBeNull();
  });
});

describe("telefon eşleştirme", () => {
  it("format farklarını görmezden gelir", () => {
    expect(phoneLast10("+90 (532) 111-22-33")).toBe("5321112233");
    expect(phonesMatch("0532 111 22 33", "+905321112233")).toBe(true);
    expect(phonesMatch("5321112233", "0532 111 22 33")).toBe(true);
  });

  it("farklı numaraları reddeder", () => {
    expect(phonesMatch("0532 111 22 33", "0532 111 22 34")).toBe(false);
    expect(phonesMatch("12345", "0532 111 22 33")).toBe(false);
    expect(phonesMatch("", "")).toBe(false);
  });
});

describe("calcDiscount", () => {
  it("yüzde ve sabit indirimi hesaplar", () => {
    expect(calcDiscount(1000, { type: "percent", value: 10, minTotal: 0 })).toBe(100);
    expect(calcDiscount(1000, { type: "fixed", value: 250, minTotal: 0 })).toBe(250);
  });

  it("sınırları uygular", () => {
    expect(calcDiscount(1000, null)).toBe(0);
    expect(calcDiscount(500, { type: "percent", value: 10, minTotal: 1000 })).toBe(0);
    expect(calcDiscount(100, { type: "fixed", value: 9999, minTotal: 0 })).toBe(100);
  });
});

describe("isAllowedOriginHost (CSRF)", () => {
  it("aynı hostu geçirir, yabancıyı reddeder", () => {
    expect(isAllowedOriginHost("http://localhost:3000/sepet", ["localhost:3000"])).toBe(true);
    expect(isAllowedOriginHost("https://kotu-site.example/", ["localhost:3000"])).toBe(false);
    expect(isAllowedOriginHost("https://ornek.com/", ["localhost:3000", "ornek.com"])).toBe(true);
  });

  it("başlıksız isteği geçirir, geçersiz değeri reddeder", () => {
    expect(isAllowedOriginHost(null, ["localhost:3000"])).toBe(true);
    expect(isAllowedOriginHost("null", ["localhost:3000"])).toBe(false);
    expect(isAllowedOriginHost("bozuk-deger", ["localhost:3000"])).toBe(false);
  });
});

describe("allowedCorsOrigin (mobil uygulama)", () => {
  it("yerel ve Capacitor kökenlerini yansıtır", () => {
    expect(allowedCorsOrigin("http://localhost:5173")).toBe("http://localhost:5173");
    expect(allowedCorsOrigin("https://localhost")).toBe("https://localhost");
    expect(allowedCorsOrigin("capacitor://localhost")).toBe("capacitor://localhost");
  });

  it("bilinmeyen kökenleri ve boş değeri reddeder", () => {
    expect(allowedCorsOrigin("https://kotu-site.example")).toBeNull();
    expect(allowedCorsOrigin(null)).toBeNull();
    expect(allowedCorsOrigin("bozuk")).toBeNull();
  });

  it("ADMIN_CORS_ORIGINS listesindeki üretim kökenini geçirir", () => {
    vi.stubEnv("ADMIN_CORS_ORIGINS", "https://panel.ornek.com");
    expect(allowedCorsOrigin("https://panel.ornek.com")).toBe("https://panel.ornek.com");
    vi.unstubAllEnvs();
  });
});

describe("utils", () => {
  it("slugify Türkçe karakterleri çevirir", () => {
    expect(slugify("Silindirik Makaralı Rulman ÇĞİÖŞÜ")).toContain("silindirik-makarali-rulman");
    expect(slugify("  V Kayış B-65  ")).toBe("v-kayis-b-65");
  });

  it("orderNo biçimi doğru", () => {
    expect(orderNo()).toMatch(/^NM-\d{6}-[0-9A-Z]{5}$/);
  });

  it("whatsappLink telefon ve metni kodlar", () => {
    const link = whatsappLink("+90 532 111 22 33", "Merhaba dünya");
    expect(link.startsWith("https://wa.me/905321112233?text=")).toBe(true);
    expect(link).toContain(encodeURIComponent("Merhaba dünya"));
  });

  it("fiyat ve tarih biçimleri", () => {
    expect(formatPrice(1234.5)).toMatch(/1\.234,50/);
    expect(formatDate(new Date(2026, 11, 13))).toContain("2026");
  });
});
