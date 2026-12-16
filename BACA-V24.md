# KonsepSTIFIn V24 RC1 · 16 Desember 2026

## Pemasangan
Basis V23 commit 926bcd8. Migrasi 056 sukses sesuai keluaran terminal pengguna. Tidak ada migrasi tambahan. Cadangkan basis data dan volume, bandingkan perubahan lokal, ekstrak Update-V23-ke-V24.zip di akar repo sejajar package.json. Commit dan push sekali. Tunggu Coolify healthy. ZIP Full hanya alternatif. Tidak perlu impor ulang buku.

## Pemeriksaan setelah deploy
1. Di /admin/kelas?section=products pilih Periksa galeri produk. Gulir galeri untuk memuat gambar. Tinjau sampul, harga, isi, deskripsi dan halaman publik. Filter Gagal memuat sampul berlaku untuk produk digital nonarsip dengan gambar yang gagal dimuat selama sesi halaman ini. Catatan tersebut hilang saat halaman dimuat ulang. Simpan CSV hasil filter sebelum beralih halaman. Sampul bawaan tetap valid bila memang diinginkan.
2. Di ruang belajar pada dashboard akun dengan beberapa akses, coba cari judul dan pilih jenis materi. Filter progres dan jenis bekerja bersamaan. Jika hasil kosong, pilih Tampilkan semua. Periksa tautan materi terakhir.
3. Di daftar prospek promotor, jadwal hari ini dan yang jatuh tempo diurutkan dari waktu paling awal. Waktu diperbarui tiap 30 detik ketika halaman terbuka. Perubahan data dari perangkat lain memerlukan muat ulang. Tombol WhatsApp disembunyikan untuk kontak ditutup, selesai atau meminta tidak dihubungi.
4. Untuk tindak lanjut mendatang, unduh dan impor file .ics satu kali ke kalender. Kalender menerima pengingat 10 menit sebelum jadwal, tergantung pengaturan aplikasi. Acara berdurasi 15 menit dan tidak memuat identitas prospek. File tidak tersinkron otomatis. Jika jadwal atau izin berubah, hapus acara lama. Tidak ada pengiriman pesan otomatis.
5. Di /akun/cabang buka Agenda promotor. Rincian bulanan membedakan kegiatan prospek tes, rekrutmen, berbagi ebook dan penawaran kelas. Ini laporan mandiri, satu centang per jenis per hari, sehingga tidak dapat dipakai sebagai jumlah transaksi.

## Prioritas berikutnya
- P01. Cek masuk ulang dan akses pembelian dengan akun uji setelah reset. Jangan memakai akun member nyata untuk percobaan.
- P02. Tinjau setiap sampul dan video serta hasil ekspor. Filter mendeteksi kegagalan memuat gambar, bukan kualitas visual atau validitas video.
- P03. Uji impor kalender pada perangkat sasaran dan periksa cakupan data cabang. Pertahankan Doit.id nonaktif sampai disetujui.

## Pemulihan
Deploy ulang commit V23. Tidak diperlukan perubahan tabel. Hapus acara kalender yang sudah diimpor secara terpisah jika tidak diperlukan.
