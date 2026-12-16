# KonsepSTIFIn V22 RC1 · 16 Desember 2026

## Sudah aktif di produksi melalui admin V21
Inventaris memuat 67 produk terbit, terdiri dari 43 e-course, 10 ebook, 11 layanan dan 3 membership atau bundel. Setelah pemeriksaan daftar materi, 11 latihan pilihan diterbitkan. Akses Business & Career dan Akses Couple masing-masing bertambah empat latihan, sementara Persiapan WSL 1 bertambah tiga. Hasil setelah muat ulang menunjukkan masing-masing tujuh materi terbit. Sebelas draf lama tetap utuh. Jangan terbitkan lagi secara massal.

Audit bawaan turun dari tiga temuan ke nol. Pemeriksaan ini hanya mencakup aturan otomatis katalog. Kualitas setiap video, sampul dan isi tiap tautan belum diperiksa secara manual.

## Satu kali deploy dari V21
Cadangkan PostgreSQL, volume dan commit 5cd9e3d. Bandingkan perubahan repo jika ada. Ekstrak Update-V21-ke-V22.zip di akar repo sejajar package.json. Commit dan push satu kali. Tunggu status healthy. Tidak ada migrasi baru atau impor ulang. Gunakan paket Full hanya sebagai alternatif.

## Cek setelah deploy
1. /akun/profil — kolom dasar muncul sebelum data tambahan. Jika nama atau nomor kosong, akun dengan riwayat pesanan kelas yang memiliki data pembeli dapat mengambil data terakhir. Periksa sebelum menyimpan. Nama atau nomor yang telah terisi tidak ditimpa tombol ini. Wilayah diisi sendiri. Akun tanpa pesanan terkait tidak mendapat saran. Uji checkout dengan profil lengkap.
2. /admin/kelas?section=products — cari produk digital tanpa sampul, tanpa deskripsi, atau kelas dengan draf. Angka opsi mencakup inventaris digital nonarsip, hasil mengikuti kombinasi filter. Sampul bawaan mungkin tetap tampil ketika kolom sampul khusus kosong.
3. Di Marketing Kit mitra, pilih satu dari empat kegiatan hari ini. Periksa pesan dan tautan referral sebelum membagikan. Centang setelah dilakukan. Catatan tersimpan per kode mitra pada browser itu hingga pergantian tanggal WIB. Tidak ada pesan otomatis atau pelaporan centang ke BM.
4. /akun/cabang — tetapkan target bila diperlukan. Periksa kebutuhan rata-rata harian untuk bulan berjalan. Hitungan memakai sisa hari termasuk hari ini dan dibulatkan ke atas sampai dua desimal. Ini target hasil, terpisah dari kegiatan harian.
5. /admin/pengaturan#payment-gateway — periksa pratinjau konfigurasi. Pilihan utama muncul ketika dua gateway diaktifkan dan Doit.id siap dikonfigurasi untuk live. Pertahankan Doit.id nonaktif selama menunggu persetujuan. Tidak ada perubahan pada kredensial, tarif, atau mesin pembayaran.

## Urutan tindak lanjut
- P01. Pastikan pemilik akun lama dapat menyimpan profil, checkout tanpa mengulang data dan membuka pembelian. Penyebab profil 0/4 sebelumnya belum pasti. Jangan mengisi data anggota dari akun lain.
- P02. Periksa antrean calon klien dan promotor yang belum mendapat respons. Konfirmasi status serta izin kontak sebelum menghubungi.
- P03. Tinjau secara manual sampul, manfaat, video dan tautan dari perangkat HP. Bedakan draf lama dari materi baru sebelum merapikan kelas.
- P04. Setelah gateway disetujui, uji pembayaran dan aktivasi hak akses pada lingkungan uji dulu.

## Pemulihan
Deploy kembali commit V21 bila perlu. Latihan yang terbit di database tetap tersedia. Untuk menariknya, ubah hanya materi baru di modul Praktik terpandu menjadi draf. Tidak perlu memulihkan seluruh database.
