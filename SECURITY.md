# Kebijakan Keamanan

## Versi yang didukung

Proyek masih berstatus MVP. Perbaikan keamanan diberikan untuk cabang `main`.

| Versi | Didukung |
| --- | --- |
| `main` | Ya |
| Rilis lama | Tidak |

## Melaporkan kerentanan

**Jangan membuka issue publik** untuk celah keamanan.

1. Buka tab **Security** di repo ini, lalu pilih **Report a vulnerability**
   (GitHub Private Vulnerability Reporting). Jika tombol itu tidak tersedia, hubungi pemilik repo lewat email di profil GitHub-nya.
2. Sertakan: deskripsi masalah, langkah mereproduksi, dampak yang kamu perkirakan, dan versi atau commit.
3. Kami berusaha membalas dalam 7 hari dan memberi kabar perkembangan perbaikan. Mohon beri waktu wajar sebelum mengungkapkan secara publik.

## Yang termasuk cakupan

- Kebocoran data pengguna, termasuk catatan jurnal di cloud.
- Pelanggaran Row Level Security di Supabase (akses ke baris pengguna lain).
- Kerentanan pada Edge Function `delete-account` (misalnya menghapus akun orang lain).
- XSS, injeksi, atau kebocoran kunci rahasia pada aplikasi atau repo.
- Kerentanan pada dependensi yang benar-benar bisa dieksploitasi di aplikasi ini.

## Masalah keselamatan pengguna (bukan celah teknis)

Jika kamu menemukan frasa berisiko yang **tidak terdeteksi** oleh `src/lib/safety.ts`, atau konten yang berpotensi
membahayakan pengguna, laporkan lewat templat issue **Konten dan keselamatan**. Hindari menulis detail metode
menyakiti diri di issue publik; cukup jelaskan polanya secara umum.

## Praktik yang kami pegang

- Hanya kunci `anon` Supabase yang dipakai di browser. Kunci `service_role` hanya ada di sisi server Supabase.
- Data pengguna dibatasi Row Level Security dan skema memakai batas ukuran baris.
- Dependabot memantau dependensi npm dan GitHub Actions setiap minggu.
