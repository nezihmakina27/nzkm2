# HANDOFF - Nezih Makina (yeni oturumda devam)

Proje: `C:\Users\EFE YA\Desktop\makinaci` · Makina parçaları satış sitesi + yönetim paneli.

## Çalıştırma

```powershell
cd "C:\Users\EFE YA\Desktop\makinaci"
npm run build
npm run start -- --port 3002
```

- Site: http://localhost:3002
- Panel: http://localhost:3002/admin/giris
- Giriş: `admin@nezihmakina.com` / `nezih2026` (`.env` içinde değiştirilebilir)

## Teknoloji

Next.js 14 (App Router, `output: "standalone"`) · TypeScript · Tailwind + inline CSS · Prisma + SQLite (`prisma/dev.db`) · bcrypt + jose (httpOnly cookie oturum) · sharp (görsel işleme) · lucide-react ikonları.

## Mevcut durum (tamamlananlar)

- Vitrin: ana sayfa, ürünler (arama/filtre), ürün detayı (galeri, çoklu görsel, yorum + soru-cevap), sepet (kupon, WhatsApp sipariş), favoriler, sipariş takibi (`/siparis-takip`), destek (`/destek`).
- Panel: dashboard, siparişler (modal detay, durum butonları, termin, fiş yazdırma, TRY/USD/EUR), ürünler (çoklu görsel yükleme, etiket tasarımcısı, filtre, toplu işlem), kategoriler (üst/alt, ikon seçici, sıralama), markalar (iletişim bilgileri, detay görünüm), kuponlar, indirimler, reklamlar, müşteriler/CRM (kişiye özel & toplu PDF, toplu WhatsApp mesajı), yorumlar & sorular, destek talepleri, gelir/gider, ayarlar.
- Ayarlar: mağaza/fatura bilgileri, WhatsApp mesaj şablonu (blok bazlı: aç/kapat/sırala/önizleme), stok/fiyat/yorum gösterim anahtarları. **Arayüz bölümü**: 8 tema (Klasik Kağıt, Gece, Orman, Taş, Kum, Brütal, Editoryal, Yumuşak - her biri yapısal olarak farklı: köşe/gölge/çerçeve/tipografi), hazır arayüz şablonları, zemin/kart/yazı/vurgu/buton renkleri, buton stili (dolu/çerçeveli/yumuşak/keskin), köşe yuvarlaklığı, başlık+gövde fontu, düzenlenebilir vitrin metinleri ve sayfa bazlı tema/buton şablonları. Tüm seçimler tek tıkla (autoSave) kaydedilir ve vitrine anında uygulanır.
- Görseller: orijinal dosya `public/uploads/originals` altında tam çözünürlükte korunur; web kopyası 3840px'e kadar %95 kalitede üretilir. `/uploads/[...path]` route'u dosyaları dinamik servis eder.
- Güvenlik: admin şifresi bcrypt, oturum httpOnly cookie, admin API'leri `requireAdmin()` ile korunur, yükleme sadece admin.
- EXE: `C:\Users\EFE YA\Desktop\NezihMakina.exe` (7z SFX, gömülü Node). Uygulama güncellenince yeniden paketlenmeli. Paketleme: `.next/standalone` + `.next/static` + `public` + `node.exe` + `start.bat` + `seed/app.db`, 7-Zip SFX ile.

## Arayüz özelleştirme sistemi (tamamlandı)

Ayarlar → Arayüz bölümünden yönetilir. Yeni ayar anahtarları (`src/lib/settings.ts`):

- `uiColors` (JSON): `bg`, `surface`, `ink`, `accent`, `button` renk geçersiz kılmaları. Boş = temadan.
- `uiHeadingFont` / `fontFamily`: başlık ve gövde fontu ayrı (`src/lib/theme.ts` → `FONTS`).
- `uiButtonStyle`: `solid | outline | soft | sharp`.
- `uiRadius`: `sharp | soft | round | pill` (tema köşesini ezer).
- `uiTexts` (JSON): ana başlık, açıklama, buton etiketleri, ürünler başlığı/açıklaması (`UI_TEXT_FIELDS`).
- `pageTheme` (JSON): sayfa → tema adı (ana sayfa, ürünler, detay, sepet, takip, destek, favoriler).
- `pageButtonStyle` (JSON): sayfa → buton stili.

Akış: `src/lib/theme.ts` → `storeVars()` / `buildThemeCss()` her sayfa için tema çözer; `StoreTheme page="..."` sunucu sayfalarında, `SiteHeader` istemci sayfalarında (`pageFromPath`) uygular. Tema tanımları `THEMES` içinde renk + şekil token'ları (`--radius*`, `--card-shadow`, `--border-w`, `--heading-*`) ve tema seçilince uygulanan `defaults` içerir. `UI_PRESETS` hazır arayüz şablonlarıdır.

## Kurallar (kritik)

- Her değişiklikten sonra `npm run build` çalıştır; build geçmeden "bitti" deme.
- Sunucu 3002'de çalışıyorsa build öncesi durdur: `Get-NetTCPConnection -LocalPort 3002` ile PID bul, `Stop-Process -Id <pid> -Force`.
- Uydurma metrik, fiyat, yorum, logo yok. Lorem ipsum yok. Çalışmayan buton/ölü link yok.
- Token dışı literal renk/font ekleme; mevcut değişkenleri kullan.
- `transition: all` yasak; yalnız `transform`/`opacity` animasyonu.
- Türkçe içerik kullanıcıya Türkçe cevap.

## Bilinen notlar

- `next start` standalone çıktısıyla uyarı verir ama çalışır. Hata verirse `npm run dev -- --port 3002` ile önizleme yapın.
- Windows'ta Prisma generate, çalışan sunucu varken EPERM verir; önce sunucuyu durdur.
- Yükleme sınırı 50MB; çok büyük görsellerde sharp 3840px'e küçültür, orijinal her zaman korunur.
- Ortak Cloudflare önizleme linki (geçici, hesapsız tünel):
  `& "$env:TEMP\opencode\cloudflared.exe" tunnel --url http://localhost:3002 --no-autoupdate`
- Vitrin dosyalarında (page.tsx, sepet, favoriler, product-card, product-gallery, site-footer) UTF-8 çift kodlama düzeltildi; Türkçe metinler bozuk görünüyorsa dosya kodlamasını kontrol edin.
