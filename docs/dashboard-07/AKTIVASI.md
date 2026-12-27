# Tahap 7 | Aktivasi di staging

> Arsip tahap 7. Ikuti [panduan dashboard saat ini](../../BACA-DULU-DASHBOARD.md) untuk pekerjaan baru. [Bukti pengujian versi ini](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/docs/dashboard-07) tersedia dalam riwayat Git.

Paket kumulatif berbasis Dashboard 06. Pakai isi ZIP lengkap di branch pengujian. Pertahankan konfigurasi, volume dan data lama. Jangan menjalankan arsip patch atau migrasi lama. Untuk audit berkas, jalankan `sha256sum -c docs/dashboard-07/source.sha256` dari akar proyek.

## 1. Persiapan

Cocokkan commit server dengan basis proyek dan pastikan skema sebelumnya sudah lengkap. Catat versi yang aktif, cadangkan database serta konfigurasi dan uji pemulihan. Siapkan PostgreSQL staging terpisah. Gunakan Node 24 dan jalankan npm ci, npm run typecheck, npm test, serta npm run build -- --webpack. Gunakan PLATFORM_ORIGIN berbentuk origin HTTPS utama tanpa garis miring penutup. Pastikan proxy meneruskan Host dan mengganti header IP dari klien dengan alamat terpercaya.

## 2. Migrasi aditif

Set DATABASE_URL ke database staging yang tepat. Setelah backup terverifikasi, jalankan di akar aplikasi.

```sh
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 045-account-providers.sql
node scripts/audit-database.mjs
```

Verifikasi dua tabel tambahan dengan kueri berikut karena audit versi lama belum tentu memeriksanya.

```sql
SELECT to_regclass('public.platform_login_providers'),
       to_regclass('public.platform_login_challenges');
```

## 3. WhatsApp

Gunakan perangkat StarSender staging. Periksa kunci API perangkat pada pengaturan integrasi atau STARSENDER_API_KEY. Pastikan STARSENDER_API_URL menggunakan endpoint pengiriman resmi yang dipercaya. Aktifkan WA_LOGIN_ENABLED=true dan isi WA_OTP_SECRET dengan nilai acak privat, misalnya hasil perintah berikut.

```sh
openssl rand -hex 32
```

Simpan hasilnya di secret manager, jangan di repositori. Gunakan nilai yang sama di semua replika. Pertahankan nilai saat restart dan backup. Nilai ini juga digunakan untuk indeks nomor. Mengganti nilai tanpa rencana penautan ulang membuat tautan WA lama tidak ditemukan. Batasi permintaan pada proxy dan pantau kuota. Kode berlaku lima menit, maksimal lima percobaan per kode. Pengiriman ulang memiliki jeda satu menit dan batas enam permintaan per nomor per 15 menit, termasuk permintaan terlalu dini.

## 4. Google

Buat OAuth client tipe Web application untuk domain staging. Isi Authorized redirect URIs dengan origin yang sama ditambah /akun/google. Misalnya https://staging.example.org/akun/google. Gunakan klien dan domain produksi yang sesuai saat rilis. Siapkan consent screen dan pengguna penguji. Simpan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET pada konfigurasi server, tanpa awalan NEXT_PUBLIC. Gunakan domain utama untuk masuk melalui Google. Hindari pencatatan query string callback di log proxy.

Mulai ulang aplikasi setelah pengaturan. Kedua tombol bersifat independen dan hanya muncul saat konfigurasi terkait tersedia. Tampilan tombol belum membuktikan penyedia dapat dihubungi.

## 5. Verifikasi sebelum rilis

1. Uji akun email lama dan admin. Akun lama masuk dahulu, buka /akun/metode-masuk lalu hubungkan nomor atau Google dengan email yang sama. Tidak ada pencocokan otomatis dari daftar kontak CRM.
2. Daftarkan peserta baru melalui WA dengan nomor Indonesia dan email kontak unik. Hanya WA yang diverifikasi. Email kontak tidak otomatis menjadi kredensial login. Jangan menggunakannya sebagai bukti kepemilikan untuk pemulihan. Verifikasi penerimaan kode pada perangkat uji dan masuk kembali setelah logout.
3. Uji pendaftaran Google, pembatalan, masuk ulang dan tautan produk dengan next. Pendaftaran alternatif tidak menetapkan kata sandi pilihan pengguna. Untuk mencegah akun ganda, hubungkan metode kedua dari akun aktif.
4. Uji sesi kedaluwarsa, kode salah, kode lama, akun nonaktif, konflik nomor, duplikat email, referral dan akun admin. Pastikan data dan komisi tetap milik user_id lama. Uji pembatasan cabang dengan dua kepala cabang berbeda.
5. Uji filter CRM, perpindahan cabang, dashboard, kelas, pembayaran serta akses setelah refund di staging. Jangan mengirim pesan ke pelanggan nyata.
6. Periksa /api/health, error provider dan jumlah sesi. Jangan merekam kode OTP, cookie, token atau kredensial. Tantangan kedaluwarsa dibersihkan saat permintaan baru. Untuk nomor hilang atau berganti pemilik, siapkan prosedur verifikasi operator dan pencabutan sesi. Paket ini belum menyediakan lepas tautan mandiri.

## Rollback

Matikan WA_LOGIN_ENABLED dan kosongkan konfigurasi Google, lalu restart. Untuk mengembalikan kode, bangun ulang Dashboard 06. Jangan menjatuhkan tabel 045 atau memulihkan backup secara membabi buta. Akun yang hanya memakai metode baru memerlukan jalur pemulihan terverifikasi jika fitur dinonaktifkan. Penonaktifan metode tidak mencabut sesi yang telah terbit.
