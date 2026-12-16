# KonsepSTIFIn V26 · Kandidat uji terbatas · 16 Desember 2026

## Satu kali deploy
Terakhir terkonfirmasi V23 (926bcd8) dan migrasi 056 OK. Bila belum ada deployment lain, gunakan Update-V23-ke-V26.zip. Jika sudah memasang V24 atau V25, pilih ZIP yang dimulai dengan versi tersebut. Jangan menumpuk patch. Berkas Full merupakan alternatif. Bandingkan perubahan pada repo, simpan commit awal, cadangkan database dan volume berkas sebelum deploy. Ekstrak satu patch di akar repositori, sejajar package.json. Commit dan push ke main sekali. Tunggu Coolify healthy. Tidak perlu migrasi baru, impor PDF atau perubahan kunci pembayaran.

Buka /api/health dan periksa version 0.26.0-rc.1. Buka /admin/pengaturan → Ringkasan → Diagnostik V26 sebagai superadmin. Periksa struktur LMS, CRM, profil, dan agenda. Klik Periksa file ebook terbit. Catat jumlahnya dan periksa judul yang ditandai. Jangan menjual buku jika file belum terbaca.

## Apa yang diperbaiki
- Keranjang mengarahkan pemilik ebook atau kelas langsung ke materi. Checkout beberapa produk memakai kontak profil yang tetap bisa diubah dan otomatis menggunakan satu-satunya gateway yang tersedia. Setiap produk tetap memiliki tagihan sendiri.
- Diagnostik superadmin memeriksa file terbit, tanda awal PDF, dan kecocokan hash untuk berkas database. Pemeriksaan tidak mengubah akses atau menambah hitungan unduhan. Hasil ini tidak menilai kualitas konten atau keutuhan semua halaman PDF lokal.
- Pengujian rilis menambahkan pemeriksaan browser opsional, uji penolakan akses diagnostik untuk member dan pemulihan data uji. Panduan fitur sebelumnya tersedia di BACA-V24.md dan BACA-V25.md.

## Keputusan peluncuran
Tahan promosi berbayar sampai pemeriksaan P0 selesai. Gunakan akun uji terpisah dan catat tanggal, peran, hasil, nomor pesanan bila relevan, dan penanggung jawab. Jangan salin kata sandi atau kunci ke laporan.

| Prioritas | Bukti yang dibutuhkan | Status produksi |
|---|---|---|
| P0 | Versi aktif, diagnostik dan berkas ebook sesuai inventaris | Menunggu deploy |
| P0 | Daftar, simpan profil, login ulang dan gunakan satu ebook dari HP | Belum dikonfirmasi |
| P0 | Transaksi Moota yang disetujui, nominal sesuai, akses tepat sekali, referral dan komisi cocok | Belum dikonfirmasi |
| P0 | Pemulihan salinan PostgreSQL dan volume ke lingkungan terpisah, sampel pesanan dan PDF sesuai | Belum dikonfirmasi |
| P1 | Promotor memeriksa referral dan jadwal, BM hanya melihat cabangnya | Uji lapangan diperlukan |
| P1 | Tinjau judul, harga, video dan sampul semua produk yang akan dipromosikan | Belum tuntas |

Setelah P0 lulus, mulai uji terbatas. Target peserta 12 promotor dan 20 member. Catat gangguan harian. Tujuh hari berturut-turut tanpa gangguan kritis dihitung dari penggunaan nyata. Jika mulai 21 Desember pukul 09.00 WIB, tujuh hari penuh selesai 28 Desember pukul 09.00 WIB. Hentikan promosi jika pembayaran salah, akses gagal atau data terlihat oleh akun yang tidak berhak. Perbaiki lalu mulai ulang periode pengamatan. Tidak ada keharusan membuat V27 jika semua syarat sudah terpenuhi.

## Pemulihan
Jika perlu, kembalikan commit sebelum pembaruan dan deploy ulang. Tidak ada tabel baru di V24–V26. Jangan mengembalikan database lama di atas transaksi baru tanpa rekonsiliasi.

## Hasil lokal
547 tes lulus, 6 dilewati. Build dan smoke test lokal berhasil. Chromium memeriksa 16 halaman di tiga lebar layar tanpa halaman melebar atau galat skrip yang terdeteksi. Permintaan eksternal diblokir selama uji. Pemeriksaan 10 PDF cocok dan satu ebook simulasi yang sengaja tidak memiliki file ditandai. Akses member ke diagnostik ditolak. Reset kata sandi pada akun simulasi diikuti login ulang dan akses kelas berhasil. Pemulihan snapshot PGlite mempertahankan jumlah 12 akun, 15 pembelian, 14 hak akses dan 0 agenda pada data uji. Belum ada pemulihan PostgreSQL produksi, pengujian HP fisik, transaksi nyata, atau pemeriksaan manual seluruh katalog.
