# Dashboard 12 • Akademi Konsep STIFIn
13 Desember 2026 · P05, P07, P08, P09, P12 · Basis Dashboard 11

## Coba di komputer

Buka Akademi-STIFIn.html di browser. Pilih kelas, coba simulasi, lalu tandai seluruh sesi selesai untuk membuka ujian akhir. Pilih Ruang BM untuk mengganti URL YouTube tiap sesi. Nama angkatan dalam HTML hanya simulasi. Pemutar perlu internet dan izin sematan YouTube. Gunakan tautan langsung jika pemutar lokal diblokir. Simpan HTML secara internal karena menyertakan soal dan kunci.

## Staging

1. Gunakan salinan database Dashboard 11 sampai migrasi 047. Buat snapshot. Jalankan scripts/migrations/048-practice.sql pada salinan tersebut.
2. Untuk melengkapi kelas yang pendek jalankan docs/dashboard-12/preview-only.sql hanya di salinan. Skrip menambah video contoh opsional sampai minimal tujuh materi pada course dan bundle lokal aktif atau draf, termasuk produk yang hanya memiliki satu atau dua materi. Status mengikuti produk. Video sementara dari 040/041 dengan URL lama diganti. Jangan jalankan pada produksi. Layanan tes, pembelian alat, webinar, e-book dan konsultasi tidak dipaksa menjadi kelas.
3. Gunakan Node 24, npm ci, npx next build --webpack. Tetapkan AKADEMI_PREVIEW=1 di server staging dengan konfigurasi akun dan database yang sudah ada. Jalankan npm start. Fitur mati secara bawaan.
4. Masuk sebagai BM yang memiliki penugasan cabang aktif. Di /akun/cabang pilih Buka kelas latihan. Atur video, pilih cabang, isi nama angkatan dan buka kelas. Salin alamat undangan lewat menu browser. Tautan berlaku tujuh hari dan dapat diteruskan kepada pengguna akun aktif lain. Tutup kelas melalui daftar undangan. Penutupan berlaku pada permintaan berikutnya. Perubahan video berlaku untuk angkatan baru. Materi latihan tidak membuka produk berbayar.
5. Pemilik akses LMS aktif dapat membuka latihan dari /belajar/kelas/[id]. WST menampilkan tiga pilihan tematik. Kelas khusus di luar 45 templat memakai tujuh contoh umum. Tautan latihan tidak mengubah kurikulum, transaksi, sertifikat atau hak akses asli.
6. Uji akun tamu, anggota tanpa hak, BM cabang lain, tautan kedaluwarsa dan penutupan di staging. Matikan AKADEMI_PREVIEW untuk menutup pratinjau. Untuk pemulihan penuh gunakan image Dashboard 11 dan salinan database sebelum langkah 1.

## Materi dan batasan

Lima panduan CW menjadi sumber judul dan isi 28 sesi. PDF pendamping dan soal tematik asli tidak ada di arsip. Soal WSL masing-masing 50 dengan kunci sementara dari satu opsi tebal per soal. Tinjau sebelum dipakai. Soal tematik adalah contoh, soal kelas lama menguji urutan topik. Kelas pra dan akhir memakai bank yang sama dengan urutan baru. Data materi ada di src/app/belajar/akademi/courses.json. Ganti video bawaan di model.ts atau simpan per sesi dalam Ruang BM. Materi dan jawaban dikirim ke browser peserta. Progres, skor terakhir, catatan dan pilihan video BM tersimpan lokal. Tidak ada rekap nilai pusat, pengawasan ujian, verifikasi persyaratan profesi maupun sertifikasi otomatis.

## Uji ulang

Jalankan node docs/dashboard-12/demo.mjs lalu node docs/dashboard-12/verify.mjs dari akar proyek. Skrip check.py adalah uji browser tambahan dengan Playwright dan Chromium. Pengujian lokal tidak mencakup pemutaran YouTube, sesi BM dengan database nyata atau tampilan perangkat fisik.
