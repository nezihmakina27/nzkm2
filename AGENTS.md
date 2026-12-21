# Çalışma Kuralları

- **Kanıt zorunlu:** Playwright/browser otomasyonu ile görsel veya çalışır kanıt sunmadan "bitti" deme. Her işte sonucu tarayıcıda doğrula ve kanıtı (ekran görüntüsü, çıktı, log) göster.



- **AI iş akışı:** UI/tasarım işlerinde .opencode/skills altındaki ui-ux-pro-max skill'ini kullan. Plan/uygulama/kanıt düzeni için AI-WORKFLOW.md dosyasına bak.

- **Hafıza:** Anlamlı her işten sonra PROJECT-HANDOFF.md dosyasına tarih/değişiklik/dosya/kanıt notu ekle.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## NEZİH MAKİNA - proje kuralları

- **API envanteri:** `docs/API.md` tek kaynaktır. Endpoint veya alan uydurma; emin olmadığını "bilmiyorum" diye işaretle ve sor.
- **Yetki:** Mutasyon yapan her API `requireAdmin()` ile korunur; yetki kontrolü SUNUCUDA yapılır, istemciye güvenilmez.
- **CSRF/CORS:** Mutasyon istekleri `src/proxy.ts` Origin kontrolünden geçer. Mobil uygulama kökeni gerekirse `ADMIN_CORS_ORIGINS` ile eklenir; `"null"` kökenine asla izin verilmez.
- **Sırlar:** `AUTH_SECRET`, `ADMIN_PASSWORD` koda girmez. Token'lar mobilde SecureStore'da durur; `.env` dosyaları commit edilmez.
- **Veritabanı:** Canlı SQLite dosyasında deneme yapma; yedek al (`/api/admin/backup`) veya test kopyası kullan. Yıkıcı işlemler (restore, deleteMany, DROP) onay ister.
- **Mevcut siteyi bozma:** Backend değişikliği gerekirse önce öner, onay al.
- **Doğrulama:** "Çalışıyor" demeden önce TypeScript (`npx tsc --noEmit`/build), lint ve testleri çalıştır; tarayıcı kanıtı zorunlu.
- **Dil:** Arayüz metinleri Türkçe; kod, değişken ve dosya içerikleri İngilizce kalabilir.
- **Durum adları:** Destek talebi durumları şemada `acik` varsayılanıyla tutarsız (`open` kullanılıyor) - yeni kod yazarken tek bir sabit listesi kullan ve tutarsızlığı raporla.
- **Mobil API:** Oturum çerez tabanlı (httpOnly JWT). Mobil istemci Bearer token desteği ister - bu backend değişikliği onay alınmadan yapılmaz.

