# V19 • Koleksi ebook member
15 Desember 2026 · P01–P05 · Kandidat lokal berbasis paket V18

## Satu kali deploy

1. Cadangkan database PostgreSQL dan volume materi. Pastikan kode yang aktif sesuai V18. Jika ada perubahan lokal, tinjau selisih sebelum menggabungkan. Ekstrak Update-V18-ke-V19.zip ke akar proyek V18. Paket Full adalah alternatif untuk instalasi lengkap. Gunakan salah satu saja. Jangan masukkan ZIP buku atau PDF ke Git.
2. Pastikan akun database aplikasi bisa membuat tabel di schema aplikasi atau minta pengelola database membuat tabel berikut dan memberikan akses SELECT dan INSERT ke akun aplikasi. Pertahankan konfigurasi pembayaran dan volume lama. Sediakan ruang untuk sekitar 67 MB data tambahan, indeks, log transaksi dan cadangan. Push sekali, tunggu Coolify healthy.
3. Masuk sebagai superadmin ke /admin/kelas?section=products lalu buka **Impor 10 ebook STIFIn · Edisi 2026**. Pilih **Hasil Penjelasan PG Baru STIFIn Pusat.zip** asli tanpa dikemas ulang. Klik **Impor dan terbitkan gratis**. Tunggu laporan sepuluh judul. Bila koneksi putus, ulangi dengan arsip yang sama. Tidak perlu deploy ulang.
4. Periksa buku lengkap, Ti, lalu delapan tipe lainnya. Gunakan akun member untuk memilih produk gratis, mengaktifkan akses dan membuka kembali PDF dari area belajar. Coba juga dari ponsel. Pastikan tautan file tidak terbuka di jendela privat tanpa login.

```sql
CREATE TABLE IF NOT EXISTS learning_private_blobs (
  key text PRIMARY KEY, content bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

SHA-256 arsip asli c55c7bee44a1520d5c489e3387f4560ba538dff9b4969dcc73900a0fc28e79a1

## Yang berubah

- Penjelasan Hasil Tes STIFIn lengkap 174 halaman dan edisi Si, Se, Ti, Te, Ii, Ie, Fi, Fe dan In mendapat sampul, deskripsi, materi serta petunjuk akses. Semua Rp0 tanpa batas waktu untuk member yang mengaktifkan akses. Halaman produk dapat dilihat publik. Impor hanya untuk koleksi ini.
- Produk kosong yang cocok dilengkapi dengan ID lama. Konflik harga, materi berbeda atau kecocokan ganda menghentikan transaksi katalog. Potongan file yang sudah lolos verifikasi tetap tersimpan privat. Impor ulang melewati file yang sudah terpasang. Cadangkan tabel baru bersama database.
- Editor menempatkan file ebook bersama data dasar dan harga. Opsi pemasaran dapat dilipat. Katalog dan checkout memeriksa catatan file terbit. Pemeriksaan ini tidak mendeteksi file lama yang hilang dari disk.
- Pengaturan dibagi per topik. Untuk saat ini gunakan Moota sesuai konfigurasi yang ada. Biarkan Doit.id nonaktif sampai disetujui, kredensial siap dan webhook teruji. Periksa kembali Gateway setelah menyimpan. Tidak ada perubahan kredensial produksi.

## Prioritas sebelum promosi

1. Pastikan hasil impor benar dan uji unduh buku terbesar di produksi. Unggah Ti di V18 sebelumnya gagal dengan pesan umum. Penyebab belum terkonfirmasi. Impor baru memakai potongan maksimal 768 KiB. Unggah biasa tetap terbatas 20 MB.
2. Tinjau kelas yang ditandai berisi latihan umum. Ganti materi berulang dengan latihan sesuai judul. Isi semua kelas lama belum ditulis ulang. Uji pembelian berbayar dan aktivasi akses lewat Moota sebelum membuka kampanye.
3. Pantau pemakaian memori saat banyak pembaca membuka PDF lengkap bersamaan. Versi ini merakit satu PDF di memori per permintaan.

## Pemulihan

Sebelum ada file baru, kode dapat dikembalikan ke V18. Setelah impor atau unggahan tersimpan di database, pertahankan pembaca pg19/ dan db19/ saat memperbaiki kode. V18 tidak dapat membacanya. Jangan menghapus tabel atau menimpa pesanan baru dengan cadangan lama. Uji pemulihan di salinan terpisah terlebih dahulu.

## Hasil uji lokal

Build produksi berhasil. Vitest mencatat 529 lulus dan 6 dilewati. Uji HTTP standalone dengan PG19_ZIP dan PGlite sementara berhasil setelah proses latar diuji terpisah untuk menghindari benturan sesi tunggal PGlite. Termasuk registrasi, keranjang, pembayaran simulasi, pemulihan hak akses, impor dua produk lama dan delapan baru, impor ulang, penolakan bagian rusak, pembatasan akses, dan kecocokan SHA-256 sepuluh PDF unduhan. Belum mencakup beban PostgreSQL produksi, pembayaran nyata atau tampilan V19 di perangkat pengguna.
