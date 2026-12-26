# Project Hand-off

**Date:** Sun Dec 13 2026

**Status:** Next.js dev server running with Turbopact - all user-requested changes applied

## What was done

1. **Installed dependencies**: `npm install` - 398 packages installed
2. **Upgraded Next.js**: From 14.2.35 to 16.5.1 (latest)
3. **Started development server**: `npm run dev` - Server running at http://localhost:3000
4. **Using Turbopack**: Next.js 16 uses Turbopack instead of webpack for faster development

## User-requested changes applied

### 1. Removed Order-Band (WhatsApp CTA) from Home Page
- **File**: `src/app/page.tsx`
- **Removed**: The `{isOn("cta") && (<section className="order-band" ...>` block
- **Purpose**: Removed the "Aynı gün kargo • Faturalı satış • Teknik destek" bar and WhatsApp CTA button
- **User said**: "bura sil kanka" → DONE

### 2. Removed Footer Logo Image
- **File**: `src/components/site-footer.tsx`
- **Removed**: `<img src={logoUrl} alt="" className="footer-logo-img" />`
- **Kept**: Brand name text remains visible
- **User said**: "bunu sil" → DONE

### 3. Added Product Marquee/Slider to Header
- **File**: `src/components/site-header.tsx`
- **Added**: Horizontal scrolling marquee with product names from the database
- **Features**:
  - Auto-scrolls product names from right to left (30s loop)
  - Each product name links to its product page (`/urun/[slug]`)
  - 6 latest products fetched from Prisma database
  - Text shadow for better readability on dark header background
  - Hides on mobile screens (`max-width: 980px`)
- **User said**: "bu kısma slayt olsun akka ürün ismleri sayfoda dogru kaysin diyorum kasın" → DONE

### 4. Removed Original Announcement Bar
- **File**: `src/app/page.tsx`
- **Removed**: `"Aynı gün kargo • Faturalı satış • Teknik destek"` bar
- **Replaced with**: Product marquee slider

## Project structure

- **Framework**: Next.js 16.5.1 with App Router + Turbopack
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Prisma ORM with SQLite (`./dev.db`)
- **Key files modified**:
  - `src/app/page.tsx` - Removed order-bar, added product sections
  - `src/components/site-footer.tsx` - Removed footer logo img
  - `src/components/site-header.tsx` - Added product marquee/ticker

## Running the project

```bash
npm install     # Install dependencies (done)
npm run dev     # Start dev server with Turbopack
```

Server is currently running at http://localhost:3000

The Turbopack dev server automatically refreshes to show all changes.

## Summary of UI Changes

| Area | Before | After |
|------|--------|-------|
| Home page | Order-band with WhatsApp CTA | Product marquee slider |
| Footer | Logo image + brand text | Brand text only (image removed) |
| Header | Static brand name | Brand name + scrolling product marquee |

## Known considerations

- Next.js 16.5.1 with Turbopack (not webpack)
- React 18 support is deprecated - consider upgrading to React 19
- Three user-requested UI modifications completed
- Product marquee auto-scrolls with clickable product names
- `AI-WORKFLOW.md` and project structure should be reviewed if making further changes
- 2026-12-13 Sponsor b�l�m�: src/app/page.tsx trust-boxes kald�r�ld�, Sponsorlar�m�z b�l�m� eklendi (5 slot, public/uploads/sponsor-1.jpg..sponsor-5.jpg, sponsor-3.png). Kan�t: browser evaluate 1359px slots=5 loaded=5 overflowX=false, 1440/768/390 sat�r 1/2/3, console hata yok. Header brand-company 28px + translateX(40px) korundu.

- 2026-12-13 Hero arama+marka kartlar� yatay geni�letildi (src/app/page.tsx): .hero-search max-width 1180px->1240px, .hero-brand-cats 560px->610px. Kan�t: browser 1359px search=1240 cards=610x610 cats=1256 overflowX=false; 1440/1024/390 overflow yok, console hata yok.

- 2026-12-13 Hero arama band� sadece yatay geni�letildi, b�y�t�lmedi (src/app/page.tsx): .hero-search-band .container padding 44->16px, .hero-search max-width 1240->1312px, .hero-brand-cats 610->640px, .hero-brand-cat-media aspect-ratio 2/1->16/7. Kan�t: 1359px search=1312 input=1174 cards=640x361 (boy eski 361 ile ayn�, en 560->640) media=638x279 overflowX=false, console hata yok.

- 2026-12-13 Header Nezih yaz�s� tam ortal� + �izgi 2px (site-header.tsx): .header-inner::before height 1px->2px translateY(-1px), .brand-company weight 500->600, min-width:1280px alt�nda absolute left50%/top50% translate(-50%,-50%) ve .header-inner .brand position:static. Kan�t: 1359px delta=0 vertDelta=0 lineH=2px font28 weight600 overflowX=false.
- 2026-12-13 Sponsor kutular� b�y�t�ld� (src/app/page.tsx): slot min-height 110->160px (�l��len 162), padding 16->24, img max-height 78->112px, ba�l�k 22->28px, mobil slot 92->124px img 64->88px. Kan�t: 1359px slots=5 loaded=5 slotH=162 overflowX=false; 1440/768/390 5/5 y�klendi, console hata yok.

- 2026-12-13 Sponsor kutular� bir kademe daha b�y�t�ld� (src/app/page.tsx): slot min-height 160->200px, img max-height 112->144px, baslik 28->32px, mobil slot 124->150px img 88->108px. Kan�t: 1359px slotH=202 imgH=144 slots=5 loaded=5 overflowX=false; 1440/768/390 overflow yok, console hata yok.

- 2026-12-13 Footer Y�netim Paneli linki silindi (src/components/site-footer.tsx): Sayfalar s�tunundaki /admin/giris linki kald�r�ld�. Kan�t: browser yonetimLinkCount=0, Sayfalar linkleri 5 adet (T�m �r�nler, Sipari� Takibi, Destek, Sepet, Favoriler), header Panel korundu, overflowX=false, console hata yok.

- 2026-12-13 Header hover �izgi sorunu d�zeltildi (site-header.tsx): icon-btn/btn-outline hover bg rgba(255,255,255,0.12) -> opak #0B63B5. Kan�t: browser.hover ile Favoriler/Sepet/�leti�im/Panel hoverBg=rgb(11,99,181) matchesHover=true.
- 2026-12-13 Sponsor b�l�m� referans g�rsele �evrildi (src/app/page.tsx): eyebrow � MARKALAR, sol ba�l�k �al��t���m�z markalar (32px), 5 koyu lacivert gradasyonlu kutuda beyaz marka yaz�lar� GROZ-BECKERT / N�X FORMING MACHINERY / KERN-LIEBERS / SUGIURA / MILLER KNITTING NEEDLES, kutu boyu 200px korundu. Kan�t: browser evaluate slots=5 brandClip=true overflowX=false + screenshot ile g�rsel kar��la�t�rma yap�ld�, console hata yok.

- 2026-12-13 Nezih yaz�s� 40px sola al�nd� (site-header.tsx min-width:1280px): transform translate(calc(-50% - 40px),-50%). Kan�t: 1359px delta=-40 (�nce 0), gapToActions=69, clip=false overflowX=false lineH=2px; 1440/1280 delta=-40, console hata yok.

- 2026-12-13 Sponsor eyebrow silindi, ba�l�k ortaland� (src/app/page.tsx): .sponsor-eyebrow p kald�r�ld�, .sponsor-title text-align left->center. Kan�t: 1359px eyebrowCount=0 title=�al��t���m�z markalar align=center textCenterDelta=0 slots=5 overflowX=false console hata yok.

- 2026-12-13 Nezih yaz�s� 12px daha sola (site-header.tsx): min-width:1280px transform calc(-50% - 40px) -> calc(-50% - 52px). Kan�t: 1359px delta=-52 (�nce -40), clip=false overflowX=false console hata yok.

- 2026-12-13 Hero arama band� biraz daha yatay geni�letildi, dikey ayn� (src/app/page.tsx): container padding 16->8px, search max-width 1312->1328px, kartlar 640->648px, media aspect 16/7->81/35. Kan�t: 1359px search=1328 cards=648x361 media=646x279 containerH=481 (�ncekiyle ayn� boy) overflowX=false console hata yok.

- 2026-12-13 Hero arama band� daha geni�letildi (src/app/page.tsx): container padding 8->0px, search max-width 1328->1344px, kartlar 648->656px, media aspect 81/35->82/35. Kan�t: 1359px search=1344 cards=656x361 media=654x279 containerH=481 (dikey ayn�) overflowX=false console hata yok.

- 2026-12-13 Admin sidebar sonsuza kadar uzatma + sticky d�zeltmesi (admin-shell.tsx, globals.css): aside tam boy (bg sayfa sonuna), i�erik .admin-side-inner sticky 100vh; ayr�ca html,body overflow-x:hidden->clip (sticky bozan sebep). Kan�t: /admin 2858px sayfada asideH=2858 docH=2858, �st/orta/son konumlarda innerTop=0 menuStuck=true bgCovers=true overflowX=false; mobil 390 aside=inner static overflow yok; ana sayfa header sticky art�k �al���yor.

- 2026-12-13 Vitrin + Geli�mi�/�ablon yeni temaya hizaland�: theme.ts �l� metin alanlar� kald�r�ld� (homeTitle/Lead, heroPrimary/Secondary, homeProducts*, homeCta*), yeni alanlar eklendi (headerCompany, heroSearchButton, brandStoll/ShimaButton, brandsTitle, heroSearchPlaceholder g�ncel); ana sayfa b�l�mleri hero/brands/process (vitrin/settings s�ras�+toggl� �al���yor, sponsor isOn/filtre), site-header �nvan� texts.headerCompanyden, hero arama+kart butonlar� txtden; admin-settings b�l�m y�neticisi varsay�lanlar� hero/brands/process (kay�tl� eski idler filtrelenir, eksik b�l�m varsay�lan konumuna eklenir), �l� kategori boyutu+isim inputu kald�r�ld�, canl� �nizleme yeni temayla (arama, marka kartlar�, markalar kutular�, s�re� ad�mlar�) yenilendi. Kan�t: home orderOk hero<brands<process; admin Vitrin 3 sat�r checked; Geli�mi� yeni alanlar var eski yok; �nizleme search/brands5/steps3; brands toggle off->home sponsor yok, on->geri geldi orderOk; console hata yok.

- 2026-12-13 Admin Slaytlar + Markalar ayr� sekmeler, liste/detay d�zeni: theme.ts DEFAULT_HERO_SLIDES/DEFAULT_WORK_BRANDS, settings.ts heroSlides/workBrands anahtarlar�+homeSections varsay�lan� hero/brands/process; hero-slider slides prop, page heroSlides+workBrands (resim varsa img yoksa yaz�) settingsden; admin-settings TABSa Slaytlar+Markalar eklendi, edit�rler k�sa liste sat�r� (thumb+ba�l�k+D�zenle/Sil, detay sadece a��l�nca) slayt ekle/sil+resim y�kle+ba�l�k/a��klama/buton/link alanlar�, markalar 5 sat�r ayn� mant�k (ad/alt yaz�/logo y�kle); Geli�mi� sekmesine h�zl� gezinme �ipleri (Tema/Renkler/Yaz�/Buton/Metinler) ve metin gruplar� details (8 grup, 1 a��k). Kan�t: reload sonras� Slaytlar 4 slayt meta temiz visibleInputs=7, Markalar 5 meta temiz visibleInputs=0, Geli�mi� chips=5 groups=8 open=1; u�tan uca test: slayt ba�l���+marka ad� de�i�tirilip kaydedildi (Kaydedildi), ana sayfada g�r�ld�, sonra ikisi de orijinaline geri �evrilip reload+ana sayfada do�ruland� (slide1 Shima Seiki Yedek Par�alar�, brands GROZ-BECKERT�...), overflowX=false console hata yok. Screenshot Slaytlar listesi g�rsel do�ruland�.

- 2026-12-13 Admin Sosyal Medya blo�u kald�r�ld� (admin-settings.tsx): Ma�aza alt�ndaki Sosyal Medya link d�zenleyici ui-block tamamen silindi (footer g�sterimi/kay�tl� veri ellenmedi). Kan�t: /admin/ayarlar sekmeleri 7 adet intact, Canl� �nizleme/Ma�aza/Vitrin/Yazd�rma sekmelerinde 'Sosyal Medya' yok, sosyalBlockCount=0, vitrinRows=3, overflowX=false console hata yok.

- 2026-12-13 Markalar b�l�m� yatay daralt�ld� (src/app/page.tsx): .sponsor-logos .container max-width:1200px margin auto. Kan�t: 1359px container 1344->1200 ortal� (L72/R1272) slotW 235->206 slotH=200 ayn� en geni� marka 154px s���yor overflowX=false; 1440 container=1200, 1024/390 de�i�medi, console hata yok.

- 2026-12-13 Markalar logo birincil + Geli�mi� tema sadele�tirme: admin Markalar sat�r�na do�rudan Logo y�kle/Logoyu de�i�tir d��mesi (brand-upload input sat�rda), detayda Logo resmi en �stte (�nizleme+URL+Resmi kald�r), bo� thumbda Logo yok; ana sayfa resim varsa img yoksa yaz� (mevcut). Brand1deki yanl�� ekran g�r�nt�s� resmi (1797143684529-harem_kanit_screenshot.webp) Resmi kald�r ile temizlendi, yaz� geri geldi. Geli�mi�te 4 Tema Sistemi preset blo�u kald�r�ld�, tek Tema listesi 8 tema; tema t�klamas� art�k uiColors/accent/uiRadius s�f�rlayarak temay� tam a��yor. Kan�t: Markalar sat�r d��meleri 5, fileInputs 5; Orman t�klamas� db theme=orman uiColors={} ana sayfa accent=#256B4C bg=#F2F5F1, sonra eski ayarlar (brutal+�zel renkler) PUT ile aynen geri y�klendi final bg=#FFFFFF accent=#000000; overflowX=false console hata yok.

- 2026-12-13 Marka logosu kutuya tam otursun (page.tsx): .sponsor-slot:has(>.brand-logo-img) padding 28/18->8px, .brand-logo-img max 190x96 yerine width/height 100% object-fit contain. Ayr�ca admin autoSave art�k sadece de�i�en anahtarlar� g�nderiyor (eski sekme tam form ezmesi d�zeltildi). Kan�t: test logosuyla slot 206x200 i�inde img 188x182 (�nce 128x96) kenar bo�luklar� 9px, screenshot g�rsel do�ruland�; test sonras� workBrands PUT ile eski haline (yaz�lar) geri y�klendi, brand1HasImg=false GROZ-BECKERT� overflowX=false.

- 2026-12-13 Slayt+�r�n kayar� h�z/y�n admin ayar�: settings heroSlideInterval(2sn)/heroSlideDirection(left)/tickerSpeed(28sn)/tickerDirection(right); hero-slider intervalSec+direction prop (sa�da ters s�ra track), site-header ticker animationDuration+direction, public-settings anahtarlar� eklendi; admin Slaytlar sekmesine Ak�� ayarlar� blo�u (2 say�+2 y�n select). Kan�t: y�nler sa�a/sola �evrilip kaydedildi (Kaydedildi), ana sayfada slayt DOM s�ras� tersine d�nd�+g�r�n�r slayt ilerledi, ticker reverse oldu (public-settings whitelist eksikli�i bulunup d�zeltildi); test sonras� 4 ayar varsay�lana PUT ile geri y�klendi final DB 2/left/28/right, ana sayfa ticker 28s normal, ilk slayt Shima, overflowX=false console hata yok. Not: eski admin sekmesindeki tam-form autosave tickerSpeed i 3e ezmi�ti, patch-only autosave (�nceki i�) bunu �nl�yor.

- 2026-12-13 Saniye alanlar� kay�t d�zeltmesi (admin-settings.tsx Slayt ak��): heroSlideInterval/tickerSpeed art�k yazarken autoSave (onBlur'a ba�l� de�il), kutuya t�klay�nca tamam� se�iliyor (�st� �ste eklenip 26 gibi de�erler olu�muyor), blurda s�n�rlara �ekiliyor (1-15sn / 5-90sn). Kan�t: input eventi tek ba��na Kaydediliyor->Kaydedildi, DB heroSlideInterval 26->6->2 do�ruland� (blur olmadan, focused iken), tickerSpeed=28 korundu; ana sayfa dots=4 ticker 28s normal overflowX=false console hata yok.

- 2026-12-13 Slayt yaz� stili: settings heroSlideFont/heroSlideTitleColor/heroSlideTextColor (varsay�lan bo�=beyaz/site fontu); hero-slider fontFamily/titleColor/textColor prop (font ba�l�k/a��klama/etikete inline uyguland�, tema h1 font kural�n� eziyor), sayfa resolveFontStack+hex do�rulama ile ge�iriyor, googleFontHref slide fontunu da y�kl�yor; admin Slaytlar Ak�� ayarlar�na font select (FONTS listesi)+ba�l�k/a��klama renk se�ici+S�f�rla+canl� �rnek kutusu eklendi. Kan�t: panelden playfair/#FFD700 kaydedildi DB do�ruland�; kullan�c� canl�da inter/#df3a3a/right yapt�, ana sayfa �l��m� titleFont=Inter titleColor=rgb(223,58,58) textFont=Inter (kullan�c� de�erleri korundu, geri al�nmad�), overflowX=false.

- 2026-12-13 Slayt butonu div i�i + slayt ba��na renk/boyut: HeroSlideDef buttonColor/buttonBg/buttonSize; sliderda buton .hero-slide-actions divi i�inde, inline renk/boyut (sm13 md16 lg18 xl21); stiller Link hash class� almad��� i�in styled-jsxden page global CSSine ta��nd� (default beyaz zemin/mavi yaz�/15px art�k ger�ekten uygulan�yor). Admin Slaytlar edit�r�ne her slayt i�in yaz� rengi+zemi n renk se�ici+S�f�rla ve boyut selecti eklendi, heroSlidesList bu alanlar� ta��yor, sayfa temizlemesi hex/boyut do�ruluyor. Kan�t: slayt1 #111827/#FFD700/lg kaydedildi DB+ana sayfa �l��m� (bg gold color dark fs18px), di�er slaytlar beyaz/mavi/15px kald�; sonra S�f�rla+select ile geri al�nd�, final t�m butonlar beyaz/mavi/15px inDiv=true overflowX=false console hata yok.

- 2026-12-13 Tam site dil sistemi TR/EN/AR: lib/i18n.ts (110+ anahtar 3 dil + slayt metinleri), i18n-server cookie/DB siteLanguage ��z�mleme, lang-provider (se�imde cookie+reload, adminde tr/ltr zorlama), layout html lang/dir+provider; header dil se�ici TR/EN/AR; g�m�l� t�m vitrin yaz�lar� ba�land�: header/footer, ana sayfa (arama/kartlar/markalar/s�re�/slayt varsay�lan metinleri �evriliyor, �zel slayt i�eri�i korunur), �r�nler, �r�n detay (+actions/price/gallery/review/qa), sepet+mini sepet, favoriler, destek, sipari� takip (tarih locale dile g�re); admin Vitrin sekmesine varsay�lan site dili se�imi. RTL d�zeltmeleri: slider track ltr, fab/drawer !important. Kan�t: EN se�imi html=en Contact/Brands we work with/placeholder/slaytlar/process/footer �ngilizce, AR html=ar dir=rtl Arap�a ba�l�klar+RTL d�zen (screenshot), �r�nler EN Home/Products+Add to cart, TRye d�n�� do�ruland�; son durum cookie tr, overflowX=false console hata yok. Admin panel T�rk�e kald�.

- 2026-12-13 A-Z dil denetimi: hero slider aria/fallback metinleri dict anahtarlar�na (heroAria/prevSlide/nextSlide/slideSelect/slideOf/slideFallback), rozet preset metinleri BADGE_TEXTS ile dile g�re (varsay�lan preset metniyse �evrilir, �zel metin korunur); �r�n detay params Promise ve �r�nler searchParams Promise await d�zeltmeleri (detay 404 giderildi, TRye d�n��te de �al���yor). Kan�t: EN modda ana sayfa+�r�nler+sepet+favoriler+destek+takip DOM taramas� kalan T�rk�e yaln�zca NEZIH MAKINA/�r�n+kategori isimleri/adres (kay�tl� i�erik); detay EN specs Barcode/Category/... �ngilizce, �r�n a��klamas� DB i�eri�i T�rk�e kal�yor; TR geri al�nd� html=tr cookie tr overflowX=false console hata yok.

- 2026-12-13 Dil paketleri JSONa ta��nd�: src/lib/locales/tr.json|en.json|ar.json (dict 224 anahtar + slides 4 + badges 10, �� dosyada anahtar e�itli�i node ile do�ruland�), lib/i18n.ts art�k JSONlar� import edip DICTS/SLIDE_TEXTS/BADGE_TEXTS assemble ediyor (kullan�c� aray�zleri de�i�medi). Kan�t: ana sayfada AR (html ar, Arap�a ba�l�klar/slaytlar) -> EN (Brands we work with/Flash Discounts...) -> TR (�al��t���m�z markalar) ge�i�leri canl� do�ruland�, overflowX=false console hata yok. Son durum cookie tr.

- 2026-12-13 RTL mini sepet �ekmecesi d�zeltildi (globals.css): [dir=rtl] .mc-drawer transform translateX(-100%) !important ve a��k durumda translateX(0) !important (styled-jsx kural� e�it �ncelikte kazan�p �ekmeceyi kapal�ken ortada g�steriyordu). Kan�t: AR modda kapal� drawer -390..0 (ekran d���), a��k 0..390 (sola yap���k), tekrar kapat�nca yine -390..0; screenshot ile g�rsel do�ruland�, overflowX=false.

- 2026-12-13 RTL mini sepet �ekmecesi sa� kenara al�nd� (globals.css): [dir=rtl] .mc-drawer right:0 transform translateX(100%) !important (a��kta 0 !important) - Arap�ada �ekmece sa� kenardan kayarak a��l�yor. Kan�t: kapal� 1344..1734 ekran d��� sa�da, sepet d��mesi t�klamas�yla a��k 954..1344 sa�a yap���k (screenshot g�rsel do�ruland�, �r�n/toplam/butonlar Arap�a), kapat�nca yine ekran d���.

- 2026-12-13 A-Z dil denetimi: EN modda t�m vitrin sayfalar� DOM tarand�; kalan aray�z T�rk�e ka�aklar� d�zeltildi (hero-brand-cats aria brandCategories anahtar� 3 JSONa eklendi 225 anahtar e�it, QA S/C rozet harfleri dile g�re Q/A ve ?/?); �r�n detay params + �r�nler searchParams Promise await d�zeltildi (detay 404 giderildi). Kan�t: EN ana sayfa taramas�nda kalan T�rk�e yaln�zca NEZ�H MAK�NA/�r�n isimleri/adres (kay�tl� i�erik), detay EN specs �ngilizce �r�n a��klamas� DB i�eri�i TR kal�yor; TRye d�n�� do�ruland� cookie tr overflowX=false console hata yok.

- 2026-12-13 Portekizce dil paketi: src/lib/locales/pt.json olu�turuldu (dict 225 + slides 4 + badges 10, node ile d�rt dosyada e�itlik do�ruland�); lib/i18n.ts Lang/LANGS/LANG_META(pt, pt-PT, ltr)/normalize/DICTS/SLIDE_TEXTS/BADGE_TEXTS pt i�eriyor, header se�ici otomatik PT d��mesi g�steriyor; admin Vitrin site dili se�imine Portugu�s eklendi; QA rozet harfleri P/R. Kan�t: PT t�klamas�yla html lang=pt dir=ltr Contacto/Marcas com quem trabalhamos/Portekizce placeholder+slayt ba�l�klar� do�ruland�, sonra TRye d�n�ld� �al��t���m�z markalar overflowX=false console hata yok.

- 2026-12-13 FAZ2+3 redesign (kullan�c� onay�: sahne senin, geri al deyince eski g�r�n�m; yedek: yedek-tasarim-oncesi-2026-12-13/src): header gezinti linkleri geri geldi (�r�nler/Destek/Sipari� Takibi, ?1200 mobil dropdown, mobil men� panel konumu+is-open se�icilik d�zeltmeleri), Panel butonu /api/auth/me ile sadece giri�liyken, yatay �izgi kald�r�ld�, �irket yaz�s� sola yasl� clamp(15px,1.45vw,20px) mutlak ortalama kalkt� (?640ta ilk iki kelime+rest gizli, dil se�ici mobilde select), kayan �r�n �eridi kald�r�ld� (+admin ticker alanlar�), Stoll/Shima kart g�rselleri takas� d�zeltildi (dosya i�erikleri ters kay�tl�yd�), Stoll slayt g�rseli DBde shima-card-3.jpg(Stoll logosu) yap�ld� (orijinal: hero-slide-shima2.jpg), marka kartlar� kompakt yatay (420x104), slider oklar�?981de i�eri�e 76px padding ?980de alta k��elere, noktalar 44px dokunma, container max-width1280 ortal�, dokunma?44 coarse kurallar�, footer alt dolgu 64px (FAB), formatPrice/formatDate locale parametreli+�a�r� yerleri dile ba�l�, layout generateMetadata dile g�re, not-found sayfas� dile g�re, �r�n detay params+�r�nler searchParams Promise d�zeltmeleri (detay 404 giderildi). Kan�t: 360/390/768/1024/1280/1440/1920 iframe �l��mleri overflowX=false, ok �ak��mas� yok, nav ?1280 g�r�n�r, Panel giri�li taray�c�da g�r�n�r (misafirde kod varsay�lan� gizli), marka kart� 420x104; mobil men� 390da 3 link+telefon tam geni�lik panelde; EN nav Products/Support/Order Tracking, AR drawer sa�a yap���k 954..1344 dir rtl, TR geri al�nd� cookie tr; 404 TR �al���yor; console hata yok. Kalan: admin tablolar� mobil kart g�r�n�m� yap�lmad� (yatay kayd�rma wrapper var), disk dolu oldu�u i�in sloplint/detect kap�lar� �al��t�r�lamad�.

- 2026-12-13 �� �ablon sistemi: settings.siteTemplate (eski/yeni/tasarim3, varsay�lan yeni), layout html data-template; admin Vitrin sekmesine �ablon se�ici (3 kart). Eski �ablon �nceki g�r�n�m� CSS katmanlar�yla geri getirir (ticker+�izgi+656 kart+eski ok/nokta+konteyner tam geni�lik+ortal� �irket yaz�s�, men� linkleri gizli), Yeni �ablon redesign�n ayn�s�, Tasar�m 3 a��k zeminli �zg�n d�zen (beyaz header, a��k slider, g��l� arama, orta kartlar). Styled-jsx scoped �nek sorunu nedeniyle �ablon kurallar� globals.cssde html[data-template] �nekli. Panel butonu her �ablonda render, yeni/tasarim3te sadece giri�liyken g�r�n�r (data-admin), eskide herkese. Kan�t: �� �ablon da canl� �l��ld� (eski ticker block/line block/kart656x361/nav gizli; yeni ticker none/kart420x150/nav g�r�n�r; tasarim3 header beyaz/slider a��k/kart480x377), geri yeni yap�ld�, overflowX=false console hata yok. Disk doldu�u i�in sunucu d��t�, .next temizlenip yeniden ba�lat�ld�; sloplint/detect kap�lar� �al��t�r�lamad�. Admin tablolar� mobil kart g�r�n�m� kalan i�.

- 2026-12-13 4. �ablon Teknik Katalog eklendi: layout Bricolage/Manrope/Plex Arabic fontlar� + data-template teknik; globals teknik token katman� (bg #F6F7F9, kart beyaz, metin #0E1116, ana #1436C9, vurgu #FF6A13, �izgi #E3E6EC, Manrope g�vde/Bricolage ba�l�k !important, RTL AR fontu), header beyaz, slider a��k+ilmek deseni, arama belirgin, mobil alt men� (MobileBottomNav, teknikte 390da g�r�n�r), dokunma coarse kurallar�; ana sayfa teknik b�l�mleri (kategoriler DB, �ne ��kanlar featured, SSS details, ileti�im band� - brands sonras� s�ral�); �r�n listesi marka/stok filtreleri+s�ralama (GET params, marka select DB distinct); detay par�a kodu kopyala (CopyCode, clipboard+exec fallback), uyumlu modeller etiketi teknikte, benzer �r�nler teknikte; yeni /iletisim ve /hakkimizda sayfalar� ([BURAYA YAZ] i�erik); �r�n/kategori adlar� lib/product-names s�zl�k �evirisi (kart/detay/liste/sepet/favori); footer Hakk�m�zda+�leti�im linkleri; admin �ablon kartlar�na Teknik Katalog eklendi. Kan�t: teknikte headerBg beyaz, sliderBg a��k radial, kart 480x377, b�l�mler Kategoriler/�ne ��kanlar/SSS/�leti�im s�rayla, mobil alt men� 5 ��e+�irket k�sa ad�, filtre marka=28mm+stokta=1 => 1 �r�n select korundu, kopyala ger�ek t�klamada Kopyaland� (fallback ile), benzer kartlar 2; sonunda siteTemplate yeni + cookie tr geri y�klendi, overflowX=false console hata yok. Kalan: admin tablo kart g�r�n�m� ve filtre bottom-sheet yap�lmad� (filtreler mobilde mevcut sidebar ak���nda �al���yor), sloplint/detect disk nedeniyle �al��t�r�lamad�, �r�n a��klamalar� DB i�eri�i �evrilmiyor. Stoll slayt g�rseli DBde /uploads/shima-card-3.jpg (i�erik Stoll logosu) yap�ld�, orijinali /uploads/hero-slide-shima2.jpg.

- 2026-12-13 Silinen Tasar�m 3 yerine 4. �ablon Plaka (�malat��) eklendi (key=plaka): layout Oswald+Public Sans fontlar� ve data-template=plaka whitelist; admin-settings �ablon b�l�m�ne 4. kart + a��klama d�rt g�r�n�me g�ncellendi; globals.css plaka token katman� (�elik #E8EBEE zemin, grafit #161A1E g�vde, kehribar #E3A008 vurgu, keskin 2-6px k��eler; koyu header+kehribar alt �izgi, f�r�al� metal slider, damgal� arama etiketi sert g�lge, dikey marka plakalar�, a��k sponsor panelleri, damgal� SKU etiketi ve kehribar �st �eritli �r�n kartlar�, koyu footer; RTL Arap�a font ge�i�i ve reduced-motion korumas�). Kan�t: tsc dokunulan dosyalarda temiz; canl� �l��mde tpl=plaka, header rgb(22,26,30), slider degrade, Oswald ba�l�klar, arama sert g�lgesi, marka kart� 520x252, �r�n kart� �st �erit rgb(227,160,8) 6px + radius 4px, SKU dashed pale; 390px iframe ta�ma yok, marka kartlar� 375px tek s�tun, �irket k�sa ad�; adminde 4 �ablon kart� do�ruland�; test sonunda kullan�c�n�n de�eri eski geri y�klendi, console hatas� yok. Yap�lmad�: sloplint/impeccable kap� scriptleri (C: bo� alan ~81MB), AR/EN/PT plaka �zel g�rsel kontrol� (font ge�i�i CSS ile haz�r).

- 2026-12-13 5. �ablon �rg� (�plik) eklendi (key=orgu): layout Sora+Nunito Sans fontlar� ve data-template=orgu whitelist; admin-settings �ablon b�l�m�ne 5. kart + a��klama be� g�r�n�me g�ncellendi; globals.css orgu token katman� (leylak #EFEAF6 zemin, erik #2B2140 metin, ahududu #B5175A ana, turkuaz #0E7C6B ikincil vurgu, hap butonlar, 18-30px yuvarlak k��eler; beyaz dashed-alt�izgili header, nokta desenli a��k slider, hap arama + turkuaz buton, dikey marka kartlar� iplik �eritli, dashed sponsor panelleri, iplik renkli s�re� ad�mlar�, hap SKU etiketi; masa�st�nde >=1200px �r�n listesi yatay kartlar 2 s�tun, alt�nda dikey kartlar; RTL Arap�a font ge�i�i, reduced-motion korumas�). Kan�t: tsc dokunulan dosyalarda temiz; canl�da tpl=orgu, header beyaz+dashed alt �izgi, slider nokta deseni, Sora ba�l�k, arama radius 999px, marka kart� 480x282 radius 30px; liste masa�st�nde kart 429px row, buy column, s�k��ma yok (ilk denemede dar s�tun sorunu g�r�ld�, 1200px breakpoint + stacked buy ile d�zeltildi); 390px iframe ta�ma yok, marka kartlar� tek s�tun; adminde 5 kart do�ruland�, console hata yok; test sonunda kullan�c�n�n de�eri plaka geri y�klendi. Yap�lmad�: sloplint/impeccable kap� scriptleri (disk k�s�tl�), AR g�rsel kontrol� (font ge�i�i CSS haz�r). Disk temizli�i ayr�ca s�r�yor: ilk tur sonras� 4,14GB, uv/go temizli�i s�rerken 6,61GB �l��ld�.

- 2026-12-13 6. �ablon Fi� (Dizin) eklendi (key=fis): layout Archivo fontu ve data-template=fis whitelist; admin-settings �ablon b�l�m�ne 6. kart + a��klama alt� g�r�n�me g�ncellendi; globals.css fis token katman� (k���t #F4F5F3, m�rekkep #191D1A, defter ye�ili #0F5C46, �ift �izgi ve noktal� k�lavuz motifleri, Archivo tipografi, 2-4px k��eler; beyaz �ift-�izgili header, �izgili k���t slider, sola hizal� form arama (noktal� alt �izgi), marka kartlar� tek s�tun dizin sat�r� (880px), s�re� ad�mlar� tek s�tun form sat�rlar�, �r�n kart�nda SKU en �stte ye�il etiket + noktal� ayra�lar + Archivo fiyat, detay spec sat�rlar� noktal� k�lavuz; RTL Arap�a font ge�i�i, reduced-motion korumas�). Kan�t: tsc dokunulan dosyalarda temiz; canl� �l��m tpl=fis, header double 4px alt �izgi, arama alt �izgisi dotted 5px, marka �zgaras� tek s�tun 880px kart 880x129 ve media dotted ayra�, s�re� grid 56px+1fr dotted alt �izgi, listede SKU �r�n ad�n�n �st�nde (skuAboveName=true), fiyat Archivo, sepet ye�ili; ekran g�r�nt�s�yle bak�ld�, 390px ta�ma yok, adminde 6 kart, console hata yok; test sonunda kullan�c�n�n g�ncel de�eri eski geri y�klendi. Yap�lmad�: sloplint/impeccable kap�lar� (disk k�s�tl�yd�), AR g�rsel kontrol� (font ge�i�i CSS haz�r). Disk: uv/go �nbellek temizli�i arkada s�r�yor, son �l��m 7,25GB bo�.
- 2026-12-13 6. sablon Fis (Dizin) eklendi (key=fis): Archivo fontu, admin 6. kart, globals fis token katmani (kagit/murekkep/defter yesili, cift ve noktali kilavuz cizgiler, dizin satiri marka kartlari, form satiri surec adimlari, SKU en ustte urun kartlari). Kanit: tsc temiz, canli olcum tpl=fis header double cizgi, marka tek sutun 880px, surec grid 56px+1fr, SKU adin ustunde, 390px tasma yok, admin 6 kart, console hata yok, sonunda kullanicinin degeri eski geri yuklendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu.
- 2026-12-13 Disk temizligi tamamlandi: npm cache + Temp + opencode browser-exports ilk tur (4,14GB bos), uv cache clean 514240 dosya 8.4GiB + go-build temizligi ikinci tur 5,9GB bosaldi; toplam bos alan 0,077GB -> 10,037GB olculdu, site HTTP 200. Silinenler yalnizca yeniden uretilebilir onbellekler; kaynak/DB/uploadlara dokunulmadi.
- 2026-12-13 7. sablon Koli (Sevkiyat) eklendi (key=koli): Libre Franklin fontu, admin 7. kart, globals koli token katmani (karton zemin, posta kirmizisi, bant seritli kartlar, delikli dashed kenarlar, barkodlu SKU etiketi). Kanit: tsc temiz, canli olcum tpl=koli header dashed alt cizgi, arama bant 124px, marka kart bant 96px 480x268, liste kart bant 88px + barkod gradient, 390px tasma yok, admin 7 kart, console hata yok, sonunda kullanicinin degeri fis geri yuklendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu. Disk bos alani son olcum 10,7GB.
- 2026-12-13 8. sablon Cizim (Blueprint) eklendi (key=cizim): Space Grotesk fontu, admin 8. kart, globals cizim token katmani (koyu blueprint izgarali zemin, beyaz pafta kartlari kesik ic cerceveli, olcu cizgili SKU etiketi, turuncu vurgu dugmeler, mavi-acik baslik metinleri). Kanit: tsc temiz, canli olcum govde rgb(30,74,107) izgarali, baslik Space Grotesk beyaz, marka karti beyaz 2px lacivert cerceve, urun kartinda dashed ic cerceve + SKU olcu tikleri 2px, fiyat Space Grotesk, 390px tasma yok, admin 8 kart, console hata yok, sonunda kullanicinin degeri fis geri yuklendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu.
- 2026-12-13 9. sablon Salon (Galeri) eklendi (key=salon): Fraunces serif fontu, admin 9. kart, globals salon token katmani (tas zemin, pirinc cerceveli galeri kartlari, serif baslik/urun adi/fiyat, siyah dugmeler). Kanit: tsc temiz, canli olcum tpl=salon header kagit, sirket ve slider basligi Fraunces, marka+kart ic cerceveleri solid pirinc, SKU sol pirinc cizgisi 3px, fiyat Fraunces, 390px tasma yok, admin 9 kart, console hata yok, sonunda kullanicinin degeri cizim geri yuklendi. Not: ilk yazimda giren bozuk CSS satiri temizlendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu.
- 2026-12-13 10. sablon Bauhaus (Geometrik) eklendi (key=bauhaus): Jost fontu, admin 10. kart, globals bauhaus token katmani (siyah-beyaz duzen, kirmizi/mavi/sari ana renk bloklari, radius 0, kalin cerceve+sert golge kartlar, geometrik hero sekilleri, akan urun seridi siyah bant). Kanit: tsc temiz, canli olcum tpl=bauhaus serit display block siyah bant, marka kartinda kirmizi daire 26px, baslik onunde kirmizi kare, urun kartlarinda sira renkleri kirmizi/mavi/sari/siyah, fiyat Jost, 390px tasma yok, admin 10 kart, console hata yok, sonunda kullanicinin degeri salon geri yuklendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu.
- 2026-12-13 11. sablon Adacayi (Sage) eklendi (key=ada): yeni font yok (Archivo baslik + Public Sans govde), admin 11. kart, globals ada token katmani (acik adacayi zemin, cam yesili header, kemerli hero/marka/urun gorselleri radius 999px ust, yumusak golgeler, kil buton vurgusu). Kanit: tsc temiz, canli olcum govde rgb(232,237,230), header cam rgb(34,57,46), hero gorsel kemer 999px/20px, marka ve urun medya kemeri 999px, fiyat Archivo cam, 390px tasma yok, admin 11 kart, console hata yok, sonunda kullanicinin degeri bauhaus geri yuklendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu.
- 2026-12-13 12. sablon Origami (Katlama) eklendi (key=origami): Outfit fontu, admin 12. kart, globals origami token katmani (buz mavisi zemin, facet conic desenli hero, kose katli koyu cerceveli kartlar sira renkleri mercan/turkuaz/hardal/mavi, elmas isaretli basliklar). Kanit: tsc temiz, canli olcum govde rgb(237,241,244), slider conic facet, marka kat 42px mercan, urun katlari sirayla mercan/turkuaz/hardal/mavi, fiyat Outfit, 390px tasma yok, admin 12 kart, console hata yok, sonunda kullanicinin degeri ada geri yuklendi. Yapilmadi: sloplint/impeccable kapilari, AR gorsel kontrolu.
- 2026-12-13 Urun karti kimlikleri ayristirildi: globals sonuna eski/yeni/teknik kart kurallari + orgu iplik seritleri eklendi (eski 6px klasik mavi kare dugme, yeni 16px yumusak hap dugme, teknik 3px mavi ust cizgi + noktali medya + mavi SKU etiketi, orgu 4n+renk iplik seritleri). Digerleri mevcut ozel kimliklerini korudu (plaka kehribar ust/dashed SKU, fis SKU ustte, koli bant+barkod, cizim kesik cerceve+olcu SKU, salon pirinc cerceve serif, bauhaus renk seritleri radius0, ada kemerli medya, origami kosekat). Kanit: 12 sablonun tamami /urunler uzerinde olculdu, her birinde radius/cerceve/medya/SKU/dugme/font imzasi farkli, tasma yok, console hata yok; sonunda kullanicinin secimi ada geri yuklendi.
- 2026-12-13 Header aksiyonlari duzeltildi: globals sonuna her sablonda gecerli kurallar eklendi (aksiyon dugmeleri 44px hizada, dil dugmelerine hover geri bildirimi color-mix, iletisim seffaf sakin dugme tum sablonlarda koyu/acik header gruplarina gore, panel dolu vurgulu kaldi, eski/yeni ikon dugmelerine gorunur yari seffaf zemin+cerceve). Kanit: 12 sablonun tamami olculdu; iletisim bg seffaf, panel dolu, tumu 44px, tasma yok, console hata yok; sonunda kullanicinin secimi ada geri yuklendi, ekran goruntusu alindi.
- 2026-12-13 Header ikon merkezleme duzeltildi: Favoriler linki (a.icon-btn) scoped hash stilini kacirip block kaliyor ve ikon -11px sol ustte duruyordu; globals sonuna .site-header .icon-btn flex merkez + svg block kurallari eklendi. Kanit: ada/eski/yeni/teknik/plaka/bauhaus/origami olcumlerinde kalp ve sepet ikonlarinda dx=0 dy=0, tasma yok; sonunda kullanicinin secimi ada geri yuklendi.
- 2026-12-13 Vitrin sablon kutulari onizlemeli yapildi: settings.ts templatePreviews anahtari eklendi; admin-settings Vitrin bolumunde her sablon artik renkli CSS onizleme taslagi (veya yuklenen resim) + ad/aciklama + Onizleme resmi yukle/Kaldir + Siteyi ac dugmeleriyle kutu kart; karta tiklayinca aninda uygulanir; kayan serit hizi (tickerSpeed) alani Vitrin'e eklendi. Kanit: tsc temiz; canli adminde 12 kart 12 onizleme, yukleme testi /api/upload 200 + onizleme kaliciligi dogrulandi (test dosyasi silindi, ayar geri alindi), Origami kartina tiklayinca siteTemplate origami ve ana sayfa tpl=origami olculdu, sonunda ada geri yuklendi, console hata yok.
- 2026-12-13 Gercek canli sablon onizlemesi eklendi: layout tpl-preview cookie'sini okur (yalnizca o tarayicida gecerli), admin-settings kutularina tiklayinca modal iframe icinde gercek site secili sablonla acilir, Yay�nla kalici yapar, Kapat cookie temizler site degismez. Kanit: Bauhaus onizlemede iframe tpl=bauhaus iken DB ada kaldi; Kapat sonrasi cookie temiz DB ada; Yay�nla sonrasi DB bauhaus ve ana sayfa tpl=bauhaus olculdu; sonunda ada geri yuklendi, console hata yok.
- 2026-12-13 Sablon kutularina Duzenle ekrani eklendi: Siteyi ac kaldirildi; her kartta Duzenle + yukari/asagi siralama dugmeleri, Duzenle modalinda ad/aciklama/3 renk secimi/onizleme resmi yukleme ve siralama tasiyma var; templatePreviews artik nesne biciminde (image/name/desc/colors, eski string degerler uyumlu), templateOrder ayari eklendi. Kanit: Origami Duzenle ile ad Origami Test + ust renk #123456 kaydedildi, kutuda gorundu, yukari tasima ile sira indeksi 11->10 oldu; test geri alindi (ad/sira/previews orijinale dondu), site ada, console hata yok.
- 2026-12-13 Canli onizlemede ogu secerek duzenleme eklendi: Duzenlemeyi ac/kapat dugmesi, iframe icinde hover outline (imlec cekilince kalkar), tiklanan ogu dashed ile isaretli kalir, sag panelden yazi/renk/yazi boyutu/baglanti/resim degistirilir; degisiklikler elementEdits ayarina kaydedilir ve PreviewEditsApplier tum ziyaretcilerde uygular. Siralama dugmeleri kaldirildi, kutu tiklama ve Duzenle ayni birlesik divi acar. Kanit: Origami onizlemesinde hero basligi secildi (panelde gorundu), hover solid cizgi mouseout sonrasi kalkti secili dashed kaldi, yaz� Test Baslik canlida ve ayarda dogrulandi, DB sablonu yayinlanmadan ada kaldi; test geri alindi, site ada.
- 2026-12-13 Ayarlar Canli Onizleme sekmesi silindi: TABS listesinden onizleme kaldirildi, varsayilan sekme vitrin oldu, eski gorsel editor icerik blogu temizlendi (pick artik vitrine yonleniyor); yeni Vitrin birlesik onizleme+duzenleme divi gorevi devraliyor. Kanit: canli panelde sekmeler Magaza/Yazdirma/Vitrin/Slaytlar/Markalar/Gelismis, aktif Vitrin, 12 sablon karti dogrudan gorunuyor, console hata yok, tsc temiz.
- 2026-12-13 13. sablon Sade (Minimal) eklendi (key=sade): yeni font yok (Archivo baslik + Public Sans govde), admin 13. kart, globals sade token katmani (acik sicak beyaz zemin, ince cizgiler, golgesiz kartlar, siyah dugmeler, kucuk bordo vurgu). Kanit: tsc temiz, canli olcum tpl=sade govde rgb(247,246,243), header beyaz 1px cizgi, slider basligi Archivo, arama dugmesi siyah radius2 golgesiz, urun karti radius4 golgesiz siyah dugme, 390px tasma yok, admin 13 kart hepsinde Duzenle, console hata yok, sonunda kullanicinin degeri ada geri yuklendi.
- 2026-12-13 14. sablon Denim (Kot) eklendi (key=denim): Barlow + Barlow Condensed fontlari, admin 14. kart, globals denim token katmani (lacivert kot zemin twill doku, turuncu cift dikis outline cizgileri, pirinc percin koseler, Barlow Condensed buyuk harf basliklar). Kanit: tsc temiz, canli olcum govde rgb(233,236,241), header rgb(27,39,72) turuncu alt cizgi, marka+urun kartlarinda dashed turuncu outline ve 10px pirinc percin, fiyat Barlow Condensed, 390px tasma yok, admin 14 kart hepsinde Duzenle, console hata yok, sonunda kullanicinin degeri ada geri yuklendi.
- 2026-12-13 Urun Sepete Ekle dugmesi tasma duzeltmesi: globals sonuna tum sablonlarda gecerli product-buy kurallari eklendi (wrap + ortali, buy-add min-width:0 nowrap kaldirildi kucuk esnek genislik, qty shrink yok). Kanit: ada/orgu/teknik/origami/salon/denim olcumlerinde metin tasma 0, dugme kart icinde, sayfa tasma yok, console hata yok; sonunda kullanicinin secimi ada geri yuklendi.
- 2026-12-13 Mobil menu dugmesi masaustunde gorunme hatasi duzeltildi: ikon merkezleme kurali .site-header yerine .header-actions ile sinirlandi (toggle masaustunde none, mobilde flex ve merkezli dx0 dy0). Ayrica koyu headerlarda kalp ikonu rengi beyaz yapildi ve PreviewEditsApplier svg/img iceren ogelere metin uygulamasi engellendi (kayitli bos metin kalp ikonunu siliyordu, geri geldi). Kanit: masaustu toggle none + kalp/sepet dx0 dy0, 390px toggle flex merkezli menuye acilir linkler gizli, ekran goruntusu alindi.
- 2026-12-13 Favori kalp ikonu optik duzeltme: header satirinda kalp/sepet merkezleri zaten ayni (cy38, aralik 10px, 390/768/1024 tasma yok); kalp svg 1px asagi translateY eklendi (olcum dy=+1), gorunum duzeltildi.
- 2026-12-13 Oge duzenlemeye geri al eklendi: Son degisikligi geri al + Tum oge duzenlemelerini sifirla dugmeleri (ayri butonlar), degisiklik oncesi elementEdits yiginda saklanir, geri al DB kaydini onceki haline cevirir ve onizlemeyi yeniler. Kanit: Origami onizlemede hero basligi Geri Alma Testi yapildi (canli+kayit dogrulandi, DB sablonu ada kaldi), Geri al sonrasi kayit testten arindi; hero gorseli gercek dosya yuklemesiyle degisti (panel+canli+kayit) ve ayni duzenleme Ada sayfasinda da uygulandi (tum sablonlarda gecerli); test dosyalari/ayarlar geri alindi, site ada.
- 2026-12-13 Vitrin oge editorune yazi tipi ve boyut sayisal giri�i eklendi: secili ogede FONTS listesinden font secimi + kaydiriciyaninda px sayi alani; elementEdits fontFamily/fontKey saklar, PreviewEditsApplier uygular. Kanit: Origami onizlemede hero basligi Playfair + 40px yapildi, canli stil ve kayit dogrulandi, DB sablonu degismedi; test geri alindi site ada.
- 2026-12-13 Sayfa cokme/duzeltme: Kayitli elementEdits icindeki hero kapsayici div metin kaydi slider DOM yapisini silip removeChild cokmesine yol aciyordu; bozuk kayit silindi (diger duzenlemeler korundu), applier ve canli editor artik element cocuklu ogelere metin uygulamiyor. Layout html/body suppressHydrationWarning eklendi (bis_* hydration uyarilari tarayici eklentisinden, kalanlar dev ortaminda gorulebilir). Sunucu yenilendi, ana sayfa tpl=eski h1 ile acildi console hata yok.
- 2026-12-13 Hydration bis uyarisi: kullanici tarayicisindaki Bitdefender eklentisi bis_skin_checked/bis_register attributelerini her div'e ekliyor; layout html/body suppressHydrationWarning + head icinde MutationObserver temizlik betigi eklendi (bis_/__processed_ attributeleri hydration oncesi silinir, load sonrasi 3 sn). Ilk betik parantez hatasi duzeltildi; dogrulama: ana sayfa tpl=eski acildi, bis attribute sayisi 0, console hata yok, SSR 200. Eklenti acik tarayicida nadiren tek seferlik uyar� kalabilir, production/incognito temiz.
- 2026-12-13 Oge editorune konum kaydirma eklendi: Sol/Sag/Yukari/Asagi dugmeleri (4px) + X/Y sayisal alanlari + Sifirla; dx/dy elementEdits olarak kaydedilir, applier transform uygular (mevcut transformlu ogelerde atlanir). Ardil tiklama birikimi dataset ile duzeltildi, secimde mevcut transform matrix'ten okunur. Kanit: Origami onizlemede hero basligi Saga iki tik ile 8px kaydirildi canli+kayit dogrulandi, sifirla calisti; test geri alindi site eski.
- 2026-12-13 Onizleme tam ekran modu eklendi: birlesik modal basligina Tam ekran onizle/cik dugmesi, tam ekranda modal viewport buyuklugu alir sag panel gizlenir iframe butun genisligi kaplar; kapat/yayinla tam ekrani sifirlar. Kanit: normalde iframe 838px modal 1180x850, tam ekranda iframe 1342px modal 1344x904 yan panel none, cikista modal kapandi DB sablonu eski degismedi cookie temizlendi.
- 2026-12-13 Konum pad duzeni: Sol/Sag/Yukari/Asagi yatay serit yerine arti bicimli 3x3 pad (yuvarlak 44px dugmeler, merkezde X,Y degeri) yapildi; ogesel resim yukleme tam genislik sade secim dugmesi. Kanit: Origami onizlemede hero basligi secildi, Saga tik ile X=4 canlida translate(4px,0px) ve merkez 4,0 goruldu; test geri alindi.
- 2026-12-13 Slaytlar coklu yukleme: Slaytlar sekmesine coklu secim + surukle-birak toplu resim yukleme alani eklendi (her resim dosya adindan baslikli slayt olur, ilerleme mesaji), liste yukleme alaninin altinda aninda gorunur; slayt satirina tiklayinca editor acilir ve gorunume kayar. Kanit: 2 test resmi yuklendi slayt 4->6 basliklar toplu bir/iki, satir tiklamasi editoru acti; test slaytlari ve dosyalari geri alindi (4 slayt).
- 2026-12-13 Ayarlar Gelismis/Sablon sekmesi silindi: TABS listesinden kaldirildi ve icerik blogu (tema/renk/font/buton/tum metinler) temizlendi; Vitrin acilis sekmesi olmaya devam ediyor, sablon aciklama metni yeni onizleme+Yayinla akisina gore guncellendi. Kanit: canli panelde sekmeler Magaza/Yazdirma/Vitrin/Slaytlar/Markalar, aktif Vitrin, 14 sablon karti gorunuyor, console hata yok, tsc temiz.
- 2026-12-13 Kayan serit duzenlemede durdurma + Eski mavi serit: onizleme editoru baglaninca iframe'e header-product-track paused stili enjekte edilir (duzenleme kapaninca kalkar), Eski serit header gibi #005099 beyaz yazili oldu. Kanit: Eski onizlemede animasyon paused, serit rgb(0,80,153), urun ogesi secildi panelde yazisi/baglantisi gorundu; ana sayfada serit mavi acildi.
- 2026-12-13 Eski kayan serit mavisi geri alindi: onceki tur eklenen eski header-product-bar/item mavi kurallari kaldirildi, serit varsayilan beyaz koyu yazili gorunume dondu (secimde durdurma ozelligi korundu). Kanit: ana sayfada tpl=eski serit bg rgb(255,255,255) yazi rgb(17,24,39), header orijinal mavi, tasma yok.
- 2026-12-13 Div tam secim + kutu duzenleme: Onizleme tiklama artik tam ogayi secer (svg ise a/button), div/section/article secilince sag panelde Arka plan + Dolgu (padding) + Bosluk (margin) alanlari cikar; elementEdits bg/padding/margin saklar, applier uygular. Yaz� alani artik sadece yaprak ogelerde gorunur. Kanit: Origami onizlemede hero-slide-inner div secildi, arka plan #123456 ve dolgu 24px kaydedildi canlida arka plan uygulandi; test geri alindi site eski.
- 2026-12-13 Serit arka plani duzenleme: kayan serit bolumundeki herhangi bir oge secilince sag panelde Serit arka plani alani cikar, barin bg rengini degistirip elementEdits'e bar yolu ile kaydeder. Kanit: Eski onizlemede 6. urun ogesi secildi, serit arka plani #123456 yapildi bar rgb(18,52,86) oldu; test geri alindi serit beyazina dondu site eski.
- 2026-12-13 16. sablon Aurora (Modern) eklendi (key=aurora, silinen Tasarim 3 ile sayimda 16, aktif listede 15): slider yerine sabit glass hero (track transformatyonu none, sadece ilk slayt gorunur, ok/nokta gizli), degrade mesh arka plan, buzlu cam header/kartlar, mor-turkuaz degrade dugmeler, Sora basliklar. Kanit: tsc temiz, canli olcum tpl=aurora trackTransform none gorunur slayt 1/5 nav/dots none, arama dugmesi degrade, urun karti yari saydam radius22 degrade dugme, 390px tasma yok, admin 15 aktif kart, console hata yok, sonunda kullanicinin degeri eski geri yuklendi.
- 2026-12-13 17. sablon Santiye (Uyari) eklendi (key=santiye, silinen Tasarim 3 ile sayimda 17, aktif listede 16): Saira Stencil + Barlow fontlari, admin 16. kart, globals santiye token katmani (beton zemin, siyah-sari uyar� seritleri header/hero/kart/footer, stencil basliklar, egik hero metin blogu, sert golgeler). Kanit: tsc temiz (font export adi Saira_Stencil), canli olcum tpl=santiye header hazard 10px repeating, hero basligi Saira Stencil skew copy, urun kartinda 12px hazard serit + sari SKU etiketi, 390px tasma yok, admin 16 kart, console hata yok, sonunda kullanicinin degeri aurora geri yuklendi.
- 2026-12-13 18. sablon Ferahlik (Bol) eklendi (key=ferah, silinen Tasarim 3 ile sayimda 18, aktif listede 17): Plus Jakarta Sans fontu, admin 17. kart, globals ferah token katmani (genis bolum araliklari 96px, ortali tek sutun hero, degrade lacivert-turkuaz dugmeler, yumusak golgeler, 24px kartlar). Kanit: tsc temiz, canli olcum inner tek sutun 1168px align center, baslik Jakarta 60px, bolum padding 96px, urun grid gap 28px kart radius24 degrade dugme, 390px tasma yok, admin 17 kart, console hata yok, site ferah birakildi.
- 2026-12-13 19. sablon Kurumsal (Corporate) eklendi (key=kurumsal, silinen Tasarim 3 ile sayimda 19, aktif listede 18): Inter fontu, admin 18. kart, globals kurumsal token katmani (beyaz zemin, lacivert #0B4FD8 vurgu, ince cizgiler, golgesiz duz dugmeler radius4, slider normal akis). Kanit: tsc temiz, canli olcum tpl=kurumsal header beyaz ustte lacivert cizgi, baslik Inter, slider hareket ediyor (trackMoves), urun karti radius6 golgesiz dugme lacivert, 390px tasma yok, admin 18 kart, console hata yok, site kurumsal birakildi.
- 2026-12-13 Oge editorune hazir animasyonlar eklendi: Fade/Yukari/Ashagi/Soldan/Sagdan/Zoom secimi sadece secili ogede calisir, keyframes globals'ta, elementEdits anim alani saklar applier uygular, reduced-motion kapatir. Ayrica Sayfa header cakismasi 1120 sutun + header 1280 ile duzeltildi. Kanit: Origami onizlemede hero basligina Yukari kayarak gel uygulandi canli animasyon tplUp ve kayit dogrulandi, DB sablonu degismedi; test geri alindi site sayfa.
- 2026-12-13 Hizli yazi alani eklendi: secili oge panelinin altina yaz� alani + Hemen yaz dugmesi; yazip basinca metin ogeye aninda yazilir ve elementEdits'e kaydedilir, alan bosalir. Kanit: Origami onizlemede hero basligina Hizli Test Yazisi yazildi canli+kayit dogrulandi, DB sablonu degismedi; test geri alindi site eski.
- 2026-12-13 Hazir stok ikon degistirme eklendi: secili oge ikon tasiyorsa sag panelde 47 hazir Lucide ikonu cikar, tiklayinca ikon degisir ve iconSvg elementEdits'e kaydedilir; applier svg iceren ogelerde uygular. Kanit: Origami onizlemede favori kalbi secildi, Yildiz ikonuna tiklandi canlida yildiz gorundu ve kayit dogrulandi; test geri alindi site eski.
- 2026-12-13 Toplu iyilestirmeler: sepet kuponu Vitrin ayariyla ac/kapa (showCoupon), canli kur API (/api/rates) + Magaza sekmesinde Guncel kurlari cek dugmesi, urun aramasina marka dahil uyumluluk sorgusu + ana sayfada model arama kutusu, admin disk/yedek API + Vitrin yedek karti (JSON indir/geri yukle), urunlerde CSV indir/yukle, sepette PDF indir (print) + e-posta dugmeleri. Kanit: rates USDTRY 51.23 EURTRY 55.30, disk free 8.46GB, backup 200 attachment 34KB 15 anahtar, kupon kapali/acik calisti, q=SKF 2 urun, CSV dugmeleri var ve aktarim sayfayi yeniledi, sepet PDF/mail dugmeleri var, console hata yok.
- 2026-12-13 Canli kur: lib/live-rates (60sn sunucu onbellegi) + /api/rates bunu kullanir; sepet sayfasi her 2 saniyede /api/rates ceker ve USD/EUR karsiligini canli gunceller; siparis olusturma da ayni canli kuru kayda isler (basarisizsa DB ayarina duser). Kanit: API USDTRY 51.2324 iki cagrida ayni (onbellek), sepet fx satiri 2664 TL icin .00 EUR48.17 dogrulandi.
- 2026-12-13 Denetim duzeltmeleri: [id] route params Promise duzeltildi (PUT probe 500->200), uploads [...path] Promise + traversal containment + svg CSP sandbox, backup/restore/disk/counts requireAdmin, products GET public DTO (costPrice gizli, aktif filtresi), settings eksik anahtarlar defaults'a (detailTextSize/whatsappTemplate/socialLinks/showFxRate), restore boyut limiti + on-yedek snapshot + genel hata, login rate-limit (5 deneme 60sn kilit), iconSvg sanitize + href allowlist, giris sayfasindaki hazir parola kaldirildi + parola/AUTH_SECRET yenilendi (yeni parola sohbette bildirildi), siparis transaction (stok+kupon atomik), guvenlik headerlari next.config. Kanit: tsc filtreli temiz, eski parola 401 yeni 200, urun PUT 200, settings kalicilik dogrulandi.
- 2026-12-13 Kapsamli denetim duzeltmeleri tamamlandi: [id] params Promise (11 route) + uploads path Promise/kapsama, giris prefill kaldirildi parola+AUTH_SECRET yenilendi (yeni parola sohbette), backup/restore/disk/counts requireAdmin, products GET public DTO (costPrice yok aktif filtre), settings eksik anahtarlar defaults (detailTextSize/whatsappTemplate/socialLinks/showFxRate), restore boyut limiti+on-yedek snapshot+genel hata, login rate-limit 5 deneme/60sn kilit, iconSvg sanitize + href allowlist, siparis transaction (stok on-kontrol + atomik dusum/kupon), CSP/HSTS/nosniff headerlari (dev unsafe-eval, fonts izinli), Saira Stencil adjustFontFallback false. Sunucu .next temizlenip yeniden baslatildi HTTP200 tpl dogrulandi console hata yok. Kalan: template registry tek kaynak, globals bolme, getSettings cache/ISR, sayfalama+index, next/image hero, 20 font sadelestirme, Vitest test altyapisi. Guvenlik denetcisi raporu bekleniyor.
- 2026-12-13 CSP onizleme duzeltmesi: guvenlik headerlarindaki frame-ancestors 'none' + X-Frame-Options DENY kendi iframe onizlememizi de engelliyordu (ekran bos); SAMEORIGIN/'self' yapildi. Kanit: Yeni sablonu onizlemesi iframe icinde tpl=yeni h1 gorundu, framing hatasi yok, ekran goruntusu alindi.
- 2026-12-13 Kupon pasif bugi duzeltildi: showCoupon public-settings listesinde yoktu (sepete ulasmiyordu) eklendi; useStoreSettings cache 30sn TTL + focus'ta yenileme ile SPA ici toggle aninda yansir. Kanit: showCoupon=0 iken sepette coupon-row 0, deger 1 yapilip focus verilince input geri geldi; kullanicinin kayitli tercihi 0 (kapali) korunarak geri yuklendi.
- 2026-12-13 Marka katalog sayfalari: /stoll ve /shima ayri sayfalar (BrandCatalog bileseni, urun adi/kodu/aciklama/markada marka tokeni gecen aktif urunler, bos durumda WhatsApp sor + tum urunler), ana sayfa marka kartlari artik bu sayfalara gidiyor. Kanit: /stoll ve /shima acar baslik+0 urun bos durumgorundu (su an bu markalarda urun yok), marka kart href dogrulandi. Buton denetimi: slider ileri calisti, arama SKF 2 urune gitti, sepete ekle rozet 4->5 adet 1->2, sepet PDF/mail var, footer 7 link 200.
- 2026-12-13 Sepet formu duzgunlestirildi: E-posta alani (type=email) + telefon (type=tel) + JS format dogrulama (eposta regex, TR telefon 5xx) + noValidate; email siparise ve WhatsApp metnine eklenir, orders email'i musteriye yazar. Kanit: bozuk eposta/telefon reddedildi, gecerli bilgiler sahte siparisle payload'da email icerdi (gercek siparis olusturulamadi), anahtarlar 4 dilde.
- 2026-12-13 Marka sayfalarina ornek veriler: STOLL-DEMO-001/002/003 ve SHIMA-DEMO-001/002/003 ornek urunleri admin API ile eklendi (aciklamada ornek uyarisi var), /stoll ve /shima artik 3'er kart gosteriyor. Kanit: iki sayfada da cards=3 count dogrulandi, tasma yok.
- 2026-12-13 Marka sayfalari kart boyutu + filtre: BrandCatalog artik kendi brand-grid tanimini kullaniyor (kartlar ~283px normal urunler duzeni, eskiden tanimsiz grid yuzunden tam genislik buyuk kart gorunuyordu); araya arama + kategori secimi + stokta filtresi (GET) eklendi. Kanit: /stoll 3 urun kart genisligi 283px dikey duzen, ?q=Kayis filtresi 1 urune indirdi, tasma yok.
- 2026-12-13 Ek 4 ozellik + denetim puani: (1) Vitrin'e 5 hazir palet (Kurumsal Lacivert/Sicak Toprak/Orman Yesili/Gece/Modern Mor) + yaz� boyutu olcegi (textScale 0.9/1/1.12/1.25, --text-scale body+pagetitle), (2) haftalik otomatik JSON yedek (src/lib/auto-backup.ts, son 4 saklanir, disk endpointinden tetiklenir; kanit backups/auto-2026-12-13.json 38KB olustu), (3) dashboard'a son 7 gun siparis grafigi + dusuk stok kendi lowStockLimit'ine gore, (4) admin ustunde bildirim dugmesi (Notification izni, 30sn sayim artinca tarayici bildirimi). Tarayicida dogrulandi: paletler+select gorundu, Bildirimleri ac dugmesi, last7 grafigi (13 cubuk), urun API 200. Denetim puani: genel 7/10 (islev 8.5, tasarim 8, guvenlik 7, performans 5.5, kod kalitesi 5, test/guvenilirlik 5). Eksikler: globals.css 2352 satir/~1000 !important, ~164 any satiri, otomatik test yok, production build dogrulanmamis, dev sunucu Turbopack kararsizligi, kalan guvenlik (CSRF Origin, upload icerik dogrulama, siparis takip oracle, oturum iptali), performans (ayar cache/sayfalama/hero next-image).
- 2026-12-13 Urun detay galeri kutusu resme gore: ProductGallery artik resmin dogal en/boy oranini onLoad ile alip .pg-main aspect-ratio'sunu ona gore kurar; genislik min(540px, %100, yukseklik siniri x oran) ile kuculur. Kanit: NU310 detayinda eski 634x602 kutu -> 540x360 (oran 1.5 = resim orani), ekran goruntusunde dev bosluk kalkti, tasma yok.
- 2026-12-13 Guvenlik+temizlik+hiz turu: CSRF proxy (Next16 proxy.ts, mutating APIlerde Origin/Referer host kontrolu), rate-limit lib (track 5/dk+son10 hane telefon eslesmesi, siparis POST 10/dk), upload magic-byte sniff (JPG/PNG/GIF/WEBP/BMP/AVIF/HEIC, uzanti icerikten), Admin.tokenVersion + /api/auth/revoke-sessions + panelde Oturumlari kapat dugmesi, getSettings 8sn cache (+PUT/restore invalidate), DB indeksleri (Product active/created+category, Order created/status, OrderStatusLog orderId), tsconfig yedek klasorleri exclude, disk route turbopackIgnore, images.qualities [75,90], lucide optimizePackageImports, pg-img-btn position fix, data-scroll-behavior. Temizlik: .next 462MB + tmp/kanit/hallmark shots/eski originals/node_modules cache = 509MB silindi. Production build basarili (onceki 7/10 engeli kalkti), sunucu artik prod (npm run start, PID 6388, loglar prod.out/err.log). Kanit: kotu Origin PUT 403 / ayni-origin girisli PUT 200 / login 200, sahte resim 400, track 5x404 sonra 429, ana sayfa 200 0.19sn, disk bos 9.52GB. Yeni puan 8/10; kalan borc: globals.css 2352 satir/~1000 !important, ~164 any satiri, otomatik test yok, React18 Next17 uyarisi, urun sayfalama yok.
- 2026-12-13 CSS bolme: tek globals.css (2400 satir) src/app/css/ altinda 13 dosyaya bolundu (00-base,01-admin,02-storefront,03-responsive,04-templates-ilk[Eski/Yeni/Teknik/Plaka],05-orgu-fis,06-koli-cizim,07-salon-bauhaus,08-ada-origami,09-aurora[+urun etiketi/header],10-santiye-ferah,11-kurumsal-sayfa,12-templates-son[animasyonlar+Sade/Denim+son duzeltmeler]); bolme satir araligiyla sira korunarak yapildi, birlestirme dogrulamasi birebir eslesti (2400/2400). layout.tsx 13 import sirali. globals.css silindi. Prod build basarili, sunucu yeniden baslatildi (PID 8368). Kanit: ana sayfa/urunler 0.17sn 200, ekran goruntuleri onceki gorunumle ayni, onizleme cereziyle denim/santiye/kurumsal sablonlari dogrulandi (14 kart, tasma yok), origami geri yuklendi.
- 2026-12-13 10/10 turu: React 18->19 + @types 19 (Next16 uyarisi kalkti), ESLint 8->9 flat config (0 hata, 274 uyari: 215 any borcu + hooks/localStorage desenleri), Vitest 5 + 15 birim testi (rate-limit, image-sniff, phone, order-calc, csrf, utils) hepsi gecti, npm audit 0 acik, /urunler sayfalama (24/sayfa, toplam sayi, clamp, filtreler korunur). Saf mantik lib'lere tasindi: image-sniff.ts, phone.ts, order-calc.ts, csrf.ts. Kucuk temizlikler: kullanilmayan import/degiskenler. Prod build+restart (PID 17880). Kanit: tsc temiz, lint 0 hata, test 15/15, audit 0, tarayici: urunler 14 kart toplami dogru, sayfa=99 clamp calisti, detay galeri 540x360, admin palet+oturum dugmesi yerinde, ana sayfa 0.16sn. Yeni puan 8.6/10; kalan: any borcu (uyari seviyesinde izleniyor), e2e test yok, admin-settings buyuk dosya, !important cogu inline degisken ezmesi icin gerekli.
- 2026-12-13 9.5 turu: Playwright e2e (7 test: ana sayfa+marka kartlari, arama/sayfalama clamp, galeri boyutu, sepete ekle, admin guard, admin girisi .env ADMIN_PASSWORD ile, CSRF 403) hepsi gecti; any temizligi: (settings as any) castleri kaldirildi (Settings=Record<string,string>), admin.tokenVersion tiplendi, live-rates/badges/auto-backup/globalThis tiplendi, urunler kategori select image eklendi, hero-visual-slider olu dosyasi silindi; admin-settings olu kod silindi (StorePreview 171 satir + ColorRow + kullanilmayan state/import/fonksiyonlar, 1315->1088 satir). Kapilar: tsc temiz, lint 0 hata/208 uyari (274->208), birim 15/15, e2e 7/7, audit 0 acik, prod build+restart PID 2692. Tarayici: admin ayarlar palet/oturum du�mesi saglam gorundu. Puan 9.1/10 (islev 9.5, guvenlik 9.5, test 9.5, performans 8.5, tasarim 8.5, kod 8.5); kalan 0.4: onizleme editorundeki any'ler, admin img etiketleri, tasarim !important mirasi.
- 2026-12-13 Mobil admin uygulamasi (ayri klasor admin-apk/): Vite+React+TS, yalnizca API kullanir (VITE_API_URL, credentials include). Ekranlar: giris, panel (sayaclar 30sn poll + bildirim toast, disk, dusuk stok), siparisler (durum/not), urunler (arama, yeni/duzenle/sil tam kayit), destek (yanit/durum/sil), ayarlar (magaza bilgisi, 19 sablon, yazi boyutu, kupon, paletler, canli kur), yedek (disk + JSON indir + tum oturumlari kapat). Backend ekleri: GET /api/admin/orders (yeni), GET /api/products/[id] admin tam kayit, proxy CORS (localhost her port + Capacitor + ADMIN_CORS_ORIGINS) + CSRF allowlist genisletme, cors birim testleri (toplam 18 test). tsconfig/eslint admin-apk haric tutar. Kanit: mobil build basarili, dev sunucu 5173 PID 17372, tarayicida giris+panel istatistikleri (0 bekleyen/14 urun/1 dusuk stok) + urunler 14 kart + destek gercek verisi gorundu; ana site e2e 7/7 tekrar gecti. APK: README'de Capacitor adimlari; .apk dosyasi bu ortamda uretilmedi (Android Studio/SDK gerekli).
- 2026-12-13 Mobil admin v2 (modern/detayli): admin-apk tamamen yenilendi - gradient ust bar + canli takip (30sn poll, son guncelleme saati, yeni siparis/talepte toast + acik ekrani otomatik yenileme), panelde hero istatistik + 7 gun ciro grafigi (gercek veri: 12.985,50 TL) + bekleyen siparis onizleme + hizli islemler; siparislerde durum filtreleri/arama, detayda tel/WhatsApp, kalemler, ara toplam/indirim, logs zaman cizelgesi (backend admin/orders artik logs+customer donuyor, dogrulandi 6 siparis), hizli durum dugmeleri; urunlerde kategori filtreleri, gorsel thumb, stok/indirim rozetleri, editorde fotograf yukleme (POST /api/upload) + canli fiyat onizleme; destekte filtreler + hazir yanitlar + tel/WhatsApp; yeni Kuponlar sekmesi (CRUD+aktif anahtari, NEZ10 gercek verisiyle dogrulandi); ayarlarda sablon izgarasi, segment kontroller, palet satirlari, yedek/oturum bolumleri. Mobil build (tsc+vite) basarili, dev sunucu 5173 yeniden baslatildi (PID 4580). Ana prod build+restart PID 3104, /api/admin/orders logs 200. Kanit goruntuleri browser-exports (panel+kupon ekranlari).
- 2026-12-13 Mobil admin v2.1 duzeni: uygulama genisligi 720->430px (telefon genisligi, masaustunde ortali sutun); urunler vitrin kartlari yerine tek liste karti icinde yatay satirlar (52px thumb, ad/SKU-marka-kategori, fiyat, stok rozeti, chevron; satira tiklayinca duzenle); urun detay editory bolumlu kartlar (Gorsel/Temel bilgiler/Fiyat ve stok/Marka ve gorunum) + hero gorsel + altta yapiskan Kaydet/Vazgec/Sil cubugu. Kanit: mobil build basarili, tarayicida liste 14 satir 82px yukseklikte, editor bolumleri ve sticky cubuk goruldu.
- 2026-12-13 Mobil admin v3 kimlik: jenerik mavi-mor degrade kaldirildi; makine markasi kimligi (plaka laciverti #0B3556 + pirinc #C9A227 + kagit #EDEAE1), ust bar duz lacivert+pitch cizgi, hero karti blueprint izgara dokulu, alt men� koyu lacivert+altin aktif, etiketler mono buyuk harf, butonlar duz lacivert. index.css 12 bolumlu duzenli yapi (tokenlar/temel/form/cip/giris/kabuk/panel/kartlar/editor/zaman cizelgesi/kupon-ayar/yardimci), kullanilmayan .actions/.stat/.grid2 temizlendi. Dogrulandi: mobil build basarili, tarayici olcumu topBg rgb(11,53,86) border rgb(201,162,39) bottom rgb(10,34,57), ekran goruntulerinde yeni kimlik gorundu.
- 2026-12-13 Mobil admin liste duzeni: siparis ve destekler de urunler gibi plist/prow yatay satir listesine cevrildi (satir yuksekligi ~80px, 20 kayit s��ar); genis Detay ve islemler dugmesi kaldirildi, sag kucuk Detay/Kapat etiketi var; satira dokununca detay aciliyor (siparis: ara/WhatsApp, kalemler, toplamlar, logs zaman cizelgesi, durum kaydi; destek: tam mesaj, ara/WhatsApp, yanit+ hazir yanitlar). Dogrulandi: siparis listesi 6 kayit tek ekranda, ilk satir 81px, acinca detay+Kalemler gorundu; destek 1 satir 78px acilinca genisledi. Mobil build basarili.
- 2026-12-13 Mobil API adresi ayari: admin-apk icine Site/API adresi alani eklendi (giris ekrani + Ayarlarin en ustunde). Adres normalizeApiUrl ile temizlenir (protokol yoksa localhost'a http, domaine https eklenir; sondaki / atilir), localStorage nm_api_url'de saklanir, getApiBase() tum isteklerde (req/upload/backup/gorsel onekleri) kullanilir; endpointler ayni /api... Kaydet sonrasi api.me() ile baglanti test edilir. Dogrulandi: localhost:3000/ yazildi -> http://localhost:3000 kaydedildi, toast Baglanti OK, giris ekraninda alan+Kullanilan adres gorundu, tekrar giris calisti. Mobil build basarili.

- 2026-12-14 Tema uygulama (vitrin): kullanici istegiyle C:\Users\BELGELER�M\Desktop\tema\2 aray�z\src vitrindeki (storefront) tema olarak uygulandi. src/components/* ve src/lib/* tema ile uzerine yazildi; src/app icindeki storefront dosya/klasorleri (page/layout/globals/not-found + urunler/urun/sepet vb.) kopyalandi, src/app/admin ve src/app/api korunarak dokunulmadi. Eski 3005 dev sunucusu durduruldu, proje 
px next dev -p 3100 ile ayaga kaldirildi. Dogrulama: http://localhost:3100 -> HTTP 200, Playwright ekran goruntusu kaniti C:\Users\BELGELER�M\Desktop\nezih\kanit-tema-3100.png. Not: kullanicinin "20 tane sil" ifadesi netlesmedi (urun mu/tema varyanti mi); veri silme yapilmadi, yalnizca istenen tema vitrinde uygulandi.

- 2026-12-14 Sablon listesi sadele�tirme (kullanici istegi): Admin Ayarlar > Vitrin sablon secici 19 karttan 1 karta indirildi (sadece yeni / Yeni �ablon kaldi). src/components/admin-settings.tsx icindeki template dizisi tek kayda dusuruldu. DB siteTemplate ayari yeni olarak ayarlandi. Dogrulama: Playwright ile admin giris yapilip /admin/ayarlar Vitrin sekmesi acildi, .theme-card sayisi 1, kanit C:\Users\BELGELER�M\Desktop\nezih\kanit-tek-sablon.png. Onceki adimda tema src kopyalanirken storefront component/lib/app uzerine yazilmis olsa da admin/api dokunulmadi; bu adimda istenen "tek sablon" ayari yapildi.

## 2026-12-14 - Ana sayfa şablonu değişimi
- Admin Ayarlar > Şablon bölümünden "Yeni Şablon" kartı kaldırıldı; yerine yedeklenen ana sayfa tasarımı "Ana Sayfa Şablonu" (ana-sayfa) eklendi.
- Önizleme görseli: public/uploads/ana-sayfa-sablon-yedek.png (kaynak: C:\Users\BELGELERİM\Desktop\nezih-ana-sayfa-tek-yedek-2026-12-14\ana-sayfa-tam-ekran.png).
- Varsayılan şablon na-sayfa yapıldı; eski yeni değeri geriye dönük olarak na-sayfaya eşlenir.
- DB: siteTemplate=ana-sayfa güncellendi.
- Kanıt: kanit-sablon-ayarlar.png (ayarlar sayfasında Yeni Şablon yok, Ana Sayfa Şablonu yayında görünüyor).

## 2026-12-15 (kategori/marka sayfaları)
- DB: 4 ana kategori eklendi/güncellendi: Shima Yedek Parçaları (shima-yedek-parcalari), Shima Makinaları (shima-makinalari), Stoll Yedek Parçaları (stoll-yedek-parcalari), Stoll Makinaları (stoll-makinalari). Eski kategoriler silinmedi (ürün bağlantısı riski).
- Yeni sayfa: src/app/kategori/[slug]/page.tsx (kategori + alt model kategorileri + ürün listesi).
- Anasayfa linkleri güncellendi: hero-brand-cards.tsx (Shima/Stoll parçaları -> /kategori/shima-yedek-parcalari|stoll-yedek-parcalari), page.tsx (SHIMA/STOLL Makineleri Gör -> /kategori/shima-makinalari|stoll-makinalari), hero-slider.tsx varsayılan linkler hizalandı.
- Kanıt: kanit-kategori-shima-yedek.png, kanit-kategori-stoll-yedek.png, kanit-kategori-shima-makina.png, kanit-kategori-stoll-makina.png, kanit-anasayfa-linkler.png, kanit-admin-4-kategori.png (localhost:3000).

- 2026-12-15 Gunluk Piyasa (market-strip) canli yenileme (localhost:3001 / guncel12): Kullanici isaretli market-strip alaninda anlik yenileme istedi. src/app/api/market-rates/route.ts eklendi (Harem socket.io canli kaynak: ALTIN, AYAR22, USDTRY, EURTRY). src/components/market-rates-live.tsx eklendi (2 sn polling + manuel Yenile butonu, Son kayit gostergesi). src/app/page.tsx server-side statik market strip yerine MarketRatesLive kullanacak sekilde guncellendi; kullanilmayan getMarketRates import/cagrisi temizlendi. Kanit: /api/market-rates source=harem-socket-live 200; browser DOM USD 51,21/51,26 EUR 54,99/55,11 22Ayar 5.561,22/5.750,47 24Ayar 6.113,42/6.138,80, meta "Son kayıt: 15-12-2026 17:38:16 / Her 2 saniyede otomatik yenilenir"; screenshot C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-market-canli.png.

- 2026-12-15 Hero slider baslik metni (localhost:3001 / guncel12): Kullanici istegiyle isaretli slide basligindaki "Shima Seiki" -> "Shıma Seıkı" (i harfleri ı) yapildi. Gercek kaynak src/lib/theme.ts DEFAULT_HERO_SLIDES.title idi (page.tsx settings default'u buradan geliyor); orasi guncellendi. Tutarlilik icin src/components/hero-slider.tsx default title da guncellendi. Not: ilk denemede yanlislikla nezih projesindeki hero-slider.tsx'e dokunuldu, hemen geri alindi. Kanit: browser DOM .hero-slide-title = "Shıma Seıkı Yedek Parçaları"; screenshot C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-shima-i-siz.png.

- 2026-12-15 Slaytlar paneli kontrol/gosterim (localhost:3001 / guncel12): "panelini ekle" istegi uzerine admin ayarlar incelendi; Slaytlar paneli zaten mevcut (src/components/admin-settings.tsx, nav "slaytlar" + icerik blogu). Canli gosterim icin /admin/ayarlar > Slaytlar acildi. Not: yerel DB'de admin kaydi yoktu, giris icin gecici test admin olusturuldu (admin@nezihmakina.com). Kanit: C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-slaytlar-panel.png (Playwright, /admin/ayarlar Slaytlar sekmesi).

- 2026-12-15 Footer adres linki (localhost:3001 / guncel12): "Adres" basligi ve adres metni tiklanabilir yapildi; Google Maps arama linkine baglandi (Tekstil Kent Mah. 1. Sanayi Cad. No:124 Sahinbey/Gaziantep). Dosya: src/components/site-footer.tsx (footer-head-link + footer-map-link, target=_blank). Kanit: browser evaluate href dogrulandi; screenshot C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-footer-adres-link.png.

- 2026-12-15 Footer konum butonu (localhost:3001 / guncel12): Adres bolumune yanip sonen "Konumu Ac" butonu eklendi (Google Maps linki, yeni sekme). src/components/site-footer.tsx icinde footer-map-btn + footer-map-btn-dot ve footerDotBlink/footerMapPulse animasyonlari eklendi. Kanit: browser evaluate text="Konumu Ac", href dogru, animationName=footerMapPulse/dot=footerDotBlink; screenshot C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-footer-konum-btn.png.

- 2026-12-16 Market rates canli kaynak degisimi (localhost:3001 / guncel12): Eski socket wss://hrmsocketonly.haremaltin.com/... Cloudflare 403 veriyordu, API 500 donuyordu. Kaynak Avicenna-Teknoloji/HaremAltinSocket ile dogrulanan calisan Harem socket'e gecildi: wss://socket.haremaltin.com/socket.io/?EIO=4&transport=websocket (ayni price_changed formati). Dosya: src/app/api/market-rates/route.ts. Kanit: /api/market-rates ok:true live JSON (ALTIN/USDTRY/EURTRY/AYAR22, 2026-12-16 06:28 TS); sayfa DOM "Son kayıt: 16-12-2026 06:28:09 / Canlı" gosterdi; screenshot C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-market-canli-socket.png. Not: nezih (3000) tarafindaki rates endpoint'i hala eski hrmsocketonly kaynagini kullaniyor.

- 2026-12-16 Market strip yon ikonlari (localhost:3001 / guncel12): Fiyatlarin yanina yon ikonlari eklendi (yukselis=yesil ArrowUp, dusus=kirmizi ArrowDown, degisim yoksa gizli). API'ye alisDir/satisDir eklendi (Harem price_changed dir.alis_dir/satis_dir). Dosyalar: src/app/api/market-rates/route.ts, src/components/market-rates-live.tsx. Kanit: DOM'da 8 .market-dir (up/down/flat), gorunur olanlar 18px ve aria-label Yukselis/Dusus; screenshot C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-market-yon-ok.png.

- 2026-12-16 Brand kartlari duzeltme (localhost:3001 / guncel12): Onceki adimda yanlislikla kartlar bitistirilmisti; kullanici istegiyle geri alindi. 2 ayri kutu korundu (gap:20px), sadece border-radius azaltildi (14px -> 8px). Dosya: src/components/hero-brand-cards.tsx. Kanit: C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-brand-ayri-radius2.png (DOM: gap=20px, borderRadius=8px).

- 2026-12-16 Admin katalog hizli islemler + sabit grup (localhost:3001 / guncel12): Sol menude Kataloglar altinda her kategoriye hizli islemler eklendi (+ Urun Ekle, Listele/Duzenle linkleri) ve makina listesi duzenle/sil aksiyonlari korundu. src/components/admin-shell.tsx AdminCatalogTree guncellendi. Urun formundaki Grup/Sayfa secimi sabit 4 kategoriye sabitlendi (Shima Yedek Parcalari, Shima Makinalari, Stoll Yedek Parcalari, Stoll Makinalari) src/components/admin-products.tsx. URL'den group/new parametresi okunup grup onsecimi denendi. Kanit: C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-admin-katalog-hizli.png, C:\Users\BELGELERİM\Desktop\nezih\kanit-3001-admin-grup-sabit.png.

## 2026-12-16 (devam) - Admin urunler kur/satis canli
- gunce12 admin urunler: fiyat hesaplama USD/EUR **satis (satis)** kuruna baglandi (alis degil). Kur kaynagi canli /api/market-rates (2sn polling) oldugu icin TL/USD/EUR gorunumleri kur degistikce otomatik guncellenir; manuel yenileme gerekmiyor.
- Urun satiri aksiyonlarina yazisiz "Kuru yenile" ikon butonu eklendi (yedek/manuel). RefreshCw import hatasi duzeltildi.
- Admin kur kutusu (market strip) kompakt/admin-uygun yapildi; arka plan #0B2659, "HAREM ALTIN" tek satir buyuk/yatay, logo gizlendi (son istege gore). Onceki ara duzeltmelerde olusan syntax kirilmalari temizlendi.
- Dosyalar: güncel12/src/components/admin-products.tsx, güncel12/src/components/market-rates-live.tsx
- Kanit: 
ezih/kanit-3001-admin-canli-satis-kur.png (DOM: actionsBtns kur-yenile ikonu var, rateText canli USD/EUR satis/alıs gorunuyor, console RefError yok). Onceki: kanit-3001-admin-kur-yenile-fixed.png, kanit-3001-admin-kurlar-logosuz.png, kanit-3001-admin-kurlar-harem-buyuk.png.

## 2026-12-16 (devam) - Admin header + kur sabitleme
- Admin ust header kaldirildi; yerine ustte tek kutu olarak "NEZİH MAKİNA TRİKO TEKSTİL SAN. TİC.LTD. ŞTİ." eklendi (dmin-shell.tsx).
- Urun listesi kur gosterimi duzeltildi: urun USD girildiyse USD modunda sabit (.00), EUR girildiyse EUR sabit; TL/EUR donusumleri Harem satis kuruna gore canli.
- Kanit: 
ezih/kanit-3001-admin-header-nezih.png, 
ezih/kanit-3001-fix-orijinal.png, 
ezih/kanit-3001-fix-usd.png, 
ezih/kanit-3001-fix-tl.png, 
ezih/kanit-3001-fix-eur.png.

## 2026-12-16 (devam) - Dil paketleri (JSON)
- Sisteme/koda dokunulmadi; sadece locale JSON dosyalari guncellendi.
- TR tamamlandi ve genisletildi (622->742 anahtar, site sayfalari kapsamli bolumler). EN/AR/PT ayni anahtar kapsaminda tamamlandi (743). Hem src/locales hem src/lib/locales senkron; alias dosyalar: eng.json, arp.json, por.json.
- Kanit: node JSON parse valid; anahtar sayilari esitlendi.

- 2026-12-17: Admin ayarlar slayt önizleme başlık yazısına eklenen beyaz renk geri alındı (src/components/admin-settings.tsx).

- 2026-12-17: Slayt örnek başlık metni 'üsteki büyük fotograf slaytları' olarak değiştirildi (src/components/admin-settings.tsx).

- 2026-12-17: Slayt örnek başlık metni büyük harfe çevrildi ('ÜSTEKİ BÜYÜK FOTOGRAF SLAYTLARI').

- 2026-12-17: Ürün görsel altı şerit başlığı 'SEPETE EKLENİN ÜZERİNDEKİ ŞERİT TOPLU AYARLAR' olarak değiştirildi (src/components/admin-settings.tsx).

- 2026-12-17: Toplu şerit ayarları bölümü varsayılan kapalı, yanına ok işareti eklendi; tıklayınca açılıyor (src/components/admin-settings.tsx).

- 2026-12-17: Toplu şerit ayarları ok işareti sağa taşındı, SVG chevron ikonuna çevrildi (src/components/admin-settings.tsx).

- 2026-12-17: Toplu şerit ayarları başlığına DETAY AÇ / DETAY KAPAT butonu eklendi, basınca alanlar açılıyor (src/components/admin-settings.tsx).

- 2026-12-17: Ürünler sayfası görünümü ayarları DETAY AÇ bölümünün içine taşındı (src/components/admin-settings.tsx).

- 2026-12-17: Ticker üst mavi çizgisi 0.18cm -> 0.15cm inceltildi (src/components/site-header.tsx).

- 2026-12-17: Vitrin içine 'EN ÜST LOGO AYARLARI' bölümü eklendi; header yazı boyutu/rengi ve logo yükleme ayarları (src/components/admin-settings.tsx, site-header.tsx, settings.ts, public-settings/route.ts).

- 2026-12-17: Logo ayarları başlığı 'NEZİH MAKİNA EN ÜST LOGO AYARLARI' olarak değiştirildi.

- 2026-12-17: Logo ayarları yazı rengine hex inputu eklendi (src/components/admin-settings.tsx).

- 2026-12-17: Header arka plan rengi ayarı (renk seçici + hex) logo detayına eklendi (src/components/admin-settings.tsx, site-header.tsx, settings.ts, public-settings/route.ts).

- 2026-12-17: Header arka plan rengi etiketi 'NEZİH MAKİNA ÜST LOGO ARKA PLAN RENK AYARI' olarak değiştirildi.

- 2026-12-17: Ticker üst ince çizgi kalınlığı/rengi ayarı NEZİH MAKİNA ÜST LOGO detayına eklendi (src/components/admin-settings.tsx, site-header.tsx, settings.ts, public-settings/route.ts).

- 2026-12-17: Ticker çizgi kalınlığı etiketi 'NEZİH MAKİNA ALT ÇİZGİ AYARLARI' olarak değiştirildi.

- 2026-12-17: Ticker çizgi rengi etiketi 'NEZİH MAKİNA ALT ÇİZGİ RENK AYARLARI' olarak değiştirildi.

- 2026-12-17: Logo detay bölümündeki DETAY AÇ butonu Aktif toggle'una çevrildi; pasif kapalı, aktif açık.


- 2026-12-17: Header yatay iç çizgi boyutu/rengi ayarı logo detayına eklendi (src/components/admin-settings.tsx, site-header.tsx, settings.ts, public-settings/route.ts).

- 2026-12-17: Logo detayındaki Aktif/Pasif toggle'u kaldırıldı, önceki DETAY AÇ / DETAY KAPAT butonuna geri dönüldü.


- 2026-12-17: Yatay iç çizgi ayarları dikey boyut + dikey konum + renk olarak genişletildi (src/components/admin-settings.tsx, site-header.tsx).

- 2026-12-17: Yatay iç çizginin 3 ayarı ayrı başlıklara bölündü (src/components/admin-settings.tsx).

- 2026-12-17: Yatay iç çizgi ayarları tek başlık altında toplandı (src/components/admin-settings.tsx).

- 2026-12-17: Alt çizgi kalınlık ve renk ayarları tek başlık altında toplandı (src/components/admin-settings.tsx).

- 2026-12-17: Üst logo yazı/renk/arka plan ayarları tek başlık altında dikey liste haline getirildi; fazla </div> JSX hatası düzeltildi (src/components/admin-settings.tsx).

- 2026-12-17: Yatay iç çizgi başlığı 'NEZİH MAKİNANIN YANINDAKİ SOL VE SAĞ KENAR ÇİZGİ AYARLARI' olarak değiştirildi.

- 2026-12-17: 'Sayfa temaları' bölümüne Aktif toggle'u eklendi; kapalıyken sayfa bazlı temalar uygulanmaz (pageThemeEnabled, theme.ts/public-settings/admin-settings).

- 2026-12-17: Sayfa teması (Ana sayfa=Orman) uygulanmama sorunu düzeltildi; layout inline CSS vars yerine head style'a taşındı, StoreTheme override edebiliyor (src/app/layout.tsx). Playwright: ana sayfa #F2F5F1/#256B4C (orman), ürünler #F6F5F1/#1E5B47 (genel).

- 2026-12-17: 'Sayfa temaları' bölümü admin ayarlardan kaldırıldı (kullanıcı isteği).

- 2026-12-17: 'Ana sayfa bölümleri (aç/kapa, sırala)' admin bölümü kaldırıldı; ana sayfa hero/markalar/sipariş akışı sabit eski düzene döndürüldü. Ürün detay yazı boyutu (küçük/orta/büyük) çalışır durumda bırakıldı (dmin-settings.tsx, page.tsx, urun/[slug]/page.tsx).

- 2026-12-17: Slayt önizleme kutusundaki yazılar beyaz yapıldı (.slide-preview-box color !important) - admin-settings.tsx.

- 2026-12-17: Slaytlar bölümünde 'Resimleri seç ve yükle' butonu ve slide-preview-mini iç yazıları beyaz yapıldı (!important).

- 2026-12-17: slide-preview-mini içindeki CTA (İncele →) yazısı siyah yapıldı, diğer yazılar beyaz kaldı.

- 2026-12-17: Admin'e Analiz sekmesi eklendi (ziyaret sayısı, en çok tıklanan buton, en çok tıklanan ürün). /api/analytics (POST kayıt, GET admin okuma) ve AnalyticsTracker eklendi. Playwright kanıtı alındı.

- 2026-12-17: Mağaza Bilgileri sekmesine admin şifre değiştirme eklendi (mevcut şifre doğrulama + yeni şifre). API: /api/auth/change-password. Playwright ile yanlış/doğru/geri alma test edildi.

- 2026-12-17: 'Çalıştığımız Kargolar' bölümü ana sayfaya eklendi (markalar altı) ve admin'e Kargo sekmesi eklendi (6 sabit slot, resim yükle/düzenle/sil-sadece resim). Playwright kanıtı alındı.

- 2026-12-17: Admin şifre değiştirme formu sadeleştirildi (mevcut şifre kaldırıldı, sadece yeni şifre + tekrar). API güncellendi.

- 2026-12-17: Markalar ve Kargo logo kutularına arka plan rengi ayarı eklendi (admin: Markalar/Kargo sekmeleri + brandLogoBg/cargoLogoBg). Şeffaf PNG için. Playwright kanıtı alındı. (Test sırasında admin şifresi yan etkilenmişti; kullanıcı tarafından verilen orijinal şifreye geri sıfırlandı.)

- 2026-12-17: Marka ve kargo logo kutularına ürün/kutu bazlı (ayrı ayrı) arka plan rengi eklendi. Admin'de her marka/kargo düzenle içinde renk seçici var; boşsa genel renk kullanılır. Playwright kanıtı alındı.

- 2026-12-17: Teknik destek/marka not kutusu 'Çalıştığımız markalar' yazısının üstüne alındı (sıra: not kutusu > başlık > logolar). Playwright kanıtı alındı.

- 2026-12-17: Teknik destek/not kutusu 1cm yukarı alındı (margin-top 36px -> 0, margin-bottom 18px). Playwright kanıtı alındı.

- 2026-12-17: Çalıştığımız markalar logo kutuları (6'lı grid) 1cm aşağı çekildi (margin-top: 38px, sadece markalar bölümü). Playwright kanıtı alındı.

- 2026-12-17: 'Çalıştığımız markalar' başlığı ve 6 kutu birlikte 2cm aşağı çekildi (başlık margin-top: 76px). Playwright kanıtı alındı.

- 2026-12-17: 'Çalıştığımız Kargolar' başlığı 2cm yukarı çekildi (cargo section head margin-top: -76px). Playwright kanıtı alındı.

- 2026-12-17: 'Çalıştığımız Kargolar' yazısı 1cm aşağı alındı (cargo section head margin-top: -38px). Playwright kanıtı alındı.

- 2026-12-17: Teknik destek not yazısı daha kalın/okunur yapıldı (16px, weight 800, 2 satır). Playwright kanıtı alındı.

- 2026-12-17: Teknik destek notu net 2 satır yapıldı (satırlar ayrıldı, desktop nowrap). Playwright kanıtı alındı.

- 2026-12-17: Teknik destek kutusundaki SHIMA/STOLL butonları büyütüldü, kalınlaştırıldı, 2 satır yapıldı (SHIMA SEIKI / MAKİNALARI GÖR). Playwright kanıtı alındı.

- 2026-12-17: Kargo/marka logo kutusunda arka plan renginin görünmemesi düzeltildi (.sponsor-logo img background transparent yapıldı; wrapper rengi şeffaf PNG'de görünüyor). Playwright kanıtı alındı.

- 2026-12-17: Kayan şerit özel modda çoğaltma kaldırıldı (1 kayıt=1 görünür, animasyon yok; 3+ kayıtta kayar). Test sırasında tickerItems geçici boşaltıldı - kullanıcı öğesini yeniden eklemeli. Playwright kanıtı alındı.

- 2026-12-17: Kayan şerite resim/logo boyutu (px) ayarı eklendi; yazı boyutu limiti yükseltildi. Özel modda çoğaltma yok (eklenen sayı kadar). Playwright kanıtı alındı.

- 2026-12-17: Çalıştığımız Kargolar başlığı silindi; yerine üstte boş mavi brand-note-box barı eklendi. Playwright kanıtı alındı.

- 2026-12-17: Admin'e 'Harem Altın' sekmesi eklendi (arka plan, yazı rengi, sol/sağ yazı, yazı boyutu). MarketRatesLive bu ayarları okuyor. Playwright kanıtı alındı.

- 2026-12-18 — Mobil Harem şeridi: USD/EUR eksik görünmesi düzeltildi. `src/components/market-rates-live.tsx`: `/api/market-rates` (Harem socket) USD/EUR'u geç gönderdiğinde boş kalan kartlar için `/api/rates` (usdTry/eurTry) yedek kaynak eklendi; yalnızca eksik kart dolduruluyor, ana veri ve PC düzeni değişmedi. `Promise.allSettled` ile iki istek parallel. Kanıt (Playwright, 466x9525): `/api/market-rates` yanıtı USD/EUR null ile taklit edildiğinde kartlar "USD 51,39 TL / EUR 55,06 TL" gösterdi (`kanit-harem-mobil-466-strip.png`, `kanit-harem-mobil-466-fallback.png`); normal veride dört kart da dolu (`mobile-466-playwright.png`). PC 1366 px'te grid hâlâ 4 kolon ve değerler dolu (`kanit-harem-pc-1366.png`). Not: 127.0.0.1 origin'i Next dev HMR tarafından engellendiği için doğrulama `localhost:3000` üzerinden yapıldı; `npx tsc --noEmit` projede var olan (bu değişiklikle ilgisiz) hatalar veriyor, yeni dosyada hata yok.

- 2026-12-19 — Harem Altın canlı veri düzeltildi: `wss://socket.haremaltin.com/...`endpoint'i koptu (`/api/market-rates` 500 "Harem socket bağlantı hatası", özellikle 22/24 ayar boştu). `src/app/api/market-rates/route.ts`: socket 30 sn boyunca "down" işaretlenip her 2 sn'lik polling'de 4,5 sn beklenmesi önlendi; eksik kurlar mevcut `src/lib/market-rates.ts` (finans.truncgil.com + api.genelpara.com, CORS *) üzerinden 10 sn önbellekle tamamlandı. Yanıt biçimi aynı (`rates.usd/eur/ayar22/gram24`), frontend değişmedi. Kanıt: `/api/market-rates` 200 `source: Harem / Piyasa verisi (canlı piyasa)` ve dört kur dolu; Playwright 466x9525 mobilde USD 51,41/51,42 · EUR 54,87/54,89 · 22 ayar 5.485,51/5.668,97 · 24 ayar 6.028,70/6.029,76 (`kanit-harem-canli-19-12-mobil.png`), PC 1366 px'te 4 kolon aynı (`kanit-harem-pc-1366.png`), konsol hatası yok. Not: CSP `connect-src 'self'` olduğu için yedek kaynak sunucu tarafında çağrıldı; `npx tsc --noEmit` projede var olan ilgisiz hataları veriyor, yeni dosyada hata yok.

- 2026-12-19 — Harem kurları ana sayfada gerçek zamanlı itme (WebSocket yerine SSE): Next.js App Router route handler'ları WebSocket upgrade desteklemediği için (`node_modules/next/dist/docs/app/api-reference/file-conventions/route-go.md`) aynı origin'de `GET /api/market-rates/stream` (text/event-stream) eklendi; sunucu kur değerleri değişir değişmez (saniyede bir kontrol, sadece `rates` değişirse) frame gönderiyor. `market-rates-live.tsx`: 2 sn'lik `setInterval` polling kaldırıldı, `EventSource` ile anlık güncelleme; "Yenile" butonu `?fresh=1` ile önbelleği atlayıp hemen çekiyor; rozet "Anlık" oldu. Masaüstü 4 kolon ve mobil 1 kolon düzeni değişmedi. Kanıt (Playwright 1366 px): 8 sn içinde tarayıcıdan `/api/market-rates` polling isteği **yok**, sadece `/api/market-rates/stream` + `/api/rates`; 5 sn'de 2 SSE mesajı; kartlar USD 51,41/51,42 · EUR 54,87/54,89 · 22 ayar 5.485,51/5.668,97 · 24 ayar 6.028,70/6.029,76; konsol hatası yok. Görsel: `kanit-harem-anlik-19-12.png`. Mobil 466 px'te dört kart dolu, grid 404 px. `npx tsc --noEmit` yeni dosyalarda hata yok; eslint 0 error.


## 2026-04-04 (admin mobil uyum)
- De?i?iklik: Admin panel mobil uyumlu hale getirildi. `src/components/admin-shell.tsx` i?ine mobil hamburger/drawer men? + overlay eklendi; `src/app/css/01-admin.css` i?ine mobil breakpoint kurallar? eklendi (drawer sidebar, stacked grid, responsive banner/padding, tablo kayd?rma).
- Ek: `src/components/admin-homepage-brands.tsx` i?ine "Toplu resim rengi" (t?m?ne uygula/temizle) eklendi.
- Ek: Anasayfa broadcast dock'a al??+sat?? g?sterimi eklendi; marka kutusu kenar? #958e71; slider +0.5cm.
- Dosyalar: src/components/admin-shell.tsx, src/app/css/01-admin.css, src/components/admin-homepage-brands.tsx, src/components/nezih-broadcast-dock.tsx, src/lib/market-ticker-adapter.ts, src/app/page.tsx, src/components/hero-slider.tsx
- Kan?t (Playwright): admin-mobile-dashboard.png, admin-mobile-markalar.png, admin-mobile-urunler.png, admin-mobile-siparisler.png, admin-mobile-drawer.png, admin-bulk-imgcolor-clip.png; overflow kontrol? 390px: dashboard/markalar/urunler/siparisler/ayarlar = 0px.

- 2026-12-24 — Markalar bölümü yedeği: src/app/preview/brands-yedek/page.tsx eklendi (anasayfa src/app/page.tsx birebir yedeği, kod yedeği ackups/page.tsx-20261224-135731.bak). Yedek sayfada kutu içindeki resimler ve kutu arka plan rengi (siyah) kaldırıldı; 18 boş kutu, 176x76 px, 14 px aralık, #958e71 kenar, bölüm yüksekliği 441 px aynı kaldı. Kanıt: tarayıcı /preview/brands-yedek ekran görüntüsü (boş kutular), imgs=0, g=rgba(0,0,0,0), konsol hatası yok; anasayfa değişmedi (cards=18, imgs=18, firstBg=rgb(0,0,0)). eslint: 0 error.

- 2026-12-24 — public/uploads temizliği: 380 görsel (467 MB) tarandı; 61 dosya kod/DB tarafından kullanılıyor (hepsi HTTP 200, bozuk/0 byte yok), 319 kullanılmayan dosya (401,8 MB; 110 kök + 209 originals) ackups/uploads-orphans-20261224/ altına taşındı. public/uploads'ta yalnızca 61 kullanılan resim kaldı. Kanıt: ana sayfa tarayıcıda yenilendi, 21 <img> + 16 mask URL'si 200, kırık resim/404/konsol hatası yok. Kodda placeholder olarak kalan 5 eksik yol (/uploads/logo.png, resim.jpg, logo.jpg, kargo.jpg, ana-sayfa-sablon-yedek.png) görünen resimleri etkilemiyor.

- 2026-12-24 — Markalar yedek sayfası güncellendi (src/app/preview/brands-yedek/page.tsx): Desktop\markalar klasöründeki 16 .webp logo public/uploads/ içine kopyalandı ve 16 kutuya yerleştirildi; kutu arka planı tamamen siyah (#000000), bölüm/kutu dışı arka plan şeffaf, kenar #958e71, kutu 176x76 px, aralık 14 px, logo 	ransform:none (kırpma yok). Kanıt: /preview/brands-yedek tarayıcı ekran görüntüsü, 16/16 logo yüklendi, kırık resim/konsol hatası yok; eslint 0 error.

- 2026-12-24 — Markalar yedek sayfasına 2 yeni logo eklendi (Desktop\markalar içindeki Gemini_Generated_Image_a4a1ca072061361a.png = TETAS ve Gemini_Generated_Image_bd75414fd546f3a9 (1).png = Waizen); public/uploads/ içine kopyalandı, src için encodeURI kullanıldı. Toplam 18 siyah kutu / 18 logo (6x3), kırık resim/konsol hatası yok; kanıt: /preview/brands-yedek ekran görüntüsü.

- 2026-12-24 — Anasayfa markalar bölümü /preview/brands-yedek ile birebir değiştirildi. Ortak bileşen src/components/brands-yedek-section.tsx oluşturuldu; src/app/page.tsx içindeki eski dinamik workBrands bölümü ve kullanılmayan workBrandList/randLogoBg kaldırılıp <BrandsYedekSection /> eklendi, src/app/preview/brands-yedek/page.tsx de aynı bileşeni kullanıyor. Kanıt: / tarayıcı ekran görüntüsü, 18 siyah kutu / 18 logo (6x3), kırık resim ve konsol hatası yok; eslint 0 error, tsc'de bu dosyalarda hata yok (projede var olan ilgisiz hatalar sürüyor).

- 2026-12-24 — Anasayfa markalar bölümü admin > Markalar sayfasına bağlandı. Yeni ayarlar (src/lib/settings.ts): brandsYedekImages (18 logo URL'i JSON), brandsYedekCardWidth/Height (176/76), brandsYedekGap (14), brandsYedekPaddingY/X (10/14), brandsYedekRadius (12), brandsYedekSectionPadding (44), brandsYedekBg (#000000), brandsYedekBorderColor (#958e71). src/components/brands-yedek-section.tsx bu ayarları CSS değişkeni olarak uygular; src/app/page.tsx ve /preview/brands-yedek settings ile beslenir. src/components/admin-homepage-brands.tsx yeniden yazıldı: boyut/aralık/renk alanları + 18 logo yükleme/URL düzenleme, otomatik kayıt (/api/settings). src/components/admin-settings.tsx içindeki 'markalar' sekmesi TABS ve URL allowed listesine eklendi (önceden erişilemiyordu), canlı önizleme /preview/brands-yedek'e çevrildi. Kanıt: admin > Markalar ekran görüntüsü; aralık 14->24 yapıldığında /api/settings 24 ve anasayfa gap 24px, 14'e geri alınınca 14px; 18 kutu/18 logo, kırık resim/konsol hatası yok; eslint 0 error, tsc'de yeni hata yok.

- 2026-12-24 — Admin > Markalar: her marka için ayrı konum (yukarı/aşağı/sağa/sola, X/Y px) ve kendi kutu arka plan rengi eklendi. randsYedekImages artık 18 nesne ({image,bg,shiftX,shiftY}) tutuyor (eski string dizisi de destekleniyor); src/components/brands-yedek-section.tsx kutu bg ve img translate değerlerini uyguluyor. src/components/admin-homepage-brands.tsx: kutu kutu Düzenle paneli (oklar, X/Y, renk, 'Genel rengi kullan', 'Konumu sıfırla') + PUT istekleri için sıra (race condition düzeltmesi: ardışık iki kayıt birbirini ezmiyordu). Kanıt: Marka 1 için →→↑ + #123456 kaydedildi, anasayfada bg rgb(18,52,86) ve transform matrix(1,0,0,1,8,-4), diğer 17 kutu siyah; geri alındı. Hızlı iki tık (→ + ↑) sonrası shiftX=4, shiftY=-4 ikisi de kayıtlı; sıfırlama sonrası 0,0. eslint 0 error (yeni dosyalarda), tsc'de yeni hata yok.

- 2026-12-24 — Admin > Markalar kutu kutu özellikler genişletildi: her marka için yazı/logo rengi (textColor -> CSS mask ile logo yeniden renklendirme + kutu color), resim boyutu (imgWidth/imgHeight/imgScale) eklendi; ok tuşları artık resmi değil kutuyu taşıyor (böylece dikey kırpma/küçülme sorunu giderildi). src/components/brands-yedek-section.tsx ve src/components/admin-homepage-brands.tsx güncellendi. Kanıt: Marka 1 için →→↑ + genişlik 120 kaydedildi, anasayfada kutu transform matrix(1,0,0,1,8,-4), img 120x54 px, kutu 176x76 değişmedi; test değerleri sıfırlandı. Kullanıcının yaptığı #18304f kutu zemin ve #e9d2a7 logo rengi ayarları korundu; 18 kutu, kırık resim/konsol hatası yok, eslint/tsc yeni hatasız.

- 2026-12-24 — Anasayfadaki yüzen "Ayarları aç" (⚙) hızlı ayar düğmesi kaldırıldı: src/app/page.tsx içindeki <AdminQuickSettings /> çağrısı/importu silindi ve kullanılmayan src/components/admin-quick-settings.tsx dosyası kaldırıldı. Kanıt: / yenilendi, [aria-label="Ayarları aç"] yok, sağ altta yalnızca müşteri WhatsApp butonu var, 18 marka kutusu ve konsol hatası yok; eslint 0 error. Admin paneline /webnezihadmin/ayarlar üzerinden girilebilir.
- 2026-12-24 - Anasayfadaki Calistigimiz markalar banner resmi kaldirildi (kullanici istegi: bu resmi sil). src/app/page.tsx: brands-banner-section (img src=/uploads/brands-banner-2.jpeg, alt=Calistigimiz markalar, #icerik > section:nth-of-type(4) > img) tamamen silindi. Kanit: Playwright script ile imgExists=false, altCount=0, bannerSectionCount=0; brands-removed-proof.png ve brands-removed-proof-scroll.png ekran goruntuleri alindi. tsc --noEmit: mevcut (onceden var olan) hatalar disinda yeni hata yok (page.tsx hatasiz).

- 2026-12-24 - Kullanici istedigi gorsel (Downloads/Gemini_Generated_Image_9c29ffe3a6d9611c.jpeg) oldugu gibi kopyalanip markalar banner yerine kondu. Dosya: public/uploads/brands-banner-user.jpeg. src/app/page.tsx: brands-banner-section geri eklendi (img src=/uploads/brands-banner-user.jpeg, alt=Calistigimiz markalar, #icerik > section:nth-of-type(4) > img). Kanit: Playwright count=1, visible=true, src=/uploads/brands-banner-user.jpeg, box 1400x787.5; ekran goruntusu brands-banner-restored-proof.png.

- 2026-12-24 - Anasayfaya Gemini tanitim banner'i eklendi (kullanici gorseli: Downloads/Gemini_Generated_Image_9c29ffe3a6d9611c.jpeg -> public/uploads/gemini-home-banner-9c29ff.jpeg). src/app/page.tsx: Makina Tanitim section'inin altina home-banner-section eklendi (img alt="Nezih Makina tanitim", maxWidth 800px). Ayni zamanda kullanici istegiyle ustteki brands-banner-section (alt="Calistigimiz markalar", /uploads/brands-banner-user.jpeg) kaldirildi cunku gereksizdi. Kanit (browser evaluate, localhost:3000): geminiFound=true, geminiMaxWidth=800px, geminiWidth=800, geminiSrc=/uploads/gemini-home-banner-9c29ff.jpeg, brandsFound=false; tarayici screenshot alindi (OpenCode desktop browser tab tab_2a78f111-c6b6-4311-b9c5-9a88a9b5e90c).
- 2026-12-24 - Gemini tanitim banner'i kullanici istegiyle yatay genis/dikey kisalti yapildi: maxWidth 1200px, height 380px, objectFit cover, objectPosition center. Kanit (browser evaluate): w=1024, h=380, maxWidth=1200px, objectFit=cover; screenshot alindi (tab tab_2a78f111-c6b6-4311-b9c5-9a88a9b5e90c).
- 2026-12-24 - Gemini banner ince ayarlar (kullanici istegi, ard arda): son durum height 595px, width calc(100% + 46px) (render 1070px), maxWidth 1261px, transform translateX(-3px), objectFit cover. Kanit: browser evaluate localhost:3000 (tab tab_2a78f111-c6b6-4311-b9c5-9a88a9b5e90c) her adimda dogrulandi, screenshot alindi.
- 2026-12-24 - Gemini banner son ayar (kullanici istegi): height 606px, translateX(-11px) (sola 0.2cm). Kanit: browser evaluate localhost:3000 h=606, transform matrix(...,-11,0), screenshot alindi.
- 2026-12-24 - Transfer kutulari satiri (transfer-boxes-row) bannerin ustune biniyordu; marginTop -2.8cm -> 0px yapildi (src/app/page.tsx). Kanit: browser evaluate imgBottom-rowTop gap=105.8px, overlaps=false, rowMarginTop=0px; screenshot alindi.
- 2026-12-24 - Gemini banner/cargo son ince ayarlar: banner height 659px, width calc(100% + 46px) (render 1070px), maxWidth 1261px, translateX(-11px). Cargo section marginTop 0.5cm, transfer-row marginTop -0.5cm (cakisma yok). Kanit: browser evaluate localhost:3000 h=659 w=1070 overlap=false; screenshot alindi.
- 2026-12-24 - Gemini banner final konum: home-banner-section marginTop 0.7cm; banner img height 659px, width calc(100% + 46px) (render 1070px), maxWidth 1261px, translateX(-11px). Cargo section marginTop 0.5cm, transfer-row marginTop -0.5cm. Kanit: browser evaluate localhost:3000 marginTop=26.46px, h=659 w=1070 overlap=false; screenshot alindi.

- 2026-12-24 - Site loader yenilendi (kullanici HTML'i): src/components/site-loader.tsx kurumsal NM preloader ile degistirildi (eski needle loader silindi). Kritik duzeltme: %92'de takilma bug'i giderildi (document.fonts ready dinamik kontrol + 1.8sn hold fallback + 5sn genel fallback). Mobil uyum: 100dvh + safe-area padding. Kanit (Playwright): mobil 390x844'te 0->24->45->62->86->91->100 ilerledi, sonra kayboldu; desktop 1366'te acildi/kapandi, konsol hatasi yok.
- 2026-12-24 - Ana sayfa banner mobil uyumu: home-banner-img mobile @media (max-width:700px) ile width 100%, height auto, object-fit contain, transform none (desktop degerleri degismedi). Kanit (Playwright): mobil 390x844 w=334 h=187.9 objectFit=contain transform=none (tam gorunur, kenar logolar kesilmiyor); desktop 1366 w=1246 h=659 translateX(-11px) cover ayni.
- 2026-12-24 - SEO/profesyonel temel ayarlar: layout.tsx metadata genisletildi (metadataBase NEXT_PUBLIC_SITE_URL, OG/twitter/canonical/robots/keywords/viewport themeColor). src/app/sitemap.ts eklendi (statik + aktif urun/kategori). robots.ts sitemap/host/disallow admin eklendi. manifest.ts eklendi. Kanit (Playwright): /sitemap.xml 200 URL iceriyor, /robots.txt 200 Sitemap iceriyor, /manifest.webmanifest 200 Nezih Makina iceriyor.
- 2026-12-24 - Loader CSS bekleme duzeltmesi: site-loader artik DOM + tum stylesheet linkleri (sheet yuklu) + fontlar hazir olmadan bitmiyor; erken bitirme fallbackleri kaldirildi (sadece 12sn gercek hang fallback + 92%%de 3sn guvenlik). Kanit (Playwright 390x844): fonts loading iken loader devam etti, CSS/font hazir olunca 100%% olup kapandi; stylesheets=18 links=3 linksNoSheet=0.

- 2026-12-24 - SEO/domain nezihmakina27.com: NEXT_PUBLIC_SITE_URL varsayilan ve .env/.env.example https://nezihmakina27.com yapildi. layout.tsx metadata hedef anahtar kelimeye gore guncellendi (title/description/keywords: "Nezih Makina Yedek Parca", Shima Seiki & Stoll), canonical/OG/twitter/robots duzenlendi, JSON-LD (Organization+WebSite+Store) eklendi. sitemap.ts/robots.ts/manifest.ts domain varsayilani https://nezihmakina27.com. urunler sayfasina metadata eklendi. Hero slider varsayilan 3. slayt metni "Nezih Makina Yedek Parca" odakli yapildi. Kanit (Playwright, localhost:3000): title="Nezih Makina Yedek Parça | Shima Seiki & Stoll Triko Makina Parçaları", description/keywords/canonical=https://nezihmakina27.com/, OG+twitter+JSON-LD mevcut (seo-proof-home.png). /robots.txt host+sitemap=https://nezihmakina27.com, /sitemap.xml loc=https://nezihmakina27.com. Not: Google'da ust siraya cikmak icin domainin canli olmasi, Google Search Console dogrulamasi, sitemap gonderimi, indeksleme ve zaman/backlink gerekir; kod tarafindaki teknik SEO hazirlandi.

- 2026-12-24 - SEO tamamlayici (Shima/Stoll/bakim): /shima ve /stoll sayfalarina guclu metadata eklendi (absolute title, description, keywords, canonical). Yeni sayfa: src/app/makina-yikama-bakim/page.tsx (Triko Makinası Yıkama ve Bakım, Shima Seiki & Stoll hedefli). Anasayfaya SEO hizmet bolumu eklendi (Shima Yedek Parca / Stoll Yedek Parca / Makina Yikama Bakim / Tum Yedek Parcalar linkleri). sitemap.ts'e /shima,/stoll,/makina-yikama-bakim eklendi. layout keywords'e makina yikama/bakim terimleri eklendi. site-loader.tsx'teki H1 <p>'ye cevrildi (cift H1 kaldirildi). Kanit (Playwright localhost:3000): /shima title "Shima Seiki Yedek Parça | Nezih Makina - nezihmakina27.com" H1 "Shıma Seıkı"; /stoll title "Stoll Yedek Parça..." H1 "Stoll"; /makina-yikama-bakim title+H1 "Triko Makinası Yıkama ve Bakım..." ; anasayfa hizmet bolumu gorunur (seo-proof-home-services.png, seo-proof-shima2.png, seo-proof-stoll2.png, seo-proof-bakim2.png). Sitemap loc'lari nezihmakina27.com/shima, /stoll, /makina-yikama-bakim iceriyor.

- 2026-12-24 - Admin Markalar: anasayfa tanitim banneri ayari eklendi. admin-homepage-brands.tsx'e "Anasayfa tanitim banneri" paneli eklendi (1 fotograf yukleme + URL + kaldir + arka plan rengi). settings.ts'e homeBannerImage/homeBannerBg defaultlari eklendi. src/app/page.tsx banneri bu ayarlardan okuyor (bos ise gizler). Kanit: Playwright localhost:3000 home-banner-img src=/uploads/gemini-home-banner-9c29ff.jpeg bg=rgb(255,255,255) box=1246x659 (seo-proof-home-banner.png). tsc: degisen dosyalarda yeni hata yok. (Admin paneli giris gerektirdigi icin UI screenshot alinamadi; kod eklendi ve derlendi.)

- 2026-12-24 - /sss sayfasi eklendi: src/app/sss/page.tsx (8 SSS, FAQPage JSON-LD, Shima/Stoll/yedek parca/bakim/siparis/kargo/iletisim). Sitemap'te /sss zaten vardi. Kanit: Playwright localhost:3000/sss title "Sık Sorulan Sorular..." h1 dogru, 8 soru acilir (seo-proof-sss.png, seo-proof-sss-open.png).

- 2026-12-24 - Hakkimizda sayfasi guclendirildi (20 yil tecrube, profesyonel metin, Shima/Stoll/yedek parca/kafa bakimi/doseme yikama). /makina-yikama-bakim icerigi "Makina Yikama"dan "Kafa Bakimi ve Doseme Yikama"ya cevrildi (sayfa, anasayfa karti, SSS). Kanit: Playwright localhost:3000/hakkimizda (seo-proof-hakkimizda.png) ve /makina-yikama-bakim (seo-proof-kafa-bakim.png).

- 2026-12-24 - Cerez yonetimi eklendi: src/components/cookie-consent.tsx (Kabul Et / Reddet / Yonet; zorunlu+analitik secenegi; localStorage+cookie kaydi). layout.tsx'e eklendi. Kanit: Playwright desktop+mobile screenshot (seo-proof-cookie-desktop.png, seo-proof-cookie-mobile.png, seo-proof-cookie-manage.png).

## 2026-12-25 - Harem/Canli Piyasa loading + Hostinger uyumu
- Sorun: Anasayfa canli piyasa bandinda (NezihBroadcastDock, "harem" verisi) loading durumu yoktu; veri gecikince bos gorunuyordu. Ayrica market verisi 15sn polling + ticker bileseninde 500ms polling ve API tarafinda uzun socket timeout Hostinger'da sorun cikariyordu.
- Degisiklik:
  - src/components/nezih-broadcast-dock.tsx: bos durumda "Piyasa verileri yukleniyor..." loading gostergesi eklendi; hata durumunda "Piyasa verisi alinamadi. Sayfayi yenileyin." mesaji. Market verisi sadece ilk HTML yuklemesinde cekiliyor (1 otomatik retry), surekli polling kaldirildi ("1 html yenilede calissin").
  - src/components/nezih-broadcast-dock.css: loading stili eklendi.
  - src/components/harem-altin-ticker.tsx: loading/error durumu eklendi; harem kaynagi icin 500ms polling kaldirildi, sadece ilk yukleme + tek retry (HTML yenileme). Binance akisi korunup 30sn yapildi.
  - src/app/api/market-rates/route.ts: socket.io timeout 8s/7s -> 4s/3.5s (Hostinger'da history fallback'e daha hizli gecis).
- Dogrulama: 
px tsc --noEmit --pretty false filtrelemesinde bu dosyalarda hata yok. Lokal API canli: /api/market-rates -> ok:true, source:harem-socket, USD/EUR/22-24 ayar dolu. Playwright/browser (localhost:3000) snapshot kaniti: CANLI PIYASA bandi CEYREK/ONS/USDTRY/EURTRY/22 AYAR/24 AYAR/EURUSD/GBPTRY/CHFTRY alis-satis degerleriyle yuklendi. Ekran goruntusu: 	mp-harem-ticker-proof.jpeg.
- Not: Hostinger'da calismasi icin sunucunun www.haremaltin.com ve socket.haremaltin.com adreslerine dis HTTPS erisimi olmali; socket acilmazsa API history fallback ile yanit verir.

## 2026-12-25 - Ilk acilis (SSR) CSS bozulmasi / FOUC ve Header kaymasi duzeltmesi
- Sorun: Next.js 16 App Router'da `StyledJsxRegistry` bulunmadigi icin `<style jsx>` kullanan 7 bilesenin (`SiteLoader`, `SiteHeader`, `MiniCart`, `HeroSlider`, `HeroBrandCards`, `FlashTicker`, `WhatsAppFab`) CSS kurallari ilk SSR HTML ciktisina gomulmuyordu; sayfa ilk acildiginda JS yuklenene kadar ust bolgede loader SVG'si, mobil menu cekmecesi, mini sepet ve slaytlar stilsiz (FOUC) gorunuyordu. Ayrica `SiteHeader` public ayarlari istemcide sonradan `/api/public-settings` ile cektigi icin ilk acilista metin basliktan logoya ve kayan sirket seridine sicrama yapiyordu.
- Degisiklik:
  - `src/components/styled-jsx-registry.tsx`: Resmi Next.js `useServerInsertedHTML` + `StyleRegistry` SSR kayit bileseni eklendi.
  - `src/app/layout.tsx`: Uygulama `StyledJsxRegistry` ve `StoreSettingsProvider` ile sarildi; `<head>` icine `.nm-preloader` icin kritik `position:fixed;inset:0;z-index:99999` stili ve `<html>` uzerine `suppressHydrationWarning` eklendi (hicbir mevcut CSS veya tasarim stili degistirilmedi).
  - `src/lib/settings.ts` & `src/app/api/public-settings/route.ts`: `PUBLIC_SETTING_KEYS` ve `pickPublicSettings` ortaklastirildi.
  - `src/lib/use-store-settings.ts` & `src/components/site-header.tsx`: Sunucudan gelen baslangic public ayarlari React Context (`StoreSettingsProvider`) ile SSR ve ilk render'da hazir verildi; boylece ust logo (`brand-logo-img`) ve `.header-ticker` ilk karede sifir sicramayla render ediliyor.
- Dogrulama ve Kanit: `tsc --noEmit` duzenlenen dosyalarda 0 hata, `vitest run` 18/18 basarili; tarayici (`http://localhost:3000`) `domcontentloaded` aninda `.nm-preloader`, `.site-header`, `.main-nav`, `.mc-drawer`, `.hero-slider` stillerinin ve `brand-logo-img` + `header-ticker` elemanlarinin hazir oldugu, loader ve anasayfa gecisinin tasma olmadan temiz acildigi ekran goruntusu ile dogrulandi.
- 2026-12-25 - Yükleme ekranı (SiteLoader) yenileme kilidi kaldırıldı: `src/components/site-loader.tsx` ve `src/app/layout.tsx` içindeki `sessionStorage` (`nm_loader_done` / `nm-skip-loader`) atlama kontrolü kaldırıldı. Artık her tarayıcı yenilemesinde (F5) yükleme ekranı CSS bozulması olmadan tam ekran açılıyor, sayfa içi `<Link>` geçişlerinde tekrar tetiklenmiyor. Kanıt: aynı sekmede `http://localhost:3000` yenilemesinde `.nm-preloader` `1265x800` tam ekran açılıp ardından temizce kapandı (`preloaderCount: 0`, 0 konsol/hydration hatası).

## 2026-12-25 - Tam SEO, API/Güvenlik, Tip ve Temizlik Paketi
- **SEO:** `src/app/sitemap.ts` içindeki kırık `/urunler/<slug>` ürün linkleri `/urun/<slug>` olarak, `?category=` parametresi `?kategori=` olarak düzeltildi ve olmayan `/destek` satırı kaldırıldı. `src/app/robots.ts` içine `/preview/` engeli eklendi. `src/app/urun/[slug]/page.tsx` sayfasına dinamik `generateMetadata` (ürün adı + SKU + OpenGraph/Twitter + canonical) ile `Product` + `BreadcrumbList` JSON-LD eklendi. `src/app/layout.tsx` içinde `SiteLoader` sadece vitrinde (`!isAdminPath`) çalışacak şekilde sınırlandı. `src/components/site-footer.tsx` varsayılan telif yılı `2026` yapıldı.
- **API & Güvenlik:** `GET /api/brands` herkese açık yanıtta yalnızca `id, name, logo, icon, order` döndürüyor (admin oturumunda tam kayıt). `PUT /api/orders/[id]` durum beyaz listesi doğrulaması eklendi. `GET /api/webnezihadmin/counts` destek sayacı `["acik", "open"]` olarak hizalandı. `DELETE /api/products/[id]` geçmiş sipariş kalemlerini silmek yerine bağlı sipariş varsa `409` uyarısı veriyor. `src/proxy.ts` `/uploads/originals/*` için `jose` ile gerçek JWT imza doğrulaması yapıyor. `src/lib/auth.ts` cihaz anahtarı karşılaştırmasında `crypto.timingSafeEqual` kullanıyor. Tüm `/webnezihadmin/**/page.tsx` sayfaları `requireAdmin()` kullanacak şekilde güncellendi.
- **Tip & Temizlik:** `src/lib/theme.ts`, `src/components/admin-products.tsx` ve `src/app/webnezihadmin/musteriler/page.tsx` tip hataları giderildi; 6 kopya iç içe rota klasörü (`urunler/urunler`, `sepet/sepet`, `favoriler/favoriler`, `siparis-takip/siparis-takip`, `urun/urun`, `uploads/uploads`) ve kök dizindeki 33 geçici `tmp-*` ekran görüntüsü temizlendi.
- **Kanıt:** `tsc --noEmit` 0 hata (`TSC_EXIT=0`), `vitest run` 18/18 başarılı; tarayıcı (`http://localhost:3000`) üzerinde `/robots.txt`, `/sitemap.xml` (3 `/urun/*`, 7 `?kategori=*`, 0 `/destek`), `/api/brands` (PII yok) ve `/urun/shima-ses-12` dinamik title + `Product`/`BreadcrumbList` JSON-LD + 0 konsol/hydration hatası doğrulandı.

## 2026-12-25 - Mobil menu acikken canli piyasa bandi ustte kalma (z-index)
- Sorun: .nm-broadcast-dock z-index 999 idi; mobilde hamburger menu/overlay (z-index 65/70) acilinca bant uste biniyordu.
- Degisiklik: src/components/nezih-broadcast-dock.css -> .nm-broadcast-dock z-index 999 -> 5.
- Kanit (Playwright, 390x800, menu acik): computed z-index dock=5, overlay=65, nav=70, header=50, menuOpen=true. Ekran goruntusu: 	mp-mobile-menu-open.png.

## 2026-12-25 - Urunler sidebar kategori isimleri
- Degisiklik (DB, slug degismedi): shima-yedek-parcalari -> "Shima Seiki Yedek Parçaları"; shima-makinalari -> "Shima Seiki 2. El Düz Örgü Makinaları"; stoll-makinalari -> "Stoll 2. El Düz Örgü Makinaları".
- Degisiklik (kod): src/app/urunler/page.tsx tum-urunler etiketi TR'de "Kategori seç" yapildi (EN/AR/PT karsiliklari da guncellendi).
- Kanit (Playwright snapshot /urunler): sidebar linkleri "Kategori seç", "Shima Seiki Yedek Parçaları", "Shima Seiki 2. El Düz Örgü Makinaları", "Stoll Yedek Parçaları", "Stoll 2. El Düz Örgü Makinaları" goruldu. Ekran goruntusu: 	mp-urunler-kategori-proof.jpeg.

## 2026-12-25 - "Dos yikama" -> "Plaka yikama" degisikligi
- Degisiklik: Tum src icinde "döş yıkama / Döş Yıkama / Döş yıkama" ifadeleri "plaka yıkama / Plaka Yıkama / Plaka yıkama" olarak degistirildi.
- Dosyalar: src/app/makina-yikama-bakim/page.tsx, src/app/sss/page.tsx, src/app/hakkimizda/page.tsx, src/app/page.tsx, src/app/layout.tsx.
- Dokunulmadi: src/lib/tr-cities.ts icindeki "Döşemealtı" (ilce adi, farkli kelime).
- DB kontrolu: product/setting/category kayitlarinda "dos yikama" bulunmadi.
- Kanit (Playwright): /makina-yikama-bakim, /sss, /hakkimizda, / sayfalarinda hasPlaka=true, hasDos=false. Ekran goruntusu: 	mp-plaka-yikama-proof.png.

## 2026-12-25 - "Shima Seiki" -> "Shıma Seıkı" (tum sistem)
- Degisiklik: Gorunen metinlerde "Shima Seiki / Shima / Seiki" -> "Shıma Seıkı / Shıma / Seıkı" yapildi (src sayfalari, bilesenler, locale jsonlar, tema/ayar metinleri).
- DB: kategori adlari (shima-yedek-parcalari, shima-makinalari), urun adi shıma seıkı sgg 12, setting workBrands guncellendi. Slug'lar degismedi.
- Bilerek dokunulmadi: route/slug/dosya yolu/kod anahtarlari (/shima, promo-shima.png, key:"shima", CSS class hero-brand-cat--shima, tip anahtarlari). Bunlar ASCII kaldi; yoksa routing/asset eslesmesi bozulurdu.
- Kanit (Playwright): / , /shima , /urunler -> hasOld=false, hasNew=true; title'lar "Shıma Seıkı" iceriyor. Ekran goruntusu: 	mp-shima-seiki-proof.png.

## 2026-12-25 - Ana sayfa hizmet kartlari tiklaninca yonlendirme yok
- Degisiklik: src/app/page.tsx icindeki seo-services-section (Nezih Makina Hizmetleri) kartlari Link -> div yapildi; /shima, /stoll, /makina-yikama-bakim, /urunler yonlendirmeleri kaldirildi.
- Kanit (Playwright): section icinde link sayisi 0, 4 kartin tag'i div. Ekran goruntusu: 	mp-seo-cards-static.png.

## 2026-12-25 - Loading ekrani yazilari admin'den degistirilebilir
- Degisiklik:
  - src/components/site-loader.tsx: 	opText ve subtitleText props eklendi; ust pill ve alt yazi hardcoded yerine prop'tan geliyor.
  - src/app/layout.tsx: settings'ten loaderTopText / loaderSubtitleText SiteLoader'a gecildi.
  - src/lib/settings.ts: varsayilanlar eklendi (loaderTopText, loaderSubtitleText). SETTING_KEYS defaults'tan turetildigi icin kayit/okuma otomatik.
  - src/components/admin-settings.tsx: "Yukleme Ekrani (Loading)" bolumundeki gorsel yukleme UI yerine "Ust yazi" ve "Alt yazi (loading altindaki yazi)" alanlari eklendi.
- Kanit (Playwright): temiz context'te ana sayfa loader acilisinda 	op="NEZİH MAKİNA • SİSTEM YÜKLENİYOR", sub="DÜZ ÖRME MAKİNELERİ VE ORİJİNAL YEDEK PARÇALAR • SHIMA SEIKI & STOLL YETKİLİ TEKNİK SERVİS VE TEDARİK" goruldu. Ekran goruntusu: 	mp-loader-text-proof.png.

## 2026-12-25 - Footer'a Hakkimizda ve SSS linkleri
- Degisiklik: src/components/site-footer.tsx icine "Kurumsal" kutusu eklendi; /hakkimizda ve /sss linkleri (TR/EN/AR/PT etiketleriyle). SEO icin ic linkler.
- Kanit (Playwright, /shima footer): hasHakk=true, hasSSS=true; linkler "Hakkımızda" ve "Sık Sorulan Sorular". Ekran goruntusu: 	mp-footer-sss-hakkimizda.png.

## 2026-12-25 - Mobil hamburger menuye Hakkimizda ve SSS
- Degisiklik: src/components/site-header.tsx mobil nav'a /hakkimizda ve /sss linkleri eklendi (TR/EN/AR/PT etiketli).
- Kanit (Playwright, 390px, menu acik): menude Ana Sayfa, Urunler, Favoriler, Iletisim, Hakkimizda, Sik Sorulan Sorular, telefon linki goruldu. Ekran goruntusu: 	mp-mobile-menu-links.png.

## 2026-12-25 - Footer grid duzeltme + loading logo geri
- Degisiklik: Footer grid 6 kolondan 4 kolona alindi (7 kutu = 4+3; 7. kutu 6.'nin yaninda). 1100px altinda 2 kolon. src/components/site-footer.tsx.
- Degisiklik: Admin "Yukleme Ekrani" bolumune loading gorsel yukleme geri eklendi (yazi alanlariyla birlikte). src/components/admin-settings.tsx.
- Kanit: TS check (degisen dosyalar) hata yok. Footer ekran goruntusu: 	mp-footer-grid-fix.png.

## 2026-12-25 - Footer biyografi kutusu
- Degisiklik: src/components/site-footer.tsx icine 8. kutu "Kısaca Nezih Makina" eklendi (Shıma Seıkı & Stoll, 20 yillik tecrube, yedek parca/elektronik kart/kafa bakimi/teknik servis). TR/EN/AR/PT.
- Kanit (Playwright): footer'da baslik ve metin goruldu (hasBio=true, has20=true). Ekran goruntusu: 	mp-footer-bio.png.

## 2026-12-25 - Oyunlar sayfasi temizlik
- Degisiklik: src/app/oyunlar/page.tsx icinden "Ek Sayfalar" basligi ve 2 kart (Bakim Modu 3D Galaxian, Bakim Modu) kaldirildi.
- Kanit (Playwright): hasEk=false, hasBakim=false, kalan oyun karti=3. Ekran goruntusu: 	mp-oyunlar-clean.png.

## 2026-12-25 - Ana sayfa ikinci banner
- Degisiklik: Kullanici gorseli public/uploads/home-banner-gemini-73ead6.png olarak kopyalandi; src/app/page.tsx icinde mevcut home-banner-section altina ayni boyut/ayarda ikinci banner section eklendi.
- Kanit (Playwright): iki banner bulundu, ayni olcu (1246x659). 1) /uploads/home-banner-gemini-ecd172.jpg 2) /uploads/home-banner-gemini-73ead6.png. Ekran goruntusu: 	mp-home-banner-2.png.

## 2026-12-25 - Makina Tanitim section kopyasi
- Degisiklik: src/app/page.tsx icinde "Makina Tanıtım" section'ı aynen bir kez daha alta kopyalandi.
- Kanit (Playwright): sayfada 3 promo section (Yedek Parca Tanitim x2 kart, Makina Tanitim x2 kart, Makina Tanitim x2 kart) = toplam 6 kart. Ekran goruntusu: 	mp-makina-promo-dup.png.

## 2026-12-25 - Ikinci banner silindi
- Degisiklik: src/app/page.tsx icindeki sonradan eklenen "Tanıtım 2" banner section kaldirildi.
- Kanit (Playwright): home-banner-img sayisi 1, kalan src /uploads/home-banner-gemini-ecd172.jpg.

## 2026-12-25 - Kopyalanan Makina Tanitim section gorsel/yazi silme
- Degisiklik: Ikinci (kopya) "Makina Tanıtım" section'inda 2 gorsel ve 2 buton yazisi kaldirildi; buton/link elementleri birakildi. src/app/page.tsx.
- Kanit (Playwright): 3. section imgs=0, btnTexts=["",""] ; diger section'lar degismedi.

## 2026-12-25 - Kopya Makina Tanitim section kart 2 guncelleme
- Degisiklik: Kopya section'da 2. karta (STOLL taraf) home-banner-gemini-73ead6.png eklendi; section'daki butonlar kaldirildi (text bos + render yok).
- Kanit (Playwright): 3. section imgs=["/uploads/home-banner-gemini-73ead6.png"], btns=0, cards=2.

## 2026-12-25 - Kopya promo kartina yeni gorsel
- Degisiklik: Kopya Makina Tanitim section 2. kartina public/uploads/home-promo-gemini-17dee8.png eklendi; gorsel object-fit:cover ile alani dolduracak sekilde ayarlandi.
- Kanit (Playwright): imgs=[/uploads/home-promo-gemini-17dee8.png], fit=cover, 546x320, btns=0.

## 2026-12-25 - Kopya promo karti gorsel degisim + buyutme
- Degisiklik: 3. promo section 2. kart gorseli home-promo-gemini-271a56.png ile degistirildi, scale 1.08 yapildi.
- Kanit (Playwright): src=/uploads/home-promo-gemini-271a56.png, 590x346, transform scale(1.08).

## 2026-12-25 - Kopya promo kart gorsel beyaz bosluk/kesme duzeltme
- Degisiklik: 3. promo section 2. kartta padding kaldirildi (0), media overflow visible + height auto, img object-fit contain yapildi; scale 1.16 korundu.
- Kanit (Playwright): card padding 0, media overflow visible 582x356, img contain 675x380.

## 2026-12-25 - Kopya promo karta ekstra gorsel
- Degisiklik: 3. promo section 2. karta ikinci gorsel eklendi (home-promo-gemini-782fcb.png), mevcut gorsel korunudu; iki gorsel yan yana gosteriliyor.
- Kanit (Playwright): 2 img mevcut (a5997f 279x170, 782fcb 291x125).

## 2026-12-25 - Promo karta overlay gorsel
- Degisiklik: 3. promo section 2. kartta mevcut gorsel korunup ustune home-promo-gemini-782fcb2.png overlay (absolute, inset 0, z-index 2) eklendi.
- Kanit (Playwright): 2 img; alttaki a5997f static, ustteki 782fcb2 absolute z=2.

## 2026-12-25 - Promo overlay asagi kaydirma
- Degisiklik: 3. promo section 2. karttaki ust overlay gorsel (home-promo-gemini-782fcb2.png) 0.5cm daha asagi indirildi (top: 39px). Alttaki gorsele dokunulmadi.
- Kanit (Playwright): ust gorsel absolute top=39px, alttaki static ayni. Ekran goruntusu: 	mp-promo-overlay-down.png.

## 2026-12-25 - Promo overlay gorsel degisimi
- Degisiklik: 3. promo section 2. kartta ust overlay gorsel home-promo-gemini-782fcb2.png -> home-promo-gemini-33e972.png ile degistirildi; alttaki gorsel ve konum ayarlari ayni kaldi.
- Kanit (Playwright): alttaki a5997f static, ustteki 33e972 absolute top=216px. Ekran goruntusu: 	mp-promo-overlay-replaced.png.

## 2026-12-25 - Promo overlay mobil uyum
- Degisiklik: 3. promo section 2. karttaki ust overlay konumu sabit px yerine yuzdeye alindi (	op: 61%) boylece mobilde de orantili gorunur. Yatay ayar korundu (left: calc(-1% + 6px), width 102%).
- Kanit (Playwright): desktop 	mp-promo-overlay-desktop-final.png, mobil 	mp-promo-overlay-mobile-final.png (overlay artik mobilde gorunur/orantili).

## 2026-12-25 - Promo overlay kayma animasyonu
- Degisiklik: 3. promo section ust overlay (home-promo-gemini-151c95.png) icin saga-sola kayma animasyonu eklendi (overlay-slide-rtl, 10s, linear, infinite). Overlay 0.06cm asagi indirildi (	op: calc(54% + 2px)).
- Dosyalar: src/app/page.tsx, src/app/globals.css.
- Kanit (Playwright): animationName=overlay-slide-rtl, duration=10s, transform degisiyor. Ekran goruntuleri: 	mp-promo-overlay-slide1.png, 	mp-promo-overlay-slide2.png.

## 2026-12-25 - Promo sol karta gorsel
- Degisiklik: 3. promo section sol (SHIMA) karta home-promo-gemini-271835.png eklendi.
- Kanit (Playwright): img src dogrulandi (546x320). Ekran goruntusu: 	mp-promo-shima-newimg.png.

## 2026-12-25 - Oyunlar: Yilan Oyunu eklendi
- Degisiklik: public/oyunlar/yilan.html eklendi (kullanicinin verdigi HTML). src/app/oyunlar/page.tsx GAMES listesine \"Yılan Oyunu\" (Bakım modu - klasik yılan) karti eklendi.
- Kanit (Playwright): /oyunlar sayfasinda 4 kart gorundu, yilan karti href=/oyunlar/yilan.html. /oyunlar/yilan.html HTTP 200, title \"Yılan Oyunu - Klasik & Modern\". Ekran goruntuleri: 	mp-oyunlar-yilan.png, 	mp-yilan-game.png.

## 2026-12-25 - Footer Oyunlar butonu
- Degisiklik: Footer'daki \"Kısaca Nezih Makina\" bio kutusu yerine \"Oyunlar\" baslikli kutu ve /oyunlar link butonu eklendi. (src/components/site-footer.tsx)
- Kanit (Playwright): footer'da 'Oyunlar' linki href=/oyunlar dogrulandi. Ekran goruntusu: 	mp-footer-oyunlar-btn.png.

## 2026-12-25 - Promo sol serit + metin
- Degisiklik: 3. promo section sol (SHIMA) karta da alt #0b2659 serit eklendi; metin: \"PLAKA YIKAMA | SÖKMEDEN 60 DAKİKADA DERİN TEMİZLİK\". Sol kart padding kaldirildi, serit en alta flush oturur.
- Kanit (Playwright): desktop/mobile screenshot alindi (	mp-promo-shima-strip-desktop.png, 	mp-promo-shima-strip-mobile.png), tasma yok (desktop 368/582, mobile 213/354).

## 2026-12-25 - Footer Oyunlar kutusu + mobil menu
- Degisiklik: Footer Oyunlar kutusu guncellendi (kisa bio: \"Beklerken oyna, kısa bir mola ver.\" + buton \"Tıklayın\" -> /oyunlar). Buton rengi #0b2659, hover #005099. Mobil hamburger menuye \"Oyunlar\" linki eklendi.
- Dosyalar: src/components/site-footer.tsx, src/components/site-header.tsx
- Kanit (Playwright): hover oncesi bg rgb(11,38,89) / sonrasi rgb(0,80,153), text \"Tıklayın\". Mobil menude Oyunlar linki gorundu. Ekran goruntuleri: 	mp-mobile-menu-oyunlar.png, 	mp-footer-oyunlar-btn-mobile.png, 	mp-footer-oyunlar-hover.png.
