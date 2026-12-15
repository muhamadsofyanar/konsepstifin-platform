# KonsepSTIFIn V3

Versi lengkap termasuk V2. Salin isi folder KonsepSTIFIn ke root proyek, sejajar dengan package.json dan Dockerfile. Periksa selisih terhadap main terbaru sebelum merge. Pertahankan konfigurasi environment dan database milik server. Tidak ada migrasi tambahan untuk V3.

## Pemeriksaan di staging

1. Buka / dan /tes-stifin. Periksa angka dan periode dari promo aktif, termasuk perbedaan skema pusat dan cabang. Pilih paket kedua dan periksa skema pada formulir sebelum mengirim.
2. Buka /belajar?tab=catalog. Coba filter jenis, topik, harga, pencarian, pengurutan, reset, halaman berikutnya dan produk yang belum memiliki harga.
3. Periksa produk digital melalui /produk/[slug] dan checkout sebagai tamu, peserta tanpa akses dan pemilik. Uji pembayaran di sandbox penyedia pembayaran.
4. Masuk /akun sebagai member dan promotor. Periksa tiga pintasan materi aktif, tugas promotor, pembelian, sertifikat dan bantuan. Periksa akun cabang di /akun/cabang.
5. Buka materi di /belajar/kelas/[id]. Periksa mode fokus, pembesaran teks, video, unduhan dan pembatasan materi. Coba akses yang kedaluwarsa.
6. Periksa /jadi-promotor, /affiliate dan /akun/mitra. Verifikasi referral serta alur WhatsApp sebelum memasang iklan.

## Batas uji

Build Next.js dan 34 tes terarah lulus. Seluruh suite lama belum dinyatakan lulus. Data katalog produksi, sesi nyata, pengiriman lead, referral serta transaksi tidak tersedia dalam uji lokal. Foto layar dashboard memakai data contoh. V3 memperbarui tampilan dan navigasi di atas sistem yang sudah ada. Materi dan harga terbit tetap dikelola dari admin.
