# Arsitektur

Ringkasan cara kerja Bloom untuk kontributor.

## Gambaran besar

- **Next.js 16 (App Router)**, TypeScript strict, Tailwind CSS 4. Tidak ada backend sendiri.
- **Mode tamu:** seluruh state disimpan di `localStorage` lewat store di `src/lib/store.ts`.
- **Mode akun (opsional):** Supabase Auth (magic link) dan satu tabel `bloom_state` dengan Row Level Security.
- Halaman di grup `(app)` dibungkus `AppShell`, yang mengalihkan pengguna baru ke onboarding.

## State dan skema

`src/lib/schema.ts` mendefinisikan seluruh state dengan Zod: `profile`, `settings`, `completions`, `skips`, `entries`.
State divalidasi saat dibaca dari `localStorage`, saat impor, dan saat ditarik dari cloud.

- `entries` adalah catatan hasil alat (jurnal, timer, refleksi). Jenisnya dibatasi `TOOL_SLUGS`.
- `progress` (semua selain `entries`) dan `journal` (`entries`) disimpan di kolom terpisah di cloud.
  `journal` hanya terisi bila `settings.cloudSync` dan `settings.cloudJournal` keduanya menyala.

## Quest engine

`src/lib/quests.ts` menyimpan dunia (`WORLDS`), misi (`QUESTS`), dan logika pemilihan:

- `rankQuests` memilih misi dari area fokus pengguna, menyingkirkan yang baru dilewati (kurang dari sehari) atau masih dalam masa jeda (`cadenceDays`), lalu mengurutkan dari yang paling lama tidak dikerjakan. Misi yang cocok dengan jawaban onboarding didahulukan selama belum pernah dikerjakan.
- `pickMainQuest` mengambil misi utama untuk Home.
- `FOLLOW_UPS` memetakan jawaban pertanyaan lanjutan onboarding ke misi pembuka.
- XP dan level (`levelInfo`) menghargai usaha. Tidak ada streak atau hukuman.

Misi berjenis `tool` membuka alat di `components/tools`; misi `offline` menampilkan langkah-langkah dan meminta refleksi singkat.

## Alat

Setiap alat dibuat dengan `defineTool` (`components/tools/helpers.tsx`) dan didaftarkan di `registry.tsx`.
Alat menyimpan hasilnya lewat `api.submit(type, data, texts)`. Argumen ketiga (`texts`) berisi **semua teks bebas**
yang diketik pengguna: teks itu diperiksa `detectRisk` sebelum apa pun dianggap selesai.

## Keselamatan

`src/lib/safety.ts`:

- `detectRisk(text)` mencocokkan pola deterministik setelah `normalizeForRisk`.
- Jika terdeteksi, `ToolShell` menampilkan `SafetyCard` dan **tidak** memanggil `onDone`, sehingga misi tidak selesai dan tidak ada XP.
- `HELP` menyimpan nomor layanan dan tanggal verifikasi terakhir.

Aturan emas: alat baru yang menerima teks bebas **wajib** meneruskan teks itu ke `api.submit`.

## Sinkron

- `SyncProvider` menarik data saat login lalu mendorong perubahan dengan debounce.
- `src/lib/merge.ts` menyelesaikan konflik secara last-write-wins berdasarkan `updatedAt`.
- Menghapus data cloud: `deleteCloud`. Menghapus akun: `deleteAccount` memanggil Edge Function `delete-account`.

## Pengujian

| Lapisan | Lokasi | Isi |
| --- | --- | --- |
| Unit | `src/lib/*.test.ts` | store, merge, insights, quests, detektor risiko |
| Komponen | `src/components/flows.test.tsx` | alur onboarding, alur keselamatan, hapus data/akun, axe |
| Smoke | `scripts/smoke.mjs` | server produksi: semua rute 200, rute tidak valid 404 |
