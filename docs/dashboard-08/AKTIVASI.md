# Konsep STIFIn | Tahap 8

> Arsip tahap 8. Ikuti [panduan dashboard saat ini](../../BACA-DULU-DASHBOARD.md) untuk pekerjaan baru. [Bukti pengujian versi ini](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/docs/dashboard-08) tersedia dalam riwayat Git.
Paket tahap 8 dibuat untuk versi 0.12.0-beta.3.

## Akun dan profil
Buka /akun/profil untuk mengelola nama, biodata, foto dan kontak. Foto JPG, PNG atau WebP maksimal 2 MB dan 16 megapiksel. Server memproses ulang gambar menjadi WebP 192 × 192. Kontak profil tidak menetapkan nomor untuk pemulihan. Akun mitra dapat menentukan target pendaftaran kumulatif.

Buka /akun/pulihkan dari halaman login. Gunakan nomor WhatsApp yang telah ditautkan. Verifikasi OTP dan tentukan kata sandi minimal 12 karakter. Sistem mengakhiri seluruh sesi lama. Akun admin dan super admin tidak memakai jalur ini. Jika nomor hilang, gunakan verifikasi operator. Buka /akun/metode-masuk untuk melepas Google atau WhatsApp memakai kata sandi yang valid. Pengguna yang belum punya kata sandi perlu memulihkannya dahulu. Melepas WhatsApp menghentikan pengingat belajar.

## Instalasi
1. Cocokkan commit server dan skema dengan paket. Cadangkan PostgreSQL dan konfigurasi, lalu uji pemulihannya. Siapkan lingkungan staging terpisah dengan Node 24. Ikuti docs/dashboard-07/AKTIVASI.md untuk konfigurasi Google dan StarSender. Pertahankan WA_OTP_SECRET yang sudah dipakai.
2. Pastikan migrasi sebelumnya, termasuk 045, sudah diterapkan. Gunakan DATABASE_URL staging. Jangan menjalankan ulang migrasi lama. Jalankan perintah berikut dari akar paket.

```sh
npm ci
npm run typecheck
npm test
npm run build -- --webpack
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 046-account-preferences.sql
node scripts/audit-database.mjs
```

3. Pastikan modul sharp tersedia di runtime untuk pemrosesan foto. Periksa kolom bio, avatar, referral_target pada platform_contact_profiles, tabel platform_learning_alerts dan fungsi ks_queue_learning_alerts serta ks_alert_allowed.
4. Biarkan LEARNING_WA_ALERTS=false sampai perangkat uji siap. Set true pada aplikasi dan worker untuk mengaktifkan notifikasi belajar. WA_LOGIN_ENABLED, WA_OTP_SECRET, API perangkat StarSender dan worker notifikasi yang sudah ada harus aktif. Mulai ulang keduanya. Pantau healthcheck dan antrean.
5. Gunakan akun uji untuk memeriksa pendaftaran melalui WA dengan persetujuan, aktivasi kelas dan pengingat tiga hari sebelum masa akses berakhir untuk akses lebih dari tiga hari. Periksa pembatalan setelah refund atau opt-out. Worker memeriksa kelas setiap lima menit dan mengikuti kebijakan jendela chat 24 jam. Notifikasi transaksi pembayaran tetap memakai alur Moota terdahulu. Persetujuan belajar tidak mengubah preferensi pembayaran. Kode OTP memakai jalur verifikasi tersendiri.
6. Uji unggah dan hapus foto, tautan login, akun nonaktif, dashboard dua cabang, grafik 7/30/90 hari, perhitungan komisi dan harga checkout. Rasio pendaftaran dihitung per 100 kunjungan tercatat, bukan persentase pengunjung unik. Rekomendasi member memakai jenis akses aktif.

## Pembatalan
Matikan LEARNING_WA_ALERTS pada server dan worker. Periksa antrean sebelum rollback. Tahan pengiriman lama yang masih pending atau awaiting_inbound dengan created_by='ks8' sebelum menghidupkan worker tahap 7 yang belum memeriksa persetujuan tahap 8. Tunggu pekerjaan sending selesai. Bangun ulang paket 07 dengan konfigurasi semula. Pertahankan tabel dan kolom baru. Jangan menghapus data pengguna atau memulihkan backup tanpa menilai transaksi setelah pencadangan.
