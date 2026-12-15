# V20 RC1 · Perpustakaan dan akses belajar
16 Desember 2026 · P01–P05 · Sumber paket V19. Belum dipasang di produksi.

## Cara memasang sekali di Coolify

1. Pastikan basis proyek V19 sesuai dengan repo yang sedang aktif. Cadangkan PostgreSQL termasuk learning_private_blobs dan penyimpanan berkas. Pertahankan perubahan lokal jika ada. Jangan unggah PDF ke Git.
2. Ekstrak Update-V19-ke-V20.zip di akar repo V19. Alternatifnya gunakan isi folder KonsepSTIFIn-V20 dari ZIP Full. Pilih salah satu. Commit dan push sekaligus. Tunggu status healthy.
3. Untuk mengaktifkan kecamatan dan pilihan hasil tes, buka terminal aplikasi baru di Coolify pada /app dan jalankan perintah berikut sekali. Jika migrasi sudah diterapkan, perintah ini dapat dijalankan kembali.

```sh
node scripts/member-preferences.mjs
```

Tunggu pesan 055 OK. Jika hak ALTER tidak tersedia, minta pengelola database menjalankan scripts/migrations/055-member-preferences.sql pada database aplikasi. Perintah hanya menambahkan dua kolom opsional. Tidak ada pengisian tipe otomatis. Formulir lama tetap tersedia tanpa migrasi. Pendaftaran wilayah juga memerlukan migrasi 053 dari rilis sebelumnya. Tidak perlu restart atau impor ulang ebook.

## Yang benar-benar ditemukan di admin produksi

Inventaris menampilkan 67 produk terbit. Ada 43 e-course, 10 ebook gratis dengan catatan file, 3 bundel dan 11 layanan. Moota dipilih sebagai utama dan konfigurasi ditandai lengkap. Doit.id tidak ditawarkan. Pemeriksaan ini tidak membuktikan settlement atau unduhan produksi.

| Prioritas | Produk | Terbit | Draf | Tindakan |
|---|---|---:|---:|---|
| Paling mendesak | Akses Business & Career, Rp199.000 | 3 | 4 | Buka daftar prioritas. Periksa materi dan tautan sebelum promosi. |
| Paling mendesak | Akses Couple, Rp149.000 | 3 | 4 | Periksa latihan, duplikasi, dan syarat kelulusan. |
| Berikutnya | Persiapan WSL 1, gratis | 4 | 3 | Tinjau kesesuaian materi dengan workshop. |

Ketiga produk bertipe e-course. Hitungan draf tidak menunjukkan mutu materi. Filter lama menghitung gabungan draf dan terbit sehingga ketiganya dapat luput. Panel baru menghitung materi terbit saja. Tujuh materi adalah target editorial. Produk, draf, harga, pengaturan gateway dan hak peserta produksi tidak diubah oleh audit.

## Perubahan dan batasnya

- Pendaftaran dan profil mendapat kecamatan opsional, pilihan belum tes, sudah tes atau tipe, serta indikator data dasar tersimpan di profil. Tipe dilaporkan sendiri untuk memilih buku. Ini tidak memberikan status alumni terverifikasi. Provinsi dan kota masih berupa teks. Cek duplikasi email serta normalisasi WhatsApp sudah ada. Belum ada penggabungan nomor ganda.
- Formulir layanan menyingkat persetujuan dengan pilihan terpisah. Izin berbagi opsional tetap tidak dicentang. Isian tak valid dalam bagian kontak yang terlipat otomatis dibuka.
- Katalog dan halaman produk memberi tombol aktivasi langsung untuk kelas dan ebook gratis jika nama dan WhatsApp tersedia. Produk yang sudah aktif mengarah ke akses. Checkout memeriksa harga terbaru dan hak aktif untuk permintaan baru dari antarmuka ini. Paket, kupon dan pembayaran tetap memakai alur lama. Tautan WhatsApp di halaman produk membagikan URL umum. Gunakan Pusat Mitra untuk atribusi referral.
- /akun/ebook menyediakan pencarian judul dan kode, pilihan gratis atau milik saya, rekomendasi tipe dan pintasan ke pembaca lama. Dokumen tetap menggunakan pemeriksaan hak akses. Pembaca PDF bawaan perangkat masih menentukan dukungan tampilan, dengan opsi buka terpisah dan unduh.
- Seluruh 43 judul e-course yang diaudit mendapat tujuan praktik di halaman produk dan latihan mandiri di ruang kelas. Tiga kelas prioritas juga mendapat 11 langkah praktik tambahan. Ini tidak mengubah jumlah pelajaran resmi atau menggantikan 11 draf. Pencocokan menggunakan judul di src/lib/practice20.json. Perubahan judul perlu diselaraskan. Isi video dan keseluruhan materi lama belum diverifikasi satu per satu.
- Pusat Mitra mendapat kampanye ebook alumni di Undang member menggunakan pencatatan referral yang sudah tersedia. Empat jalur promosi, tautan produk, komisi, laporan dan target sudah tersedia sebelumnya. Tidak ada pesan otomatis yang dikirim.
- Admin mendapat pintasan tugas harian, prioritas kelas, tautan pemeriksaan materi, pratinjau latihan dan hitungan tinjauan editorial. Bagian lain baru dirender setelah dibuka dan tetap terpasang agar isian tidak hilang saat berpindah tab. API admin masih mengambil kumpulan data lama.

## Uji penerimaan setelah pemasangan

1. Buka /akun/profil sebagai member dan pilih Ti. Simpan. Periksa /akun/ebook dan pastikan rekomendasi Ti tidak menampilkan Insting. Hapus pilihan untuk menguji privasi.
2. Pilih satu ebook gratis yang belum dimiliki. Klik sekali dan buka kembali dari Buku saya. Coba PDF lengkap di HP. Pastikan tautan file tidak bisa digunakan dari jendela privat. Jangan gunakan ulang akun admin sebagai bukti akses member biasa.
3. Coba produk berbayar di staging, perubahan harga, dan pembayaran simulasi. Pastikan tidak ada tagihan untuk klik gratis. Uji notifikasi dan settlement Moota secara terkendali sebelum kampanye.
4. Buka /admin/kelas?section=products lalu periksa tiga kelas prioritas. Dari Pusat Mitra pilih kampanye ebook dan periksa tujuan tautan sebelum membagikannya.

## Urutan pekerjaan tersisa

1. Verifikasi file fisik produksi, pembayaran dan cakupan kelas berbayar. Periksa seluruh materi generik dan perbarui di editor. Jangan terbitkan massal tanpa tinjauan.
2. Tambahkan pemilihan wilayah bertingkat, pemeriksaan nomor ganda dengan penanganan anggota keluarga, penyunting latihan mandiri dari admin dan pembaruan sampul serta deskripsi berdasarkan materi final.
3. Lengkapi pengaturan banner dan halaman tanpa deploy, pemantauan performa per promotor, pengingat prospek, dan audit notifikasi. Aktivasi Doit.id menunggu persetujuan dan pengujian.
4. Uji produksi dan beban di PostgreSQL nyata. Panel admin masih memerlukan pemisahan data per menu dan pengukuran waktu muat.

## Pemulihan

Kembalikan kode V19 dari commit sebelum pembaruan. Pertahankan kedua kolom tambahan agar pilihan pengguna tidak hilang. Pertahankan tabel file privat, volume dan data transaksi. Jangan kembali ke V18 setelah ebook masuk database.

## Bukti uji lokal

Build Next.js produksi dan pemeriksaan TypeScript berhasil. Vitest final lulus 533 uji di 131 berkas, 6 uji dilewati. Pengujian HTTP standalone dengan PGlite dan ZIP asli berhasil, termasuk migrasi 055 berulang, penyimpanan pilihan saat registrasi, permintaan dengan referral, keranjang, pemulihan pesanan, perpustakaan, penolakan harga berubah dan aktivasi ulang, akses akun lain ditolak serta SHA-256 sepuluh unduhan sama dengan sumber. Worker voucher dan kelas diuji bergantian karena benturan sesi saat dijalankan serentak di emulator PGlite. Belum diuji di Docker produksi, PostgreSQL dengan beban bersamaan, layar HP fisik atau transaksi gateway nyata.
