# KonsepSTIFIn 0.16.1-rc.1 • Formulir layanan • 15 Desember 2026

Paket perubahan untuk V16 0.16.0-rc.1. Sumber acuan ialah ZIP V16 yang telah dibuat di sesi ini. Log produksi mencatat commit 55fdbe06d635272007da584b22ccbd2ea6e19f3c sehat pada 11.58 WIB. Kesesuaian setiap berkas di commit tersebut dengan arsip lokal belum diverifikasi.

## Pemasangan satu kali

1. Periksa /api/health. Jika versi aktif berbeda dari 0.16.0-rc.1 atau main punya perubahan lokal, bandingkan terlebih dahulu. Simpan commit sehat untuk pemulihan.
2. Ekstrak isi ZIP ke root repo V16. Timpa hanya berkas yang disertakan. Pertahankan seluruh berkas V16 lain, termasuk private/v15, Dockerfile, konfigurasi dan materi. Jangan mengganti seluruh repo dengan paket kecil ini.
3. Commit seluruh perubahan sekaligus, termasuk package.json dan package-lock.json. Jalankan satu deployment. Periksa /api/health untuk versi 0.16.1-rc.1. Tidak ada migrasi tambahan.
4. Untuk menyimpan kota, pastikan migrasi 053 V16 telah diterapkan. Jika belum, buat backup lalu jalankan dari container aplikasi yang benar dengan DATABASE_URL tersedia.

```sh
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 053-member-region.sql
```

Jika perlu membatalkan, kembalikan commit V16 yang sehat. Kolom domisili dan kontak yang tersimpan dapat dipertahankan.

## Apa yang berubah

- Sebelumnya nama promotor dibaca melalui portal yang juga mengolah prospek. Sekarang formulir hanya meminta identitas, peran dan kontak milik akun yang masuk. Kota berasal dari wilayah yang telah dipilih atau profil. Area layanan promotor tidak dianggap sebagai domisili.
- Untuk akun lama, isi data satu kali di mode Untuk saya sendiri dan centang Simpan nama, WhatsApp, dan kota ke profil saya. Setelah permintaan berhasil, lihat pemberitahuan penyimpanan. Jika tidak dicentang, kontak profil tidak berubah. Tanpa migrasi 053, nama dan WhatsApp dapat disimpan tetapi kota belum tersimpan.
- Kontak lengkap bisa dibuka melalui Lihat atau ubah. Mode atas nama calon peserta tidak menyalin kontak pribadi dari profil, tidak menyediakan opsi simpan profil, dan meminta persetujuan baru. Peralihan mode mengatur ulang isian peserta.
- Nama layanan menjadi judul. Ringkasan paket menampilkan jumlah peserta dan harga. Persetujuan tetap terpisah. Tombol kirim selalu berada di bawah panel. Hanya isi yang bergulir. Pengiriman cepat menunggu sisa batas 1,5 detik untuk menghindari penolakan formulir.
- Formulir ini mencatat permintaan layanan untuk ditindaklanjuti tim. Pembayaran, akses kelas, komisi, dan harga paket tidak diubah.

## Prioritas berikutnya

1. Uji akun lama dan baru di produksi dengan izin pengguna. Pastikan kontak yang telah disimpan muncul lagi setelah login ulang. Lihat status penyimpanan sesudah pengajuan, terutama bila akun mempunyai nama promotor tetapi belum memiliki profil kontak.
2. Pisahkan kebutuhan promotor aktif yang ingin bantuan ID atau alat dari pendaftaran calon promotor. Saat ini kedua kebutuhan masih memakai jalur calon promotor. Tentukan alur CRM dan pesan tindak lanjut sebelum mengubah kategori.
3. Tambahkan riwayat status permintaan layanan dan pilihan melanjutkan isian yang belum dikirim, dengan perlindungan data peserta pada perangkat bersama.

## Hasil lokal

Build produksi Next.js berhasil. 40 uji formulir dan layanan terkait serta satu uji tambahan akun dengan PGlite lulus. Di Chromium lokal, formulir paket keluarga dengan kontak lengkap muat tanpa menggulir pada 390 × 750 dan 850 × 940. Simulasi beralih peserta dan mengirim permintaan berhasil. Jalur konsultasi promotor menampilkan tombol dan persetujuan berbagi opsional. Data akun dan pengiriman disimulasikan. Belum ada pengajuan atau deployment produksi.
