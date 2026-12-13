# Pembaruan admin KonsepSTIFIn V15

Paket ini hanya berisi perubahan untuk proyek V15. Ekstrak di direktori yang berisi package.json. Gabungkan folder src dan tests. Jika ada perubahan lokal di ketiga berkas, bandingkan dahulu. Simpan perubahan ke Git, push ke cabang yang dipakai Coolify lalu deploy. Tidak ada migrasi tambahan untuk patch ini. Untuk membatalkan, kembalikan commit patch dan deploy ulang.

## Alur admin

1. Buka /admin/kelas?section=products dan klik + Tambah produk. Pilih jenis, isi nama, harga dan informasi akses. Status awal Draf. Langkah editor tidak menyimpan otomatis.
2. Untuk kelas baru, buka /admin/kelas?section=courses lalu Buat e-course. Isi data dan klik Simpan. Cari judul di E-course dan klik Kelola materi. Periksa nama kelas sebelum menyimpan setiap materi. Publikasi materi dan produk dilakukan terpisah.
3. Untuk ujian, video dan nilai, gunakan /evaluasi?admin=1. Setelah mengecek isi kelas, buka Edit produk, pilih Terbit dan Simpan. Periksa halaman produk melalui Lihat produk.
4. Cek satu kelas lama dan satu draf baru di staging sebelum merilis. Paket ini menggunakan struktur produk dan hak akses V15 yang sudah ada.
