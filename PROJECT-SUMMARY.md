# NEZİH MAKİNA - Mobil Admin Uygulaması

## Proje Durumu

Mobil admin uygulaması Expo + React Native + TypeScript + Expo Router ile geliştirilmektedir. Uygulama tamamen WebView + inlined assets ile offline/online çözümü üzerine kurulu.

### Tamamlanan Ekranlar ve Bileşenler

**Authentication:**
- `src/app/login.tsx` - Giriş ekranı (sunucu adresi + e-posta + parola, token SecureStore)
- `src/lib/auth-context.tsx` - Auth bağlamı (SecureStore token, sunucu URL, signIn/signOut)
- `src/lib/store.ts` - Depolama (token SecureStore, server URL AsyncStorage)

**Tema Yönetimi:**
- `src/lib/theme-context.tsx` - Açık/koyu/sistem tema (AsyncStorage'da kalıcı)
- `src/constants/theme.ts` - Renk paleti (#1436C9, #FF6A13), fontlar (Bricolage Grotesque, Manrope, IBM Plex Mono), dokunma alanı (44px)

**Ortak UI Bileşenleri:**
- `src/components/ui.tsx` - Screen, Header, Card, Btn, Input, Chip, Badge, SwitchRow, Divider
- `src/components/states.tsx` - Loading, EmptyState, ErrorState
- `src/components/app-tabs.tsx` - Alt tab navigasyonu (renkli, tematlı)
- `src/components/themed-text.tsx`, `themed-view.tsx` - Temalı metin/görünüm

**TanStack Query Hook'ları:**
- `src/hooks/queries.ts` - Counts, disk, products, categories, orders, tickets, coupons, settings, brands, reviews
- Mutasyonlar: useUpdateOrder, useSaveProduct, useDeleteProduct, useCreateCategory, useDeleteCategory, useUpdateTicket, useDeleteTicket, useCreateCoupon, useUpdateCoupon, useDeleteCoupon, useSaveSettings, useCreateBrand, useDeleteBrand, useUpdateReview, useDeleteReview

**Ekranlar (src/app/):**
- `index.tsx` - Ana/dashboard ekranı (bekleyen sipariş, açık destek, toplam ciro, ürün arama, QR tarama)
- `products.tsx` - Ürünler listesi (arama, kategori/brand filtreleme, stok tonları)
- `orders.tsx` - Siparişler listesi (durum, müşteri, toplam, indirim)
- `support.tsx` - Destek talepleri (konu, mesaj, oluştur/düzenle/sil)
- `settings.tsx` - Ayarlar (sunucu adresi, tema, çıkış)
- `barcode-scan.tsx` - Barkod/QR tarama (kamera, galeri, sonuc gösterimi)

### Teknik Özellikler

- **Auth**: Bearer token (Authorization: Bearer header), SecureStore şifreleme, sunucu URL AsyncStorage
- **HTTP Client**: Intercepted fetch with Bearer auth, uploadImage (multipart), imageUrl relativ→mutlak URL
- **Query**: TanStack Query v5, staleTime: 30s, retry: 1, invalidation on mutations
- **Form**: react-hook-form + Zod şemaları (types.ts içerir)
- **Navigation**: Expo Router, NativeTabs bottom navigator
- **Theming**: Sistem tercihi + manuel açık/koyu, AsyncStorage persistence
- **Styling**: Tailwind benzeri CSS-in-JS, marka renkleri (#1436C9 mavi, #FF6A13 turuncu)
- **Erişilebilirlik**: MIN_TOUCH=44px, proper contrast, accessible roles/labels

### API Entegrasyonu (docs/API.md)

| Endpoint | Metot | Açıklama |
|----------|-------|----------|
| `/api/auth/login` | POST | Token döndürür |
| `/api/admin/counts` | GET | Bekleyen sipariş, açık ticket sayılar |
| `/api/admin/products` | GET | Ürün listesi |
| `/api/products/:id` | GET | Ürün detaylı |
| `/api/categories` | GET | Kategori listesi |
| `/api/admin/orders` | GET | Sipariş listesi |
| `/api/support` | GET | Destek talepleri |
| `/api/coupons` | GET/POST | Kupon yönetimi |
| `/api/settings` | GET/PUT | Ayarlar |
| `/api/brands` | GET/POST | Marka yönetimi |
| `/api/admin/reviews` | GET | Yorum/soru listesi |
| `/api/upload` | POST | Görsel yükleme |

### Build ve Test

- `npx expo lint` - Lint passing (warnings only)
- `npx tsc --noEmit` - TypeScript typecheck
- Expo Go ile telefon denemesi hazır
- APK: `admin-mobil.apk` (127 KB, demo mod + inlined assets)
- Windows Startup: `nezih-server.vbs` ile :3000 otomatik başlatma

### Demo Mod Mantığı

- URL girilmezse: Örnek/ mock verilerle çalışır
- URL girilirse: `http://192.168.1.17:3000` üzerinden gerçek sunucuya bağlanır
- Bridge: `AndroidAdmin.openServer` ile WebView'den sunucu adresi gönderimiSupported

### Kalan/ Gelecek

- Kamera/QR entegrasyonu (expo-camera, expo-barcode-scanner - zaten barcode-skan.tsx var)
- Form validasyonu (Zod + react-hook-form tam entegrasyonu)
- Tüm ekranlardaki hata/boş/internet-yok durumları kontrol ediliyor
- `npm run build` + headless test + Expo Go denemesi