# V30 • KonsepSTIFIn 1.0.0-rc.4

Paket lengkap ini menggabungkan V29 dengan perbaikan RC16. Abaikan petunjuk pemasangan versi terdahulu. Tidak perlu memasang patch atau RC16 secara terpisah.

## Sebelum mengganti kode

1. Buka https://konsepstifin.com/api/health dan lihat angka version. Basis V29 adalah 1.0.0-rc.3. Jika berbeda, cek dahulu versi repository dan status migrasi. Angka versi yang sama belum membuktikan semua berkas sama.
2. Simpan versi Git yang sedang berjalan, cadangan database dan volume privat. Pertahankan konfigurasi Coolify serta perubahan lokal. Paket ini tidak menyertakan konfigurasi rahasia.
3. Ekstrak ZIP. Gunakan isi folder KonsepSTIFIn-V30 pada salinan repository di cabang uji. Pastikan package.json sejajar dengan Dockerfile, src dan scripts. Periksa perubahan sebelum commit. Jangan unggah ZIP mentah sebagai aplikasi.
4. Jalankan di staging dengan database uji. Mulai dari V29 dengan migrasi 056 sudah diterapkan. V30 tidak menambah migrasi. Uji pembelian simulasi, aktivasi kelas, login dan akses lintas akun. Bila lulus, gabungkan ke branch produksi dan deploy satu kali. Jika deploy otomatis aktif, push ke branch produksi akan memicunya.

## Pemeriksaan cepat

- /api/health menampilkan 1.0.0-rc.4. Ini hanya memeriksa versi aplikasi.
- /tes-stifin dan /jadi-promotor menampilkan panduan interaktif.
- /akun/mitra?tab=growth menyediakan pesan pembuka serta perangkat promosi lama.
- /akun/cabang menampilkan ilustrasi pembagian sisa target jika target melebihi realisasi yang tersedia.
- /belajar?tab=classes menyediakan bantuan akses. Pesanan lama dapat diperiksa sebelum checkout.
- /admin/kelas?section=lessons menyediakan filter editorial dan tombol memuat usulan untuk draf teks yang ditandai. Tinjau lalu simpan sendiri. Tidak ada publikasi otomatis.

## Pemeriksaan materi

Di terminal aplikasi Coolify jalankan baris berikut.

    node scripts/audit-release.mjs

Skrip hanya membaca database. Kolom usulan menunjukkan kecocokan persis kelas dan judul draf teks yang memiliki penanda editorial. Jumlah temuan dapat berubah karena skrip juga memeriksa video contoh dan tautan kosong. Audit lama tetap tersedia melalui node scripts/audit-launch.mjs.

Baca docs/Materi-11.md untuk sebelas naskah dan docs/Rencana-60.md untuk daftar uji. Ada 280 latihan tambahan dari 40 silabus internal. Semua merupakan usulan pengajaran yang perlu ditinjau. Kecocokan dengan 53 temuan lama belum diverifikasi pada server.

Jika muncul kendala, deploy ulang commit sebelumnya. Jika teks pernah disunting, kembalikan salinan materi yang dicadangkan secara terpisah agar transaksi baru tetap terjaga.
