# Migrasi database

Pada versi 1.2.0-rc.1, [direktori migrasi](../scripts/migrations) memuat 59 berkas SQL hingga 059-member-foundation.sql. Nomor terakhir di Git tidak menunjukkan migrasi yang telah dijalankan di server.

1. Catat commit dan skema aktual. Cocokkan tabel, kolom, indeks dan data yang sudah tersedia dengan isi setiap migrasi yang relevan.
2. Cadangkan database serta file privat dan uji pemulihan di lingkungan terpisah.
3. Periksa efek setiap perubahan di staging, termasuk impor materi. Perintah `npm run identity:migrate` membaca semua berkas bernomor secara berurutan. Jangan menjalankannya sebagai pemeriksaan status pada database aktif.
4. Periksa pendaftaran, preferensi, pesanan, pembayaran, akses materi dan otorisasi setelah uji migrasi. Ikuti [panduan deployment](DEPLOYMENT-GUIDE.md) dan [rollback](ROLLBACK-GUIDE.md).

Pembersihan dokumentasi 27 Desember 2026 tidak menambah atau mengubah migrasi.
