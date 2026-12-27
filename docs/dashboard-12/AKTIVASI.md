# Dashboard 12 revisi • P05 • 13 Desember 2026

> Arsip tahap 12. Ikuti [panduan dashboard saat ini](../../BACA-DULU-DASHBOARD.md) untuk pekerjaan baru. [Bukti pengujian versi ini](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/docs/dashboard-12) tersedia dalam riwayat Git.

Dokumen ini menjelaskan integrasi workshop tahap 12. Kode sudah tersedia dalam repositori. Jangan menerapkan kembali patch lama.

1. Buat snapshot database staging. Gunakan skema sampai 047. Migrasi 048 lama tidak diperlukan untuk materi dan tidak perlu dihapus jika sudah diterapkan. Jangan jalankan preview-only.sql. Nonaktifkan AKADEMI_PREVIEW pada versi lama.
2. Jalankan psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/migrations/049-workshop-lms.sql pada salinan staging. Impor menambahkan materi teks wajib privat sebagai draf. Produk arsip atau hilang menghentikan transaksi. Impor melewati judul atau isi yang sama dalam modul yang sama. Periksa duplikat jika keduanya sudah diubah.
3. Jalankan npm ci, npm test, npm run build dan npm start dengan konfigurasi staging. Periksa /admin/kelas → Modul dan materi. Tinjau 4 sesi WSL 1, 12 WSL 2 dan 4 per modul WST Health, Learning, Tahfizh. Pastikan tidak ada materi contoh lama yang terbit. Tinjau dan terbitkan semua materi yang disetujui sebelum memberi akses. Produk juga harus terbit.
4. Di Peserta dan hak akses, berikan akses manual kepada akun terverifikasi. Satu akses WST mencakup ketiga tema. Jangan aktifkan bila izin peserta terbatas per tema. Pembayaran layanan tidak otomatis memberi akses. Daftar wajib pada akses lama tidak diperbarui otomatis.
5. Uji /belajar → kelas milik peserta. Periksa isi, progres, resume, penolakan akun lain dan akses kedaluwarsa. Tidak ada impor progres lokal, undangan latihan atau ujian simulasi. Jangan rilis sebelum uji staging lulus.
6. Untuk membatalkan di staging, kembalikan commit dan snapshot sebelum impor. Bila ada transaksi baru, hindari menimpa database dan arsipkan hanya materi tambahan setelah audit.

## Coolify
Gunakan patch ini saja pada basis asli. Simpan kedua file distribusi di luar repositori. Hindari git add . karena patch memuat sumber lama yang dihapus termasuk kunci soal. Pastikan git diff --cached --stat menunjukkan 25 berkas termasuk Dockerfile. Periksa cabang tujuan dan auto-deploy sebelum push. Gunakan staging terpisah dengan database salinan. Sesudah deployment staging, jalankan hanya 049 melalui klien SQL PostgreSQL dengan snapshot tersedia. Perintah identity:migrate mengulangi semua skrip dan tidak diperlukan untuk langkah ini. Periksa /api/health dan log worker. Ulangi untuk produksi hanya setelah verifikasi izin WST, akses dan progres di staging.
