# Nezih Makina

Makina parçaları satış sitesi + yönetim paneli.

## Özellikler

- Vitrin: ürün listeleme, kategori filtre, ürün detay, favoriler, sepet
- Sipariş: sepetten WhatsApp mesajı ile sipariş (sipariş kaydı panele düşer)
- Panel: dashboard (ciro/maliyet/gider/net kâr), ürün CRUD, kategori CRUD, sipariş takibi, müşteri/CRM, yorum onayı, gider yönetimi
- Görsel: orijinal dosya `public/uploads/originals/` altında korunur; web için optimize kopya üretilir
- Güvenlik: admin paneli giriş korumalı, şifre hash (bcrypt), HTTP-only session cookie

## Kurulum

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Uygulama: `http://localhost:3000`  
Panel: `http://localhost:3000/admin/giris`

## Varsayılan admin girişi (demo)

- E-posta: `admin@nezihmakina.com`
- Şifre: `nezih2026`

Canlıda `.env` içindeki `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `AUTH_SECRET` değerlerini değiştirin.

## WhatsApp numarası

`.env` içindeki `NEXT_PUBLIC_WHATSAPP_NUMBER` değerini kendi numaranızla değiştirin (ülke kodu ile, ör. `905321234567`).

## Notlar

- Ödeme altyapısı yok; sipariş WhatsApp mesajı ile alınır.
- Yorumlar panel onayından sonra vitrinde görünür.
- Orijinal görseller silinmez/ezilmez; optimize sürüm ayrıca üretilir.
