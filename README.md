# KartvizitApp

React, Bootstrap ve Supabase kullanilarak hazirlanmis dijital kartvizit uygulamasi.

## Ozellikler

- Supabase Auth ile kayit ve giris
- Her kullanici icin benzersiz public kartvizit linki
- QR kod ile girissiz profil goruntuleme
- Profil bilgileri CRUD
- Sosyal medya linkleri ekleme, listeleme, guncelleme ve silme
- Netlify uyumlu SPA yonlendirmesi

## Kurulum

```bash
npm install
npm run dev
```

## Supabase

1. Supabase SQL Editor icinde `supabase/schema.sql` icerigini calistir.
2. Authentication bolumunde Email/Password girisini ac.
3. Gerekirse e-posta dogrulamasini proje ihtiyacina gore ayarla.

## Ortam Degiskenleri

`.env.example` dosyasini baz al:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-publishable-key
```

## Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- `public/_redirects` dosyasi SPA route'lari icin hazirdir.
