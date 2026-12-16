# V29 · 1.0.0-rc.3 · 16 Desember 2026

## Satu deploy dari V27
Simpan commit berjalan dan cadangkan database serta volume privat. Periksa perbedaan repo bila ada perubahan sendiri setelah V27. Ekstrak Update-V27-ke-V29.zip di akar repo sejajar package.json. Commit dan push sekali. Tidak perlu memasang V28 terpisah atau menjalankan migrasi baru dari V27 dengan 056. Pastikan /api/health menunjukkan 1.0.0-rc.3. Jika bermasalah, deploy ulang commit V27. Hindari menimpa transaksi baru.

## Cek hasil
1. /akun/profil lalu /akun/ebook. Pilih bacaan Ti, simpan dan buka perpustakaan. Kelas terbit dengan awalan Ti dan materi terbit dapat muncul. Tanpa tes, rekomendasi mencari Dasar STIFIn. Jika sudah tes tanpa kode, rekomendasi mencari Memahami hasil tes. Pencocokan memakai judul dan pilihan tersimpan, tanpa menebak hasil. Kelas milik member langsung dibuka, lainnya melalui halaman produk.
2. /akun/mitra?tab=growth. Pilih klien, promotor, member atau produk digital. Pilih jenis pesan Status WhatsApp atau Facebook, sesuaikan kanal, periksa pratinjau dan salin pesan. Pulihkan contoh pesan mengganti teks yang sedang diedit. Bagikan hanya kepada yang bersedia. Tidak ada pengiriman otomatis.
3. /admin/pesanan. Bandingkan Tanpa simulasi, Hanya simulasi dan Belum lunas. Filter terakhir hanya menghitung pesanan terbit nonsimulasi dengan saldo di bawah total. Penanda simulasi mengikuti database. Entri uji manual tanpa tanda masih perlu ditelusuri. Tidak ada penghapusan.
4. /admin/kelas?section=products. Periksa harga tersimpan dan publik, khususnya skema promo Family Test. Tinjau draf dan pratinjau sampul otomatis. Fitur V28 ikut dalam paket ini. Tidak ada file sampul khusus baru.

## Audit opsional setelah deploy
Di terminal aplikasi Coolify jalankan satu kali jika perlu.

    node scripts/audit-launch.mjs

Skrip hanya membaca database. Tabel pertama berisi hingga 100 ID pesanan lunas tanpa akses aktif langsung ke produk terkait. Periksa kedaluwarsa, pencabutan, bundel dan antrean aktivasi sebelum mengambil tindakan. Tabel kedua menampilkan kelas dengan draf, format URL yang perlu dicek atau URL video berulang. Tidak menguji pemutaran video. Jangan kirim log berisi data pelanggan ke ruang publik.

## Sebelum promosi
- Coba akun uji dari tautan promotor di HP, akses ebook gratis dan masuk ulang.
- Setelah otorisasi pemilik, uji satu transaksi riil lewat Moota. Cocokkan nominal, status lunas, satu akses aktif, referral dan komisi. Pastikan Doit.id tetap dijeda sampai disetujui.
- Periksa sampel video, harga keluarga, pemulihan WhatsApp serta pemulihan cadangan di lingkungan terisolasi. Bila lolos, uji terbatas tujuh hari sebelum evaluasi peluncuran.
