# KonsepSTIFIn · Dashboard 13 · P05
13 Desember 2026 · kandidat rilis untuk staging, berbasis konsepstifin-platform-main (6).zip.

## GitHub dan Coolify

1. Bandingkan cabang tujuan dengan basis Dashboard 12. Jika ada perubahan sesudah ZIP dasar, gabungkan secara manual sebelum commit. Gunakan repositori privat karena berisi daftar promotor dan bank soal. Buat salinan database PostgreSQL dan catat commit sebelum pembaruan.
2. Pilih satu paket. Ekstrak Update dan unggah isinya di akar repositori yang sudah ada, dengan jalur src, scripts dan docs tetap utuh. Jangan unggah arsip ZIP sebagai satu file. Full untuk salinan lengkap atau clone lokal. Jika GitHub meminta penggantian file, periksa diff 17 berkas. Pertahankan konfigurasi dan volume. Kedua template hanya referensi visual.
3. Deploy commit ke staging melalui Dockerfile proyek. Gunakan Node 24 dan DATABASE_URL staging. Database harus sudah memiliki skema dan data katalog sampai migrasi 047. Skrip menyertakan 049 dan 050 dalam transaksi secara otomatis. 048 tidak diperlukan. Jangan jalankan ulang seluruh riwayat migrasi pada database lama.
4. Dari Terminal container aplikasi Coolify, jalankan simulasi pada jam sepi. Simulasi mengambil lock dan membatalkan transaksi. Nomor urut PostgreSQL bisa melompat.

```sh
cd /app
node scripts/academy/run.mjs --preview
```

5. Cocokkan pemilik 11 kode di AKUN-PROMOTOR.md dengan akun aktual. Simulasi memeriksa kode, peran promoter dan akun aktif. Nama cetak mengikuti daftar lama. Pastikan kode belum berpindah tangan. Bila kurang dari 11, transaksi dibatalkan. Tinjau harga draf, isi, ketentuan akses dan sertifikat sebelum menerapkan. Bila parameter sesuai, jalankan sekali pada database yang sama.

```sh
node scripts/academy/run.mjs --apply
```

6. Buka /api/health, /admin/kelas dan /belajar?tab=classes. Periksa akun cabang dan akun Yeni, lalu satu akun biasa. Coba tautan lama, buka materi, kirim jawaban salah dan benar, lihat progres, cetak PDF A4 lanskap di /belajar?tab=certificates dan buka tautan verifikasi. Pastikan pengguna tanpa akses ditolak. Setelah staging lolos, ulangi dengan snapshot baru, deployment dan perintah yang sama di produksi. Redeploy kode saja tidak mengubah data.
7. Bila gagal sebelum commit, seluruh transaksi dibatalkan. Setelah commit, hentikan penulisan, pulihkan commit lama dan snapshot yang sesuai. Bila ada pesanan baru, pulihkan snapshot ke database terpisah dan rekonsiliasi perubahan sebelum mengganti database aktif.

## Cakupan dan keputusan

- 20 target per akun pada katalog bawaan mencakup WSL 1, WSL 2, WST (Health, Learning, Tahfizh), ID dan alat, empat fundamental, tiga karier, empat bisnis dan lima promotor. BKS-HRA-40 termasuk bersama KHU-ABU-01 sampai 10. Akses baru tanpa kedaluwarsa. Akses aktif yang ada mempertahankan masa berlakunya. Penangguhan atau pencabutan tanpa akses lain menghentikan proses.
- Empat rekognisi internal per akun untuk WSL 1, WSL 2, ID dan alat, serta persiapan promotor. Kode KS-RPL memakai tanggal terbit aktual. Satu sertifikat per produk per orang menurut skema lama. Sertifikat terdahulu termasuk yang dicabut tidak ditimpa. Tidak ada transaksi fiktif, pengiriman alat, penerbitan ID, nilai, atau progres otomatis.
- Draf dalam cakupan kelas, paket terkonfigurasi dan empat layanan belajar diterbitkan. Berkas atau URL tidak valid yang belum memenuhi syarat, produk arsip, layanan lain serta e-book di luar cakupan tidak diterbitkan otomatis. Periksa sisa draf dan duplikasi nonidentik lewat admin. Salinan produk tanpa relasi dengan judul, harga, durasi dan isi yang tercakup di produk utama diarsipkan. Materi identik diarsipkan sambil mempertahankan progres. Modul contoh tersembunyi lama diarsipkan. Persentase progres dapat berkurang karena daftar wajib baru berlaku bagi akses aktif. Riwayat penyelesaian tetap tersimpan.
- Ujian formatif tiga butir, lulus dua. Progres menyimpan kelulusan, tanpa riwayat semua percobaan. Materi teks memakai satu tautan contoh YouTube dari migrasi 040, belum divalidasi pemutarannya. Ganti dengan video akhir di admin. Materi workshop adalah kerangka pelatihan internal. Tinjau klaim ilmiah dan kesehatan sebelum rilis publik.
- Aktivasi ulang bisa menerbitkan draf baru. Jalankan hanya saat dibutuhkan. Uji lokal dengan npm ci dan node scripts/academy/check.mjs pada mesin pengembangan. Jangan menjalankan check.mjs di container produksi karena memerlukan dependensi pengembangan.

## Hasil uji lokal

Build Next.js berhasil. Dari 120 tes LMS, 111 lulus pada putaran pertama, lima gagal dan empat terlewati. Setelah perbaikan tautan dan pengujian ulang dengan waktu persiapan database lebih panjang, seluruh kasus terdampak lulus. Uji PostgreSQL lokal menggunakan PGlite dengan dua kali aktivasi, satu produk dan satu materi duplikat buatan menghasilkan 49 produk, 576 materi nonujian, 51 ujian, 220 akses dan 44 sertifikat. Akun kurang dari 11 ditolak. Belum diuji dengan data dan container produksi.
