# V31 • Mailketing • 1.0.0-rc.5

Pembaruan dari KonsepSTIFIn-V30.zip (1.0.0-rc.4). Gunakan satu paket. ZIP Update berisi berkas perubahan di akar repo. ZIP lengkap berisi folder KonsepSTIFIn-V31. Jangan menumpuk kedua ZIP atau mengunggah ZIP mentah ke GitHub.

## Pasang
1. Simpan commit lama dan cadangan database. Ekstrak Update di salinan repo V30 sejajar package.json, periksa perubahan lokal termasuk Dockerfile, commit dan deploy ke staging.
2. Pastikan /api/health menampilkan 1.0.0-rc.5. Jalankan sekali di terminal aplikasi Coolify, di database yang sesuai.

    IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 057-mail-lists.sql

3. Setelah Applied 057-mail-lists.sql, buka https://konsepstifin.com/admin/pengaturan#integrasi sebagai Super Admin pada lingkungan tujuan. Tidak perlu memasukkan token lagi jika sudah tersimpan. Bila gagal, cek migrasi sebelumnya dan log aplikasi. Jangan mengirim token ke chat.
4. Setelah pengujian staging, ulangi pemasangan dan migrasi pada produksi. Untuk kembali ke V30, nonaktifkan semua pilihan, simpan, lalu deploy commit sebelum pembaruan. Tabel tambahan dapat dipertahankan. Perubahan pada kontak di Mailketing perlu ditangani di Mailketing sendiri.

## Pengaturan list

Buat dua list baru di Mailketing, lalu klik Ambil list dari Mailketing di aplikasi. Semua pilihan awal nonaktif. Pilih berdasarkan nama dan ID milik akun Anda.

| Aktivitas | Tujuan yang disarankan |
|---|---|
| Member baru | STIFIn Mulia — Member Baru |
| Akses gratis | STIFIn Mulia — Produk Gratis |
| Semua pemesan berbayar | STIFIn Mulia — Semua Pemesan (95072 bila masih sesuai) |
| Pembeli lunas | STIFIn Mulia — Pembeli Lunas (95073 bila masih sesuai) |

Klik Simpan pengaturan list. Pilihan ini terpisah dari simpan kredensial. Token berubah menghentikan pengiriman ke daftar lama sampai pemilik memeriksa dan menyimpan kembali. Sinkronisasi dimulai dari aktivitas setelah pilihan disimpan, tanpa impor kontak lama. Mengubah atau menonaktifkan tujuan membatalkan antrean lama yang belum dikirim. Proses yang sudah berjalan bisa selesai. Satu list yang dipakai beberapa aktivitas menerima kontak hanya sekali.

## Coba sebelum broadcast

1. Mulai dengan list uji tanpa kampanye. Daftar di /akun/daftar dengan email uji sendiri melalui formulir email dan kata sandi. Centang persetujuan opsional. Gunakan alamat yang berbeda untuk uji tanpa centang.
2. Di panel integrasi klik Muat ulang list dan riwayat setelah sekitar satu menit. Pastikan email dengan izin muncul di Subscriber Mailketing dan email tanpa izin tidak muncul. Worker mengambil satu pekerjaan per 10 detik, antrean panjang membutuhkan waktu tambahan.
3. Aktifkan produk Rp0 dengan akun uji. Periksa list gratis. Pembelian Rp0 termasuk kupon penuh. Pemesan dan pembeli lunas hanya mencakup pesanan LMS berbayar nonsimulasi yang berstatus issued. Pelunasan memerlukan saldo cukup serta akses aktif dari pembayaran. Pesanan CRM di luar LMS tidak tercakup.
4. Riwayat menampilkan 20 aktivitas terakhir dan jumlah status. HTTP 401 atau 403 mengarah ke masalah token atau izin. Untuk 404 periksa tujuan. Kegagalan sementara dicoba ulang hingga empat percobaan, lalu tersedia Coba lagi. Status Berhasil berarti API menerima kontak atau kontak sudah ada. Periksa hasil pengiriman email di Mailketing.
5. Untuk sambutan otomatis, siapkan autoresponder di Mailketing pada list Member Baru, cek pengirim, tautan berhenti berlangganan dan uji inbox. Hindari sambutan ganda jika satu orang mengambil produk gratis. Aktifkan kampanye hanya setelah pengujian.

## Batas cakupan

V31 hanya mengirim alamat email dari akun aktif dengan izin yang tercatat saat pendaftaran melalui formulir email. Tidak mengirim nomor HP atau hasil tes. Formulir mencatat persetujuan satu langkah, belum memverifikasi kepemilikan alamat. Login Google, WhatsApp, akun lama dan pembuatan akun admin tidak didaftarkan otomatis. Tidak mengubah StarSender maupun pesan transaksi. Anggota bisa menghentikan sinkronisasi berikutnya di /akun/profil. Untuk berhenti dari list yang sudah tersinkron gunakan tautan unsubscribe pada email Mailketing. Tidak ada penghapusan kontak jarak jauh atau sinkronisasi balik status berhenti berlangganan. Gunakan pengaturan pengecualian penerima Mailketing sebelum kampanye lintas list.

Referensi API v2 https://api.mailketing.co.id/docs/ • GET /lists dan POST /subscribers.
