# KonsepSTIFIn V23 RC1 · 16 Desember 2026

## Satu deploy dari V22
1. Cadangkan PostgreSQL, volume dan commit dd5cb6f. Bandingkan perubahan repo bila ada.
2. Ekstrak Update-V22-ke-V23.zip di akar repo, sejajar package.json. Commit dan push sekali. ZIP Full hanya alternatif. Tunggu Coolify healthy.
3. Di terminal aplikasi /app jalankan satu kali

```sh
node scripts/partner-work.mjs
```

Pastikan muncul 056 OK · Agenda mitra siap. Skrip boleh dijalankan ulang. Jika gagal, periksa DATABASE_URL, hak CREATE dan tabel platform_users. Periksa Pengaturan → Ringkasan → Diagnostik V23. Tidak perlu mengulang 055, mengimpor PDF atau mengatur ulang pembayaran.

## P01 · Membantu member masuk
Di /admin/pengaturan#member-terdaftar cari email. Jika sudah aktif tetapi pengguna lupa sandi, verifikasi pemilik dahulu, pilih Reset kata sandi, isi minimal 12 karakter dan periksa alamat email pada dialog. Semua sesi akun itu dicabut. Fitur ini tidak mengirim sandi. Gunakan saluran pribadi yang terverifikasi. Jika belum aktif, superadmin dapat mengaktifkan kembali peserta biasa termasuk peserta yang juga affiliate. Promotor mengikuti alur aktivasi jaringan. Peran khusus seperti pengelola cabang tetap di menu penugasan.

Untuk memberikan akses manual, superadmin memilih Beri akses produk, memilih kelas atau ebook terbit, mengisi alasan, lalu memeriksa akun dan judul sebelum menyetujui. Tindakan ini tidak membuat tagihan. Akses yang masih aktif untuk produk sama akan ditolak. Gunakan tindakan ini hanya setelah kelayakan dikonfirmasi.

## P02 · Aktivitas dan CRM
Di Marketing Kit, centang kegiatan yang selesai dan muat ulang dengan akun yang sama di perangkat kedua. Agenda V23 disimpan per akun dan tanggal WIB. Centang lokal V22 tidak dipindahkan otomatis agar tidak mengirim catatan lama yang semula pribadi. Di /akun/cabang, buka Agenda promotor untuk melihat jumlah hari serta kegiatan pada bulan pilihan menurut pemetaan cabang saat ini. Hitungan bersumber dari laporan mandiri, bukan jumlah penjualan.

Di daftar prospek, buka Riwayat laporan saya untuk sepuluh laporan terbaru milik sendiri selama masih ditugaskan dan ada izin berbagi. Pengingat tampil saat daftar ditampilkan atau dimuat ulang. Tidak ada pesan WhatsApp otomatis.

## P03 · Produk dan pemeliharaan
Pratinjau produk menunjukkan penggunaan sampul bawaan, panjang deskripsi dan status harga. Gunakan tautan editor untuk manfaat, FAQ dan SEO. Inventaris V22 tetap menyediakan filter sampul, deskripsi dan draf. Diagnostik menunjukkan versi PostgreSQL serta keberadaan bagian skema akses, CRM, profil dan agenda. Ini pemeriksaan struktur terbatas.

## Masih perlu diuji
Utamakan alur masuk ulang akun lama dan akses produk setelah pembayaran. Uji lintas perangkat dan pembatasan antarcabang pada akun uji. Kualitas setiap sampul, video dan halaman produk masih perlu tinjauan editorial. Belum ada perubahan konfigurasi Doit.id atau transaksi produksi.

## Pemulihan
Kembali ke commit V22 jika diperlukan. Tabel tambahan ks_partner_work dapat dibiarkan. Kembali ke kode lama tidak membatalkan reset sandi, perubahan status atau pemberian akses.
