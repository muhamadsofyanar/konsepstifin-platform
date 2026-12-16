# V27 · Kandidat peluncuran 1.0.0-rc.1 · 16 Desember 2026

## Satu deploy dari V26
Tunggu deployment V26 selesai. Pastikan /api/health menampilkan 0.26.0-rc.1 dan migrasi 056 sudah OK. Cadangkan PostgreSQL dan volume privat termasuk LEARNING_STORAGE_PATH. Simpan commit berjalan dan bandingkan perubahan repo. Ekstrak Update-V26-ke-V27.zip di akar repo, sejajar package.json. Commit dan push sekali. ZIP Full hanya alternatif. Tidak ada migrasi, impor ebook, atau perubahan konfigurasi gateway. Setelah healthy, pastikan /api/health menunjukkan 1.0.0-rc.1.

## Perubahan untuk pengguna
- Member mendapat pintasan produk, ebook dan pembelian. Panduan awal muncul jika belum ada akses. Lanjutkan belajar mengarah ke kelas pertama dalam daftar yang sudah dimulai tetapi belum selesai. Data peserta checkout bisa dilengkapi dengan autofill browser.
- Pemulihan mandiri memakai nomor WhatsApp login yang sudah tertaut bila layanan aktif. Kata sandi baru harus dikonfirmasi. Jika tidak aktif, tampilkan jalur bantuan. Jangan meminta kode OTP lewat chat.
- Promotor melihat jumlah kontak jatuh tempo dan belum dihubungi dari seluruh penugasan yang mendapat izin berbagi. Dua angka ini dapat tumpang tindih. Daftar detail tetap memuat hingga 100 kontak. Jatuh tempo dan kontak baru diprioritaskan. Agenda, komisi dan Marketing Kit lebih mudah ditemukan. Tombol berbagi membuka pilihan aplikasi bila tersedia atau menyalin pesan. Tidak ada kirim otomatis.
- BM melihat berapa promotor mencatat kegiatan dan jumlah pengajuan berstatus baru. Kegiatan dilaporkan sendiri oleh promotor.
- Superadmin melihat member baru dan promotor yang mengisi agenda serta pemeriksaan awal katalog digital. Periksa produk yang terbit tanpa deskripsi, kelas dengan kurang dari tujuh materi terbit berisi, ebook tanpa file tercatat dan sampul bawaan. Layanan dan isi video perlu diperiksa terpisah.
- Halaman checkout ditandai noindex. Tautan produk memakai sampul lokal untuk pratinjau bila tersedia. Aplikasi mencatat kesalahan server yang tidak tertangani melalui ks.request.failure dengan pola rute dan kode bila ada. Halaman pemulihan menyediakan tautan pembelian dan bantuan. Belum ada pengiriman alarm eksternal.

## Keputusan sebelum promosi
1. Periksa /admin/pengaturan#status dan jalankan pemeriksaan ebook. Cocokkan dengan katalog aktual, termasuk layanan, video dan harga. Tidak ada produk asli yang diubah oleh paket ini.
2. Gunakan akun uji pada HP sungguhan. Daftar dari tautan promotor, buka ebook gratis, simpan profil dan coba pemulihan memakai nomor tertaut. Verifikasi akses ulang tanpa kehilangan produk.
3. Jalankan satu pembayaran Moota yang disetujui. Cocokkan nominal, status lunas, satu akses aktif, referal dan komisi. Pertahankan Doit.id dijeda selama belum disetujui.
4. Uji pemulihan cadangan ke lingkungan terpisah yang tidak terhubung ke pembayaran atau pengiriman pesan. Cocokkan jumlah pengguna, pesanan, transaksi dan hak akses. Buka sampel PDF dari volume dan database. Jangan menimpa data produksi.
5. Jika lolos, mulai uji terbatas dengan 12 promotor dan 20 member. Catat waktu, versi, peran, langkah, hasil, dan penanggung jawab. Hentikan promosi apabila ada gangguan pembayaran, akses atau privasi. Catat tujuh hari penuh tanpa gangguan kritis sebelum rilis publik. Contoh mulai 18 Desember pukul 09.00 WIB berarti evaluasi paling cepat 25 Desember pukul 09.00 WIB.

## Pemulihan versi
Bila ada regresi, kembali ke commit V26 dan deploy kembali. Tidak ada perubahan skema. Jangan memulihkan database di atas transaksi baru tanpa rekonsiliasi.

## Pengujian lokal
Build berhasil. Node 275 lulus, Vitest 548 lulus dan 6 dilewati. Chromium memeriksa 19 halaman pada lebar 320, 390 dan 1440 piksel tanpa kesalahan halaman atau luapan horizontal di atas toleransi 2 piksel. Sepuluh PDF lulus dan satu ebook uji yang sengaja dibuat tanpa berkas berhasil ditandai. Uji pemulihan akun, akses kelas, pembayaran simulasi, ringkasan admin dan pemulihan snapshot PGlite lulus. Hasil ini belum menguji transaksi serentak di PostgreSQL produksi.
