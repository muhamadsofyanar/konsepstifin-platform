# KonsepSTIFIn V14 • dari V13.1

Untuk instalasi yang sudah menjalankan Akademi V13. ZIP berisi perubahan saja. Pertahankan semua berkas lain. Simpan PDF terpisah dari repositori.

## Pemasangan

1. Catat commit terakhir. Buat cadangan PostgreSQL dan penyimpanan berkas, pastikan dapat dipulihkan. Uji dahulu pada salinan database. Hindari penyuntingan kelas selama aktivasi.
2. Ekstrak ZIP dan unggah isinya ke akar repo GitHub dengan susunan folder yang sama. Pastikan scripts/v14/catalog.json ikut masuk. Redeploy di Coolify. Tampilan berubah setelah deploy, materi memerlukan langkah berikut.
3. Buka Terminal aplikasi di Coolify. Jalankan simulasi.

```sh
cd /app
node scripts/v14/run.mjs --preview
```

Pesan “Simulasi selesai. Perubahan dibatalkan.” berarti simulasi berhasil. Pada data uji, 627 sesi standar diperbarui. Dengan empat sesi Persiapan WSL 1, totalnya 50 produk berisi 631 sesi termasuk 52 ujian. Angka produksi dapat berbeda. Tabel kedua menunjukkan draf dan sesi yang perlu diperiksa. Periksa jika hasil berbeda, ada kelas kosong atau perubahan manual. Jangan lanjut jika skema gagal atau hasil tidak sesuai.

4. Setelah hasil simulasi sesuai dan tersedia cadangan produksi, jalankan sekali pada database tujuan.

```sh
cd /app
node scripts/v14/run.mjs --apply
```

Tunggu “V14 diterapkan”. Ulangi preview untuk memeriksa sesi_diperbarui = 0. Jangan jalankan ulang scripts/academy, academy12, academy13 atau aktivasi V13 lainnya. V14 tidak menetapkan ulang peran, akses, status akun atau sertifikat.

5. Periksa katalog melalui ponsel, alur jadwal layanan, akses e-book, serta kelas Yeni (KHU-ABU-10). Bandingkan progres, akses dan sertifikat dengan sebelum pembaruan. Buka Membangun Bisnis STIFIn dan Persiapan WSL 1, cek urutan bab, navigasi dan ujian.
6. Buka Admin → Kelas → Semua produk. Cari draf Hasil Penjelasan Tes Ti, cek judul dan jenis sebelum mengedit. Tinjau Panduan-Ti.pdf, unggah ke entri yang sama, uji akses pembaca lalu terbitkan bila disetujui. Jangan buat produk kedua. Ganti atau kosongkan video contoh yang masih tersimpan di pengantar WSL 1 setelah ditinjau.

## Cakupan dan pemulihan

Materi teks standar dicocokkan lewat slug, modul, judul dan sidik isi lama. Judul bab kelas Persiapan WSL 1 memakai aturan khusus. Soal, harga, video tersimpan, ID dan transaksi dipertahankan. Periksa manual sesi khusus dan produk yang diduga sama sebelum mengarsipkan. Tidak ada penghapusan otomatis. Video produksi bisa ditambahkan kemudian.

Bila terjadi kesalahan sebelum commit, transaksi dibatalkan. Untuk membatalkan setelah commit, hentikan penulisan, simpan kondisi terkini, kembalikan commit sebelumnya dan pulihkan data yang berubah dari cadangan. Rekonsiliasi transaksi dan progres baru sebelum membuka kembali akses. Mengembalikan kode saja tidak mengembalikan isi database.
