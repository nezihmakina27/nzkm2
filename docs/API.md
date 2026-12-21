# NEZİH MAKİNA - API Envanteri

Kaynak: `src/app/api/**/route.ts` (35 dosya), `prisma/schema.prisma`, `src/lib/{auth,cors,csrf}.ts`, `src/proxy.ts`.
Tüm yollar `src/app/api` altına göredir; tam yol örneği: `/api/products`.

## Genel bilgiler

- **Stack**: Next.js 16 (App Router), Prisma 5 + SQLite, JWT (jose) + bcryptjs.
- **Kimlik doğrulama**: `nm_admin` adlı **httpOnly çerez** içinde HS256 JWT, 7 gün ömür, `SameSite=Lax`.
  - `src/lib/auth.ts`: `createSession`, `getSession`, `requireAdmin` (tokenVersion kontrolü ile oturum iptali).
  - **Rol sistemi YOK**: tek `Admin` modeli; tüm yöneticiler aynı yetkide.
- **CSRF**: `src/proxy.ts` (matcher `/api/:path*`) mutasyon isteklerinde Origin (yoksa Referer) başlığını kendi host'u ile karşılaştırır; başlık yoksa geçer ("null" reddedilir).
- **CORS**: izinli kökenler = herhangi portta `localhost`, `127.0.0.1`, `capacitor` + `ADMIN_CORS_ORIGINS` (virgülle ayrık).
- **Server action**: repoda YOK (grep: "use server" 0 sonuç).
- **Hata biçimi**: `{ "error": "mesaj" }`; yetki hatası genelde `401`, doğrulama `400`, bulunamadı `404`, hız limiti `429`.

## Ortam değişkenleri (.env.example)

| Ad | Açıklama |
|---|---|
| `DATABASE_URL` | `file:./dev.db` (SQLite) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | İlk yönetici oluşturma (seed) |
| `AUTH_SECRET` | JWT anahtarı - üretimde en az 32 karakter ZORUNLU |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public telefon |
| `NEXT_PUBLIC_SITE_NAME` / `NEXT_PUBLIC_SITE_URL` | Public site bilgisi |
| `ADMIN_CORS_ORIGINS` | (opsiyonel) Ek CORS kökenleri, örn. mobil uygulama kökeni |

## Kimlik doğrulama

| Yol | Metod | Yetki | İstek | Yanıt | Hatalar |
|---|---|---|---|---|---|
| `/api/auth/login` | POST | herkese açık | `{ email, password }` | `{ ok: true }` + Set-Cookie | 400 eksik, 401 hatalı, 429 kilit (5 hata → 1 dk), 500 |
| `/api/auth/me` | GET | çerez | - | `{ admin: boolean }` | - |
| `/api/auth/logout` | POST | çerez | - | `{ ok: true }` | - |
| `/api/auth/revoke-sessions` | POST | admin | - | `{ ok: true }` (tokenVersion++, oturum kapanır) | 401 |

## Admin / sistem

| Yol | Metod | Yetki | İstek → Yanıt | Notlar |
|---|---|---|---|---|
| `/api/admin/counts` | GET | admin | → `{ pendingOrders, openTickets }` | ⚠️ Destek sayacı `status:"open"` arıyor; şema varsayılanı `"acik"` → sayaç hatalı olabilir (aşağıdaki güvenlik bölümü) |
| `/api/admin/orders` | GET | admin | → son 200 sipariş + `items`, `customer`, `logs` | Mobil sipariş ekranının kaynağı |
| `/api/admin/products` | GET | admin | → 500 ürün, `costPrice` dahil tam alanlar | Mobil ürün listesi |
| `/api/admin/disk` | GET | admin | → `{ total, free, used, dbSize, uploadsSize, nextSize }` | GET isteği `startAutoBackup()` tetikler (yan etki) |
| `/api/admin/backup` | GET | admin | → tüm verilerin JSON eki (admin hesapları hariç) | Dosya indirme |
| `/api/admin/restore` | POST | admin | JSON gövde (≤20MB) → `{ ok: true }` | YIKICI: tüm tabloları silip yedeği yükler; önce `backups/pre-restore-*.json` alır |

## Ürünler

| Yol | Metod | Yetki | İstek → Yanıt | Hatalar |
|---|---|---|---|---|
| `/api/products` | GET | herkese açık | → aktif ürünler (id, name, slug, sku, price, discountPercent, stock, brand, featured, imageUrl, images, badgesJson, categoryId, category) | - |
| `/api/products` | POST | admin | Ürün gövdesi (aşağıda) → oluşturulan ürün | 400 ad/SKU yok, 500 |
| `/api/products/[id]` | GET | admin | → ürün + kategori (TAM kayıt, maliyet dahil) | 401, 404 |
| `/api/products/[id]` | PUT | admin | Aynı gövde → güncel ürün | 401, 500 |
| `/api/products/[id]` | DELETE | admin | → `{ ok: true }` | 401, 500 (bağlı sipariş kalemi varsa FK hatası) |
| `/api/products/[id]/discount` | PUT | admin | `{ discountPercent }` (0-90) → `{ ok, id, discountPercent }` | 401 |

Ürün gövdesi alanları: `name`, `sku`, `slug?`, `description`, `price`, `discountPercent`, `costPrice`, `stock`, `lowStockLimit`, `brand`, `featured`, `active`, `imageUrl` veya `images[]`, `originalUrl`, `badgesJson`, `categoryId`, `taxRate`, `stockType`, `catalogOrder`, `barcodes[]`.

## Kategoriler

| Yol | Metod | Yetki | İstek → Yanıt | Hatalar |
|---|---|---|---|---|
| `/api/categories` | GET | herkese açık | → liste + `_count.products` | - |
| `/api/categories` | POST | admin | `{ name, slug?, description?, icon?, image?, order?, parentId? }` → kategori | 400 ad yok / slug çakışması (P2002), 401 |
| `/api/categories/[id]` | PUT | admin | Aynı gövde → kategori | 400, 401 |
| `/api/categories/[id]` | DELETE | admin | → `{ ok: true }`; alt kategoriler köke taşınır | 400 ürün bağlıysa (P2003), 401 |

## Siparişler

| Yol | Metod | Yetki | İstek → Yanıt | Notlar |
|---|---|---|---|---|
| `/api/orders` | POST | herkese açık (10/dk IP) | `{ customerName, phone, email?, address?, note?, items:[{productId, quantity}], couponCode? }` → `{ ok, orderNo, id, total, discountAmount, dueAt }` | Fiyat/stok DB'den sunucuda hesaplanır; stok düşer; transaction içinde |
| `/api/orders/track` | POST | herkese açık (5/dk) | `{ orderNo, phone }` → durum + kalemler + loglar | 403 telefon uyuşmaz, 404 yok, 429 |
| `/api/orders/[id]` | PUT | admin | `{ status, note? }` → sipariş | Durum değeri DOĞRULANMIYOR (serbest metin) |

Sipariş durumları (şema yorumu): `beklemede, onaylandi, hazirlaniyor, kargoda, tamamlandi, iptal`.

## Destek talepleri

| Yol | Metod | Yetki | İstek → Yanıt | Hatalar |
|---|---|---|---|---|
| `/api/support` | GET | admin | → tüm talepler (yeniden eskiye) | 401 |
| `/api/support` | POST | herkese açık | `{ name, phone, subject, message, email? }` → `{ ok, id }` | 400, 500 |
| `/api/support/[id]` | PUT | admin | `{ status?, reply? }` → talep | 401 |
| `/api/support/[id]` | DELETE | admin | → `{ ok: true }` | 401 |

Şema varsayılan durumu `acik`; mobil panel `open` kullanıyor → durum adları TUTARSIZ.

## Kuponlar

| Yol | Metod | Yetki | İstek → Yanıt |
|---|---|---|---|
| `/api/coupons` | GET | admin | → liste |
| `/api/coupons` | POST | admin | `{ code, type: percent|fixed, value, minTotal?, active?, usageLimit?, expiresAt? }` → kupon |
| `/api/coupons/[id]` | PUT | admin | Aynı gövde → kupon |
| `/api/coupons/[id]` | DELETE | admin | → `{ ok: true }` |
| `/api/coupons/validate` | POST | herkese açık | `{ code, subtotal }` → `{ ok, code, type, value, discount }`; 404/400 hataları |

## Ayarlar ve kurlar

| Yol | Metod | Yetki | İstek → Yanıt |
|---|---|---|---|
| `/api/settings` | GET | admin | → tüm ayarlar `{ key: value }` |
| `/api/settings` | PUT | admin | Gövde: yalnızca `SETTING_KEYS` içindekiler kaydedilir → güncel harita |
| `/api/public-settings` | GET | herkese açık | → beyaz listedeki anahtarlar (mağaza adı, logo, tema, renkler, kurlar…) |
| `/api/rates` | GET | herkese açık | → `{ usdTry, eurTry }`; ulaşılamazsa 502 |

## Dosya yükleme

| Yol | Metod | Yetki | İstek → Yanıt | Notlar |
|---|---|---|---|---|
| `/api/upload` | POST | admin | multipart `file` (görsel, ≤50MB) → `{ ok, imageUrl, originalUrl }` | İçerik imzası doğrulanır (JPG/PNG/GIF/WEBP/BMP/AVIF/HEIC); sharp ile webp'e çevrilir; dönen yollar GÖRELİ → mobilde `API_BASE + imageUrl` gerekir |

## Markalar / giderler / yorumlar / reklamlar

| Yol | Metod | Yetki | İstek → Yanıt |
|---|---|---|---|
| `/api/brands` | GET | herkese açık | → markalar (**telefon, e-posta, adres, not alanları dahil!**) |
| `/api/brands` | POST | admin | `{ name, logo?, icon?, order?, phone?, email?, address?, website?, notes? }` → marka |
| `/api/brands/[id]` | PUT | admin | Aynı gövde → marka |
| `/api/brands/[id]` | DELETE | admin | → `{ ok: true }` |
| `/api/expenses` | GET | admin | → giderler (tarih sıralı) |
| `/api/expenses` | POST | admin | `{ title, amount, category?, type: gider|gelir, note?, date? }` → gider |
| `/api/expenses/[id]` | DELETE | admin | → `{ ok: true }` |
| `/api/reviews` | POST | herkese açık | `{ productId, name, rating, comment, type: yorum|soru }` → `{ ok: true }` (onaysız kaydedilir) |
| `/api/reviews/[id]` | PUT | admin | `{ approved?, answer? }` → yorum |
| `/api/reviews/[id]` | DELETE | admin | → `{ ok: true }` |
| `/api/ads` | GET | herkese açık | → tüm reklamlar (aktif/pasif ayrımı yok) |
| `/api/ads` | POST | admin | `{ title, text?, link?, placement: ust|orta, active? }` → reklam |
| `/api/ads/[id]` | PUT | admin | Aynı gövde → reklam |
| `/api/ads/[id]` | DELETE | admin | → `{ ok: true }` |

---

## Mobilden kullanılamayanlar / eksik olanlar (çözüm önerisiyle)

| Sorun | Neden | Öneri |
|---|---|---|
| **Oturum çerez tabanlı** | React Native'de otomatik çerez kavanozu yok; `SameSite=Lax` çerez cross-origin fetch ile gönderilmez | `POST /api/auth/login` yanıtına `token` ekle; `requireAdmin`'de `Authorization: Bearer <token>` desteği; token SecureStore'da. (Backend değişikliği - ONAY GEREKİR) |
| **Yorum listesi endpoint yok** | Yalnızca PUT/DELETE var; panel yorumları server component ile okuyor | `GET /api/admin/reviews` ekle (mobil "mesajlar" ekranı için) |
| **Tek sipariş detay endpoint yok** | Sadece liste (200 kayıt) | Liste yeterli; gerekirse `GET /api/admin/orders/[id]` |
| **Ürün arama endpoint yok** | Liste 500 kayıt döner | İstemci tarafı arama yeterli (filtre mobilde) |
| **Barkod/QR ile ürün bulma** | `Product.barcodes` JSON metin; özel arama endpoint yok | Admin ürün listesini çekip `barcodes` + `sku` üzerinden istemcide eşleştir. Kamera: `expo-camera` / `expo-barcode-scanner` |
| **Sayfalama yok** | Tüm listeler `take` ile sınırlı | Mobil MVP için kabul edilebilir; büyüme olursa `?page=` eklenir |
| **Marka PII'si herkese açık** | `GET /api/brands` tüm alanları döndürür | Public yanıtta yalnızca `id,name,logo,icon,order`; admin için ayrı `GET /api/admin/brands` |
| **Durum adları tutarsız** | Destek: şema `acik` / panel `open`; sipariş durumu serbest metin | Ortak sabitler ve sunucu tarafı doğrulama |
| **Yalnızca tek admin tipi** | Rol alanı yok | Gerekirse `Admin.role` alanı; şu an gerekmiyor |

## Güvenlik bulguları

| Önem | Bulgu | Kanıt / Etki |
|---|---|---|
| Yüksek | `GET /api/brands` herkese açık ve marka telefon/e-posta/adres/not döndürür | Kişisel iş bilgisi sızıntısı |
| Orta | Destek sayacı `status:"open"` arıyor, şema `acik` üretiyor | `openTickets` sayacı yanlış (genelde 0) |
| Orta | `PUT /api/orders/[id]` durum değerini doğrulamıyor | Serbest metin durum girilebilir; raporlar bozulur |
| Orta | `POST /api/reviews` ve `/api/ads` GET hız limitsiz | Spam / herkese pasif reklam gösterimi |
| Orta | Hız limiti bellekte (`Map`) | Süreç yeniden başlayınca sıfırlanır; çok örnekte paylaşılmaz |
| Orta | `ADMIN_EMAIL/ADMIN_PASSWORD` .env örneğinde zayıf varsayılanlar | Üretimde güçlü değer şart |
| Düşük | `GET /api/admin/disk` yan etki olarak otomatik yedekleme başlatır | GET idempotent olmalı |
| Düşük | `GET /api/products/[id]` admin gerektirir ama liste public; tutarsızlık | Dokümantasyon sorunu |
| Düşük | SQLite veritabanı dosyası depo içinde (`prisma/dev.db`) | Depo paylaşılırsa veri sızabilir; `.gitignore`'a ekli olmalı |
| Bilgi | `AUTH_SECRET` yoksa üretimde uygulama başlamaz (iyi) ama dev'de zayıf varsayılan | Dev dışında dikkat |

**Doğrulanamayan / bilinmeyen**: Yönetici hesabının nasıl oluşturulduğu (seed script görülmedi - `bilmiyorum`); `SETTING_KEYS` tam listesi (`src/lib/settings.ts` içinde, mobil için gerekirse okunacak).
