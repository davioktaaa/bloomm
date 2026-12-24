# PROJECT BLOOM — catatan diskusi (lanjutkan dari sini)

## 24 Des 2026: Psikotes & Tes IQ
Permintaan: soal psikotes banyak, soal cek IQ, lengkap, tampilan bagus.

Sudah jadi (halaman `/psikotes`, link dari Beranda dan Permainan):
- 11 jenis soal: deret angka, aritmetika, deret huruf, sinonim, antonim, analogi, klasifikasi, penalaran logis, matriks gambar, rotasi bentuk, ketelitian.
- 145 soal verbal tulis tangan; soal lain dibuat otomatis tiap mulai.
- Mode: Tes IQ Cepat (20 soal/15 mnt), Tes IQ Lengkap (50/40), Simulasi Psikotes Kerja (100/70), latihan per jenis dengan pembahasan langsung.
- Timer, navigasi nomor soal, hasil per kemampuan, pembahasan, riwayat (ikut terhapus saat "hapus data").
- Skor IQ = perkiraan latihan (70 + 65 x persentase benar), BUKAN IQ resmi.

File: `src/lib/psikotes.ts`, `src/lib/psikotes-bank.ts`, `src/components/PsikotesView.tsx`, `src/app/(app)/psikotes/page.tsx`, `src/lib/psikotes.test.ts`, `e2e/psikotes.e2e.ts`.

Teruji: 44 unit test, lint, typecheck, build, 54 test browser.

Tambahan (sesi 2): Tes Kraepelin/Pauli (20 lajur x 15 detik, `src/components/Kraepelin.tsx`); riwayat psikotes ikut ekspor/impor backup.

Belum ada: riwayat psikotes di sinkron cloud; tes kepribadian.

Cara jalankan: `npm ci && npm run dev`, buka `/psikotes`.

Untuk lanjut di akun lain: upload zip + file ini.
