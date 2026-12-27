# Dashboard 11 · Pencarian pesanan admin

> Arsip tahap 11. Ikuti [panduan dashboard saat ini](../../BACA-DULU-DASHBOARD.md) untuk pekerjaan baru. [Bukti pengujian versi ini](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/docs/dashboard-11) tersedia dalam riwayat Git.
13 Desember 2026 · P03 dan P12 · 0.12.0-beta.3

Sumber lengkap dari KonsepSTIFIn-Dashboard-10.zip dengan SHA-256 404e9d70693bd8dfcf604e26815af46bfc2d14055d85cd311f5759a83b33ed4a. Seluruh 17 checksum tahap 10 sesuai sebelum perubahan.

## Cara menggunakan
Buka /admin/pesanan. Cari sebagian atau seluruh nomor pesanan atau ID tagihan Doit.id. Huruf besar dan kecil diperlakukan sama. Gunakan maksimal 128 karakter berupa huruf Latin, angka, titik, tanda hubung atau garis bawah. Masukkan kode saja karena pencarian tersimpan di URL dan dapat muncul di riwayat peramban atau log server.

Pencarian dan penggantian status dimulai dari halaman pertama. Hapus pencarian mempertahankan status serta ID lead CRM. Klik nomor pesanan lalu Kembali ke daftar untuk melanjutkan dari halaman semula. Tautan rincian ini menyediakan alamat langsung tanpa filter.

## Verifikasi staging
1. Ekstrak ke direktori kosong. Jalankan `sha256sum -c docs/dashboard-11/source.sha256`. Bandingkan sumber server, simpan cadangan dan uji pemulihan. Pastikan kolom commerce_orders.doit dari migrasi 047 tersedia sebelum menguji pencarian, termasuk untuk nomor pesanan biasa. Lihat docs/dashboard-09/AKTIVASI.md bila belum diterapkan. Tidak ada migrasi tambahan.
2. Gunakan Node 24, npm ci, npm run typecheck, npm test dan npm run build -- --webpack. Gunakan data simulasi terpisah. Cek /api/health serta pengalihan tamu ke login.
3. Dengan akun admin, uji sebagian nomor pesanan lama tanpa Doit dan ID tagihan Doit. Coba status berbeda, dua lead berbeda, hasil kosong, dan lebih dari 25 hasil. Pastikan urutan, jumlah dan tautan kembali benar. Periksa di ponsel dan desktop.
4. Ukur waktu pencarian pada volume representatif. Pencocokan sebagian kode dapat memindai banyak baris. Bandingkan dengan daftar tanpa pencarian sebelum aktivasi.

## Pemulihan
Kembalikan image tahap 10 dan buka ulang /admin/pesanan tanpa parameter q. Pertahankan konfigurasi, storage, ledger, webhook dan skema database.
