# Bloom

Bloom adalah aplikasi web untuk membantu pengguna membangun kebiasaan kecil, mengelola fokus, dan melakukan refleksi harian. Aplikasi ini dirancang agar bisa digunakan tanpa akun; data tamu disimpan di browser.

**Status:** MVP — masih dalam pengembangan.

> Bloom bukan layanan medis atau psikologis dan tidak menggantikan bantuan profesional. Konten dan aturan keselamatan belum ditinjau oleh klinisi. Jika berada dalam keadaan darurat di Indonesia, hubungi 112. Untuk dukungan kesehatan jiwa, hubungi Healing119 melalui 119 ekstensi 8 atau kunjungi https://healing119.id.

## Fitur

- Onboarding untuk membantu memilih area yang ingin diperhatikan.
- Brain Forest: refleksi kebiasaan digital, jeda singkat, dan ide aktivitas pengganti.
- Focus Kingdom: pemecah tugas, timer fokus, dan catatan gangguan.
- Misi yang dapat dikerjakan lewat alat di aplikasi atau secara offline.
- Riwayat aktivitas dan ringkasan perkembangan.
- Ekspor, impor, dan penghapusan data.
- Mode tamu serta sinkronisasi Supabase opsional.

## Teknologi

- Next.js App Router
- React dan TypeScript
- Tailwind CSS
- Supabase (opsional)
- Vitest dan Testing Library

## Menjalankan secara lokal

Persyaratan: Node.js 22 dan npm.

```bash
git clone <URL_REPOSITORY>
cd bloom
npm install
npm run dev
```

Buka http://localhost:3000. Tanpa konfigurasi Supabase, aplikasi berjalan dalam mode tamu.

## Konfigurasi Supabase (opsional)

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Jalankan `supabase/schema.sql` pada proyek Supabase.
4. Aktifkan metode masuk melalui email dan atur URL redirect aplikasi.
5. Jika fitur hapus akun digunakan, deploy Edge Function pada `supabase/functions/delete-account`.

Jangan masukkan `service_role` key ke variabel yang diawali `NEXT_PUBLIC_` atau ke repository.

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat build produksi |
| `npm start` | Menjalankan build produksi |
| `npm run lint` | Memeriksa aturan ESLint |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm test` | Menjalankan tes |
| `npm run smoke` | Memeriksa rute pada server produksi |
| `npm run check` | Menjalankan seluruh pemeriksaan di atas |

## Struktur utama

```text
src/app/          Halaman dan layout aplikasi
src/components/   Komponen antarmuka dan fitur
src/lib/          State, skema, misi, keselamatan, dan integrasi
supabase/         Skema database dan Edge Function
scripts/          Skrip pemeriksaan
docs/             Catatan arsitektur
```

Penjelasan alur data dan modul tersedia di [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Catatan privasi dan keselamatan

- Mode tamu menyimpan data di browser pengguna.
- Sinkronisasi cloud hanya digunakan jika Supabase dikonfigurasi dan pengguna mengaktifkannya.
- Pemeriksaan teks berisiko menggunakan aturan berbasis pola, bukan penilaian klinis. Hasilnya tidak menjamin semua kondisi berbahaya terdeteksi.
- Data cloud dilindungi Row Level Security. Ini bukan enkripsi end-to-end.
- Sebelum digunakan secara luas, konten, nomor bantuan, dan mekanisme keselamatan perlu ditinjau oleh pihak yang kompeten.

Laporan kerentanan keamanan dapat dikirim sesuai panduan di [`SECURITY.md`](SECURITY.md).

## Lisensi

MIT. Lihat [`LICENSE`](LICENSE).
