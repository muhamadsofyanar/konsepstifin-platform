# V28 · Kandidat 1.0.0-rc.2
Paket dari V27 1.0.0-rc.1. Perubahan terpusat pada inventaris, tampilan sampul dan ringkasan admin.

- Buka Produk digital → Semua produk. Kolom harga tersimpan menampilkan harga katalog di bawahnya untuk layanan. Data dibaca saat tab dibuka atau dimuat ulang. Jika katalog gagal dibaca, harga ditandai belum terverifikasi. Harga katalog bisa menunjukkan paket promo termurah. Periksa jumlah peserta dan skema di halaman penawaran sebelum memberi penawaran.
- Ringkasan admin menghitung materi draf pada produk digital terbit, terpisah dari syarat minimum kelas. Gunakan filter Ada draf lalu Materi. Periksa video, hak akses dan isi sebelum terbit.
- Kartu CourseCover untuk kelas dan bundel tanpa gambar khusus mendapat variasi warna dan motif berdasarkan judul. Sampul unggahan tetap diutamakan. Tampilan otomatis tidak membuat berkas gambar untuk media sosial.
- Tidak mengubah harga, draf, transaksi, kontak, pengaturan pembayaran maupun skema basis data.

## Pemasangan ketika siap
Simpan commit V27 dan backup database serta berkas privat. Bandingkan repo dengan V27, ekstrak Update-V27-ke-V28.zip di akar repo lalu commit dan push satu kali. Tidak ada perintah migrasi tambahan. Periksa /api/health untuk 1.0.0-rc.2, /admin dan /admin/kelas?section=products. Cocokkan harga Family Test dengan /tes-stifin. Coba galeri dari HP lalu buka kelas dan ebook. Jika regresi, deploy kembali commit V27 tanpa menimpa transaksi.
