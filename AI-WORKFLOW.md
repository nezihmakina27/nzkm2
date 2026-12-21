# AI Çalışma Düzeni (Nezih)

Bu proje için iki katmanlı çalışma modeli:

- **Plan / Orkestrasyon (OmO / oh-my-openagent mantığı):** işi böler, sırayı belirler, riskleri kontrol eder, bitince kanıt ister.
- **Tasarım Uygulama (ui-ux-pro-max skill):** UI/UX kararı ve uygulama rehberi (stil, renk, tipografi, erişilebilirlik, layout, bileşen).

> Kural: `AGENTS.md` geçerlidir. **Tarayıcı kanıtı olmadan "bitti" denmez.**

## 1) Kurulum durumu (bu proje)

### UI UX Pro Max (kuruldu - proje içi)
- Komutla kuruldu:
  ```powershell
  $env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')
  Set-Location 'C:\Users\BELGELERİM\Desktop\nezih'
  & "C:\Program Files\nodejs\npx.cmd" --yes ui-ux-pro-max-cli init --ai opencode --force
  ```
- Kurulum yeri: `.opencode/skills/` (proje içinde)
- Yüklü skill'ler: `ui-ux-pro-max`, `ui-styling`, `design`, `design-system`, `brand`, `banner-design`, `slides`
- Kullanım (OpenCode): tasarım işinde önce `skill` aracıyla `ui-ux-pro-max` (gerekirse `ui-styling`) yüklenir.

Hızlı doğrulama:
```powershell
Get-ChildItem .opencode\skills -Directory | Select-Object Name
```

### oh-my-openagent / OmO (planlayıcı katman)
- OmO artık ayrı bir agent harness (`omo`) olarak dağıtılıyor (repo: `code-yeongyu/oh-my-openagent`).
- Windows (PowerShell) kurulum (sistem/genel):
  ```powershell
  irm https://get.omo.dev/install.ps1 | iex
  omo
  ```
- Güncelleme: kurulum komutunu tekrar çalıştır.
- Not: Bu komut **bu OpenCode oturumunun içine otomatik entegre olmaz**; `omo` ayrı çalıştırılır. Bu repoda "planlayıcı" rolü, aşağıdaki iş akışı kurallarıyla uygulanır.

## 2) Birlikte çalışma modeli (OmO planlar -> UI/UX uygular)

### Rol ayrımı
- **Planlayıcı (OmO rolü):**
  1. İsteği netleştir (hedef + kapsam + dokunulmayacaklar).
  2. Dosyaları belirle (bu projede çoğunlukla `src/app/page.tsx`, `src/components/*`, `src/app/globals.css`).
  3. Küçük adımlara böl (max 1-3 değişiklik/adım).
  4. Her adım sonrası doğrulama ister.
  5. Sonuç raporu: değişen dosyalar + kanıt.
- **Tasarımcı/Uygulayıcı (ui-ux-pro-max):**
  1. UI işinde `ui-ux-pro-max` skill'ini yükle.
  2. Gerekirse `ui-styling` / `design-system` skill'ini ekle.
  3. Mevcut stile uy (hero'yu bozma, marka renkleri `#005099`, mevcut tipografi).
  4. Erişilebilirlik/okunabilirlik/taşma kontrolü yap.
  5. Değişikliği minimal tut.

## 3) Standart görev akışı (her işte)

1. **Plan** (kısa): hedef, kabul kriteri, risk.
2. **Uygula**: tek odaklı kod değişikliği.
3. **Çalıştır/yenile**: `npm run dev` açık mı kontrol et; gerekirse başlat.
4. **Doğrula (kanıt)**: tarayıcıda aç, ölç (`evaluate`), screenshot al.
5. **Raporla**: ne değişti + dosya + kanıt yolu.

Kanıt örneği (bu projede kullanılan):
- Ölçüm: element bounding box / computed style
- Screenshot: `C:\Users\BELGELERİM\.cache\opencode\browser-exports\...\screenshot.jpeg`

## 4) Bu proje için hazır prompt şablonları

### UI değişikliği
`[Hedef] + [hangi bölüm/dosya] + [dokunma] + [kanıt]
Örn: "Hero başlığını ticker'dan 20px aşağı al; sadece src/app/page.tsx; hero görseline/DB'ye dokunma; tarayıcı ölçümü ve screenshot ver."`

### Tasarım kararı (ui-ux-pro-max ile)
`"ui-ux-pro-max skill'ini kullanarak bu hero alanı için daha kurumsal/net CTA hiyerarşisi öner; mevcut renk #005099 ve mevcut layout korunacak; sonra uygula ve kanıtla."`

## 5) Nezih projesi sabit bağlam
- Çalışma dizini: `C:\Users\BELGELERİM\Desktop\nezih`
- Dev URL: `http://localhost:3000`
- Önemli dosyalar: `src/app/page.tsx`, `src/components/site-header.tsx`, `src/components/flash-ticker.tsx`, `src/components/hero-brand-cards.tsx`, `src/app/globals.css`, `src/lib/theme.ts`, `src/lib/settings.ts`
- Unutma: Optibelt ticker görselidir, DB ürünü değil. Hero tamamen silinmez.

## 6) ECC'den eklenen proje-uyumlu skill'ler (kurulu)

Kaynak: ffaan-m/everything-claude-code (sadece bu projeye uygun olanlar seçildi)

- search-first -> Yeni iş/özellikten önce önce mevcut çözümü ara; gereksiz özel kod yazma.
- erification-loop -> İş bitmeden önce build/type/lint/test/diff kontrolü.
- coding-standards -> Temiz, okunabilir, tutarlı kod.
- rontend-patterns -> React/Next.js UI kalıpları.
- eact-patterns -> Hook/bileşen/sınır disiplinleri.
- 	ypescript-patterns -> Tip güvenliği, daraltma, hata yönetimi.
- rowser-qa -> Deploy/önizleme sonrası tarayıcı doğrulaması (bu projede localhost kanıtı için de kullanışlı).

## 7) Ne zaman hangi skill
- UI düzeni / hero / component: ui-ux-pro-max + rontend-patterns (+ gerekirse eact-patterns)
- Kod yazımı/refactor: coding-standards + 	ypescript-patterns
- Yeni özellik/entegrasyon fikri: search-first
- "Bitti" kontrolü: erification-loop + tarayıcı kanıtı (AGENTS.md)

## 8) Sapmama / hafıza kuralları (bu proje)
- Bu proje dışına çıkma (gereksiz teknoloji/altyapı önerme).
- Önce mevcut dosyayı oku, sonra küçük değişiklik yap.
- Her anlamlı işten sonra PROJECT-HANDOFF.md içine şunu ekle: Tarih / Değişiklik / Dosyalar / Kanıt.
- DB'ye ürün ekleme gibi veri değişikliği yapma; kullanıcı açıkça istemedikçe sadece UI/dosya.
- Hero tamamen silinmez; Optibelt ticker görselidir (DB ürünü değil).