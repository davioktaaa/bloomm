# BLOOM

BLOOM adalah aplikasi web edukasi dan wellness berbahasa Indonesia untuk membantu pengguna membangun kebiasaan belajar, fokus, istirahat, dan eksplorasi diri melalui materi interaktif, misi, permainan mini, serta fitur AI opsional.

## Teknologi

- Next.js 16 · App Router
- React 19 · TypeScript
- Tailwind CSS 4
- Supabase (opsional; autentikasi dan sinkronisasi)
- Google Gemini API (opsional; pembuatan materi)
- Vitest · Playwright

## Memulai

Gunakan Node.js versi yang kompatibel dengan Next.js 16.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Tanpa konfigurasi Supabase maupun Gemini, aplikasi tetap dapat digunakan dalam mode lokal/tamu.

## Perintah pemeriksaan

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright memerlukan browser Chromium. Pasang dengan `npx playwright install chromium` sebelum menjalankan E2E pada lingkungan baru.

## Konfigurasi lingkungan

Salin `.env.example` ke `.env.local` dan isi hanya variabel yang diperlukan:

| Variabel | Kegunaan |
| --- | --- |
| `GEMINI_API_KEY` | Kunci Gemini milik pemilik situs (opsional; hanya server) |
| `GEMINI_MODEL` | Model Gemini pilihan (opsional) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase (opsional) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key (opsional) |

Jangan pernah menggunakan awalan `NEXT_PUBLIC_` untuk `GEMINI_API_KEY` dan jangan commit `.env.local`, service-role key, token, atau kredensial lain.

### Gemini

Pengguna dapat memasukkan API key sendiri melalui halaman `/ai`. Alternatifnya, pemilik situs dapat mengatur `GEMINI_API_KEY` pada environment server/deployment. Jika memakai kunci milik situs, permintaan pengunjung akan menggunakan kuota kunci tersebut. Atur batas penggunaan dan pantau pemakaian API.

### Supabase (opsional)

1. Buat proyek Supabase.
2. Jalankan `supabase/schema.sql` melalui SQL Editor.
3. Atur URL dan anon/publishable key pada `.env.local` atau environment deployment.
4. Konfigurasikan metode autentikasi dan URL redirect sesuai domain aplikasi.
5. Uji login serta sinkronisasi menggunakan akun dan perangkat uji sebelum rilis.

Aplikasi menggunakan Row Level Security. Jangan pernah menaruh service-role key di sisi klien.

## Struktur proyek

```text
src/
  app/          Route, layout, API route, dan stylesheet
  components/   Komponen UI, halaman fitur, dan permainan
  lib/          Logika domain, validasi, penyimpanan, dan integrasi
supabase/       Skema database dan pengujian RLS
scripts/        Skrip utilitas dan smoke test
e2e/            Pengujian alur browser
 docs/          Dokumentasi arsitektur
```

## Fitur utama

- Onboarding dan mode tamu
- Dunia pembelajaran, materi interaktif, dan misi
- Arcade serta permainan mini
- Jelajah Keajaiban
- Alat bantu fokus, belajar, istirahat, dan refleksi
- Profil, privasi, ekspor, dan impor data
- Pengaturan AI Gemini opsional
- Login dan sinkronisasi Supabase opsional

## Catatan keselamatan dan batasan

BLOOM adalah produk edukasi dan kebiasaan, bukan layanan medis, psikoterapi, diagnosis, atau layanan darurat. Konten dan deteksi risiko berbasis aturan memiliki keterbatasan serta perlu ditinjau oleh tenaga ahli sebelum peluncuran publik. Verifikasi seluruh informasi dan kontak bantuan secara berkala.

Sebelum rilis publik, lakukan setidaknya:

- Tinjauan profesional atas materi edukasi, alur keselamatan, dan kebijakan usia.
- Tinjauan hukum/privasi atas kebijakan privasi dan pengelolaan data.
- Pengujian autentikasi serta sinkronisasi Supabase di proyek staging dengan lebih dari satu perangkat.
- Pengujian konfigurasi Gemini, pembatasan penggunaan, dan penanganan kegagalan API.
- Pengujian manual pada perangkat mobile dan desktop.

## Deployment

Deploy sebagai proyek Next.js (misalnya melalui Vercel). Pastikan root directory mengarah ke direktori proyek ini, tambahkan environment variables yang diperlukan, lalu jalankan pemeriksaan kualitas dan build sebelum rilis. Mode lokal/tamu dapat berjalan tanpa konfigurasi Supabase.
