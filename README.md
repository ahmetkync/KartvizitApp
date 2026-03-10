# KartvizitApp

React, Bootstrap ve Supabase kullanılarak hazırlanmış dijital kartvizit uygulaması.

## Özellikler

- Supabase Auth ile kayıt ve giriş
- Her kullanıcı için benzersiz public kartvizit linki
- QR kod ile girişsiz profil görüntüleme
- Profil bilgileri CRUD
- Sosyal medya linkleri ekleme, listeleme, güncelleme ve silme
- Netlify uyumlu SPA yönlendirmesi

## Kurulum

```bash
npm install
npm run dev
```

## Supabase

1. Supabase SQL Editor içinde `supabase/schema.sql` içeriğini çalıştır.
2. Authentication bölümünde Email/Password girişini aç.
3. Gerekirse e-posta doğrulamasını proje ihtiyacına göre ayarla.

## Ortam Değişkenleri

`.env.example` dosyasını baz al:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

## Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- `public/_redirects` dosyası SPA route'ları için hazırdır.
