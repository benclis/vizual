# Vizual — AI Ürün Görseli Platformu

Stüdyo olmadan profesyonel ürün fotoğrafı. Trendyol, Amazon, Shopify için hazır.

---

## Kurulum (5 Adım)

### 1. Bağımlılıkları yükle
```bash
npm install
```

### 2. Supabase projesi oluştur
1. https://supabase.com → New project
2. Project Settings → API → URL ve anon key'i kopyala
3. SQL Editor'a gir → `supabase/migrations/001_initial_schema.sql` içeriğini yapıştır → Run

### 3. fal.ai hesabı aç
1. https://fal.ai → Sign up
2. Dashboard → API Keys → Create key

### 4. Stripe hesabı aç
1. https://dashboard.stripe.com → Developers → API Keys
2. Test publishable key ve secret key'i kopyala

### 5. Environment variables
```bash
cp .env.local.example .env.local
# .env.local dosyasını düzenle, key'leri gir
```

### 6. Çalıştır
```bash
npm run dev
# http://localhost:3000
```

---

## Proje Yapısı

```
src/
├── app/
│   ├── page.tsx                 ← Landing sayfası
│   ├── auth/
│   │   ├── login/page.tsx       ← Giriş
│   │   ├── signup/page.tsx      ← Kayıt
│   │   └── callback/route.ts   ← OAuth callback
│   ├── studio/page.tsx          ← Ana uygulama
│   ├── dashboard/page.tsx       ← Render geçmişi
│   └── api/
│       ├── upload/route.ts      ← Görsel yükleme
│       └── render/
│           ├── route.ts         ← Render başlatma
│           └── [id]/route.ts   ← Durum sorgulama
├── components/
│   ├── layout/TopBar.tsx
│   └── studio/
│       ├── StudioShell.tsx      ← Ana orchestrator
│       ├── StepNav.tsx
│       ├── UploadStep.tsx
│       ├── SceneStep.tsx
│       ├── RenderLoading.tsx
│       └── ResultStep.tsx
├── hooks/
│   ├── useStudioStore.ts        ← Zustand state
│   └── useRender.ts             ← Render akışı + polling
├── lib/
│   ├── supabase/
│   │   ├── client.ts            ← Browser client
│   │   └── server.ts            ← Server + service client
│   ├── platforms.ts             ← Platform kuralları
│   ├── scenes.ts                ← Sahne tanımları
│   ├── colors.ts                ← Renk kilitleme sistemi
│   ├── fal.ts                   ← AI render servisi
│   ├── credits.ts               ← Kredi yönetimi
│   └── utils.ts                 ← cn() helper
└── types/index.ts               ← Tüm TypeScript tipleri
```

---

## Sprint Durumu

### ✅ Sprint 1–2 (Bu sürüm)
- [x] Next.js 14 + TypeScript + Tailwind kurulumu
- [x] Supabase auth + database schema
- [x] Tüm TypeScript tipleri
- [x] Platform presetleri (Trendyol, Amazon, Shopify, Hepsiburada)
- [x] Sahne tanımları + prompt şablonları
- [x] Renk kilitleme sistemi (ColorThief + ControlNet)
- [x] fal.ai render + BG removal servisi
- [x] Kredi yönetimi (deduct/add atomic fonksiyonları)
- [x] Upload API route
- [x] Render API route + pipeline
- [x] Render status polling
- [x] Auth sayfaları (login, signup, callback)
- [x] Studio UI (3 adım: upload → sahne → sonuç)
- [x] Dashboard (render geçmişi)
- [x] Landing sayfası
- [x] Middleware (route protection)

### 🔜 Sprint 3–4
- [ ] Stripe entegrasyonu
- [ ] Kredi satın alma sayfası
- [ ] Render pipeline tam test
- [ ] fal.ai model fine-tuning

### 🔜 Sprint 5–6
- [ ] Beta kullanıcı daveti
- [ ] Error monitoring (Sentry)
- [ ] Analytics (PostHog)

---

## Notlar

- **Renk kilitleme**: `src/lib/colors.ts` — render'dan önce dominant renkleri çıkarır, prompt'a ekler
- **Platform presetler**: `src/lib/platforms.ts` — JSON tabanlı, kod değişikliği olmadan güncellenebilir
- **Render pipeline**: Şu an senkron (demo için). Production'da Inngest veya BullMQ ile async queue'ya taşınmalı
