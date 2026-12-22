# PROJECT BLOOM

Web wellness untuk Gen Z: petualangan hangat yang mengubah kebiasaan sehat jadi misi nyata.
Cakupan: pengenalan interaktif, maskot Kuncup, lima dunia utama (Hutan Pikiran, Kerajaan Fokus, Negeri Istirahat,
Akademi Pengetahuan, Pulau Kompas Hidup), ruang Jelajah Keajaiban, 33 alat, kartu belajar, sistem misi tanpa streak, Perjalanan, Profil & Privasi, serta login opsional (Supabase).

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Zod · Supabase (opsional) · Vitest.

## Menjalankan

```bash
npm ci               # instalasi persis sesuai package-lock.json
npm run dev          # http://localhost:3000
npm run lint          # pemeriksaan kualitas kode
npm run typecheck     # pemeriksaan TypeScript
npm test              # unit test logika inti
npm run build && npm start
```

Tanpa konfigurasi apa pun, aplikasi berjalan dalam **mode tamu**: semua data di `localStorage`.

## GitHub dan pemeriksaan otomatis

- Unggah **isi folder `bloom/`** ke root repository GitHub (jangan sampai menjadi `repository/bloom/src`).
- Sertakan `package-lock.json`; jangan unggah `node_modules`, `.next`, `.env.local`, atau file rahasia.
- GitHub Actions menjalankan `npm ci`, ESLint, TypeScript, unit test, dan production build pada setiap push/PR ke `main` atau `master`.
- Pastikan workflow **BLOOM CI** berstatus hijau sebelum deploy. Jika gagal, buka log langkah yang merah dan perbaiki error yang dilaporkan.
- Workflow CI diberi batas waktu 45 menit dan mengunggah diagnostik Playwright ketika gagal, agar penyebab error browser dapat ditelusuri.
- Jangan menganggap ZIP atau pemeriksaan statis sebagai bukti build berhasil. Status build, typecheck, unit test, dan E2E hanya dinyatakan lulus setelah seluruh langkah CI selesai dengan status hijau.
- Untuk Vercel, pilih framework Next.js dan root directory `./` jika source berada di root repository. Mode tamu dapat berjalan tanpa variabel Supabase.
- Jika mengaktifkan Supabase, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` melalui GitHub/Vercel Secrets atau Environment Variables; jangan pernah commit `.env.local` atau service-role key.

Catatan: CI memverifikasi instalasi, lint, tipe, unit test, dan build. Lulus CI bukan pengganti pengujian manual alur login, sinkronisasi Supabase, tampilan perangkat, dan seluruh interaksi di browser.

## Mengaktifkan login dan sinkron (opsional)

1. Buat proyek di Supabase, lalu jalankan `supabase/schema.sql` di SQL Editor (tabel `bloom_state` + Row Level Security).
2. Di Authentication, aktifkan Email (magic link) dan tambahkan URL situs ke daftar Redirect URLs (`https://domainmu/login`).
3. Salin `.env.example` menjadi `.env.local` dan isi `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Di Vercel, isi dua variabel yang sama pada Project Settings, lalu deploy.

Sinkron hanya jalan bila pengguna login **dan** menyalakannya di Profil. Jurnal punya sakelar sendiri (bawaan mati).
Sinkron membedakan cloud kosong dari kegagalan pull. Penulisan memakai compare-and-swap pada `updated_at`; event progres independen digabung sebelum retry. Bila pull gagal, aplikasi tidak menganggap cloud kosong dan tidak melakukan push.

## Struktur

```
src/app/(site)      landing, privasi & keselamatan, login
src/app/(app)       beranda, dunia, misi, alat, perjalanan, profil (dibungkus AppShell + gerbang onboarding)
src/app/onboarding  pengenalan adaptif
src/lib             schema (Zod), store, quests, safety, insights, supabase, merge
src/components      UI, maskot/ilustrasi SVG, alat per modul (components/tools)
supabase/schema.sql tabel + RLS
```

Menambah misi: tambahkan objek di `QUESTS` (`src/lib/quests.ts`). Menambah alat: buat komponen dengan `defineTool`,
daftarkan di `components/tools/registry.tsx`, dan tambahkan slug di `TOOL_SLUGS` (`src/lib/schema.ts`).

## Keselamatan dan etika (sesuai blueprint)

- Teks bebas dari alat diperiksa `detectRisk` (aturan deterministik, bukan LLM). Bila terdeteksi: gamifikasi berhenti dan kartu bantuan tampil.
- Tidak ada streak, hukuman, notifikasi, atau FOMO. Animasi dan gamifikasi bisa dimatikan.
- Ekspor cadangan mencakup data BLOOM, progres permainan, dan koleksi Jelajah; impor memvalidasi skema dan mengunduh backup kondisi saat ini sebelum mengganti data. Hapus per catatan dan hapus semua data tersedia di Profil/Perjalanan.

## Yang WAJIB dikerjakan sebelum rilis publik

1. **Tinjauan profesional.** Semua konten ditandai "draf, belum ditinjau ahli". Psikolog/klinisi harus meninjau misi, teks
   edukasi, dan `src/lib/safety.ts` (daftar kata kunci masih sederhana).
2. **Verifikasi nomor bantuan** di `HELP` (`src/lib/safety.ts`) secara berkala. 119 ekstensi 8 dan Healing119 tercantum pada informasi resmi Kemenkes; 112 disediakan sesuai cakupan pemerintah daerah.
3. **Kebijakan usia.** Saat ini pengguna wajib menyatakan usia 16+ (swa-deklarasi). Kebijakan untuk <18 tahun perlu tinjauan hukum.
4. **Hapus akun.** UI menghapus data cloud, tetapi akun Auth belum terhapus. Tambahkan Edge Function dengan service role bila diperlukan.
5. Keputusan terbuka dari blueprint: nama final, maskot final (Kuncup placeholder SVG), bahasa, dunia MVP, retensi data.

## Batas cakupan saat ini

AI Companion, notifikasi/PWA penuh, koleksi lintas dunia, dan integrasi screen time belum tersedia. Modul Negeri Istirahat, Akademi Pengetahuan, Pulau Kompas Hidup, lima permainan awal, tiga tantangan fokus, serta ruang Jelajah Keajaiban tersedia sesuai implementasi saat ini.

## Catatan modul Sleep, Learning, Compass

- Negeri Istirahat hanya berisi kebiasaan tidur umum. Tidak ada pembatasan tidur dan tidak ada klaim mengobati insomnia; teks mengarahkan ke dokter dan CBT-I bersama profesional.
- Kartu belajar (Leitner, kotak 1-5, jeda 0/1/3/7/14 hari) hanya tersimpan lokal dan tidak ikut sinkron cloud.
- Semua teks bebas di alat baru melewati detektor risiko yang sama. Daftar kata kunci tetap perlu ditinjau profesional.
- Dasar metode tiap misi ada di field `basis` pada `src/lib/quests.ts`. Semuanya masih draf, belum ditinjau ahli.

## Permainan mini

Lima permainan ringan, satu per dunia, masing-masing juga tersedia sebagai misi: Tukar Cepat (Hutan Pikiran), Bintang Jatuh (Kerajaan Fokus, tangkap/abaikan), Napas Bintang (Negeri Istirahat), Pasangan Kartu (Akademi Pengetahuan, memakai kartu pengguna, butuh 3 kartu), Sortir Nilai (Pulau Kompas Hidup). Permainan adalah latihan yang menyenangkan, bukan terapi. Tidak ada skor negatif atau hukuman; rekor hanya dibandingkan dengan diri sendiri. Bintang Jatuh punya tombol lewati bagi yang tidak nyaman dengan gerakan cepat.


## Misi offline

Checklist pada setiap misi offline harus dicentang seluruhnya sebelum pengguna dapat masuk ke refleksi dan menyelesaikan misi. Progres checklist ditampilkan secara langsung dan disimpan agar pengguna dapat melanjutkan nanti. Keluar dari misi tidak mengurangi progres atau XP.

## Permainan BLOOM

Halaman permainan mempertahankan lima permainan awal yang berada di dunia masing-masing: Tukar Cepat, Bintang Jatuh, Napas Bintang, Pasangan Kartu, dan Sortir Nilai. Halaman Permainan juga menyediakan tiga tantangan baru: Sasaran Fokus (60 detik), Uji Reaksi (lima ronde), dan Teka-teki Logika (Mudah/Menengah/Sulit). Progres tantangan disimpan lokal pada key `bloom-arcade-v2`. XP hanya diberikan saat rekor pribadi baru tercapai; hasil replay tetap masuk riwayat tetapi tidak memberi XP tambahan bila tidak melampaui rekor.

## Keselamatan dan privasi

- Teks bebas (termasuk kartu belajar) melewati pemeriksaan pola sebelum persistensi; bila terdeteksi kemungkinan sinyal risiko, teks tidak disimpan dan alur alat tidak memberi reward/penyelesaian.
- Pemeriksaan ini berbasis kata kunci, bukan diagnosis atau detektor darurat. False positive dan false negative tetap mungkin. Konten keselamatan dan kontak perlu tinjauan berkala oleh tenaga ahli/pemilik layanan sebelum publikasi.
- Data lokal divalidasi dengan Zod. Payload yang rusak disalin ke `bloom:v1:recovery` bila browser masih menyediakan ruang. Impor divalidasi dan pengguna mendapat unduhan backup sebelum pemulihan.
- Logout tidak menghapus data lokal. Penghapusan menyeluruh menunggu keberhasilan penghapusan cloud sebelum menghapus lokal; progres permainan dan koleksi Jelajah ikut dihapus serta disertakan dalam berkas cadangan JSON.
- Checklist misi offline tersimpan per misi dan digabung lintas perangkat. XP misi hanya diberikan sekali per ID misi; pengulangan tetap dapat dicatat tanpa farming reward.
- Frontend hanya menggunakan Supabase anon key dengan RLS; service-role key tidak boleh ditempatkan di browser. Progres permainan tetap berada di `localStorage`, sehingga skor lokal tidak dapat dianggap anti-cheat terhadap pengguna yang memodifikasi penyimpanan melalui DevTools.

## Batasan yang wajib ditangani sebelum rilis publik

- Penghapusan akun Supabase harus disediakan melalui server-side Edge Function/API terautentikasi; aplikasi ini tidak mengandung service-role key dan tidak dapat menghapus akun auth secara aman dari browser.
- Kebijakan usia 16+ dan naskah privasi perlu tinjauan hukum/privasi untuk yurisdiksi dan audiens target.
- Detektor keselamatan, naskah bantuan, dan nomor layanan perlu ditinjau berkala; detektor tidak boleh diposisikan sebagai alat diagnosis atau satu-satunya jalur bantuan.
- Sinkronisasi cloud memerlukan Supabase project, migration/schema yang sesuai, RLS aktif, dan pengujian dua perangkat nyata.

## Pengujian

```bash
npm ci --legacy-peer-deps
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e     # butuh Chrome; atau: npx playwright install chromium lalu PW_CHANNEL= npm run test:e2e
psql -v ON_ERROR_STOP=1 -d rls_test -f supabase/rls.test.sql   # database Postgres KOSONG, bukan produksi
```

## Deployment

1. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (opsional) dan `NEXT_PUBLIC_SITE_URL` **sebelum build** (nilai ditanam saat build, termasuk CSP).
2. Backup tabel `bloom_state` bila sudah berisi data, lalu jalankan `supabase/schema.sql` (aman diulang, tidak menghapus data).
3. `npm ci --legacy-peer-deps && npm run build && npm start`, atau deploy ke Vercel.
4. Uji login OTP dan sinkron dengan dua akun dan dua perangkat di staging.

Rollback: deploy ulang versi sebelumnya. Perubahan schema hanya mencabut hak berlebih, jadi kompatibel dengan versi lama.

## Jelajah Keajaiban

Halaman `/wonder` menambahkan dunia eksplorasi berbahasa Indonesia dengan ensiklopedia interaktif tentang hewan, tumbuhan, bumi, antariksa, dan sains. Pengunjung dapat membuka kartu fakta, memainkan kuis pengetahuan, memecahkan teka-teki petunjuk alam, serta menyusun rantai makanan sederhana. Koleksi penemuan dan poin jelajah disimpan secara lokal di browser pada key `bloom-wonder-progress-v1`; progres ini tidak disinkronkan ke cloud dan tidak menambah XP misi BLOOM. Hadiah poin tantangan hanya diberikan sekali untuk setiap tantangan yang sudah diselesaikan.

Navigasi utama dan nama lima dunia telah dilokalkan ke Bahasa Indonesia. Istilah teknis seperti XP, Supabase, localStorage, dan nama merek BLOOM tetap dipertahankan bila diperlukan.


### Pengujian browser (E2E)

Jalankan `npx playwright install chromium` satu kali, lalu `npm run test:e2e`. GitHub Actions juga memasang Chromium dan menjalankan pengujian desktop serta mobile setelah production build. Jika pengujian gagal karena WebGL tidak tersedia di runner, periksa log browser dan pastikan runner menggunakan akselerasi/software rendering yang didukung.
