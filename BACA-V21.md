# KonsepSTIFIn V21 · 16 Desember 2026

## Satu kali deploy dari V20
1. Pastikan basis repo sesuai V20 (deploy 04f6079). Cadangkan PostgreSQL, volume berkas dan commit sekarang. Bandingkan perubahan lokal sebelum menimpa.
2. Ekstrak Update-V20-ke-V21.zip ke akar repo, sejajar dengan package.json. Commit dan push sekali ke main. Tunggu Coolify healthy. ZIP Full adalah alternatif, jangan pasang keduanya.
3. Migrasi 055 sudah berhasil berdasarkan log. Tidak perlu mengulangnya atau mengimpor PDF lagi. Tabel editor dibuat saat menyimpan pertama kali. Pastikan akun aplikasi bisa membuat tabel dan volume gambar persisten. Bila disk gagal ditulis, penyimpanan gambar cadangan memakai database. Doit.id tetap menunggu persetujuan. Konfigurasi pembayaran tidak diubah.

## Urutan pemeriksaan
- P01. Buka /akun/profil dengan akun lama yang semula gagal. Simpan WhatsApp, kota, kecamatan dan pilihan bacaan, muat ulang. Pastikan data tetap ada. Coba permintaan tes untuk diri sendiri dan untuk orang lain. Pastikan data pribadi tidak ikut tersalin ke peserta lain.
- P02. Periksa lima calon klien dan lima calon promotor yang terlambat mendapat respons pertama saat audit. Cek status terbaru dan persetujuan sebelum menghubungi. Di daftar mitra gunakan filter belum dihubungi dan jadwal hari ini (WIB).
- P03. Buka /admin/website sebagai superadmin. Pilih beranda atau produk, pratinjau HP dan desktop. Terbitkan satu perubahan yang diinginkan dan periksa di jendela privat. Pemulihan memuat satu versi sebelumnya untuk diterbitkan lagi. Ubah banner, pengantar, WhatsApp, FAQ dan SEO tanpa build ulang.
- P04. Buka inventaris /admin/kelas?section=products. Tinjau 4 latihan Akses Couple, 4 Akses Business & Career dan 3 Persiapan WSL 1. Terbitkan per kelas bila sesuai. Sistem menambahkan latihan pilihan sampai tujuh materi siap, melewati judul yang sama. Draf lama tetap perlu ditinjau. Cek dari akun peserta. Uji juga akses satu ebook gratis dan pesanan yang sudah lunas.
- P05. Periksa filter peran di direktori, sunting pesan promosi dan cek tautan referal. Ringkasan cabang menunjukkan aktivitas yang tercatat bulan ini. Nol registrasi dan penerimaan tidak membuktikan mitra tidak aktif di luar platform.

## Masih perlu ditindaklanjuti
Prioritaskan pemeriksaan profil produksi dan akses pascapembayaran. Audit sebelumnya mencatat 67 produk dan 10 ebook di perpustakaan. Belum semua video, sampul, tautan, tampilan HP dan transaksi nyata diverifikasi satu per satu. Penyebab pasti gangguan profil produksi belum dikonfirmasi. Pengujian tahap berikutnya mencakup alur pembayaran setelah persetujuan gateway, performa HP dan konversi per kampanye.

## Jika perlu kembali
Pulihkan commit V20 dan deploy. Tabel tambahan boleh tetap ada. Kembalikan latihan yang baru diterbitkan ke draf melalui editor bila diperlukan. Rollback kode tidak menghapus materi atau perubahan data.
