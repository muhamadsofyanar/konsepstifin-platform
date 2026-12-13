# Dashboard 12 · 13 Desember 2026
Lihat docs/dashboard-12/AKTIVASI.md. Pratinjau internal Akademi, jangan publikasikan HTML berisi bank soal.

# Dashboard tahap 11 | 13 Desember 2026
Baca docs/dashboard-11/AKTIVASI.md. Paket kumulatif untuk staging. Pencarian memerlukan migrasi 047 yang sudah ada sejak tahap 9.

# Dashboard tahap 10 | 13 Desember 2026
Baca docs/dashboard-10/AKTIVASI.md. Paket kumulatif. Tidak ada migrasi tambahan setelah 047.

# Dashboard tahap 9 | 13 Desember 2026
Paket kumulatif KonsepSTIFIn. Baca docs/dashboard-09/AKTIVASI.md dan gunakan migrasi 047-doit.sql. Doit nonaktif secara bawaan. Riwayat tahap sebelumnya ada di bawah.

# Dashboard tahap 8 | 13 Desember 2026
Baca docs/dashboard-08/AKTIVASI.md dahulu. Paket kumulatif dengan migrasi 046. Jangan terapkan patch lama. Periksa sha256sum -c docs/dashboard-08/source.sha256 dari akar proyek. Bagian berikut memuat riwayat.

# Dashboard tahap 7 | 13 Desember 2026
Baca docs/dashboard-07/AKTIVASI.md terlebih dahulu. Paket kumulatif, jangan terapkan patch lagi. Migrasi 045 serta konfigurasi diperlukan untuk login tambahan. Jalankan sha256sum -c docs/dashboard-07/source.sha256 dari akar proyek. Bagian di bawah adalah riwayat.

# Dashboard tahap 6 | 13 Desember 2026
Paket lengkap dari tahap 5. Gunakan salinan staging tanpa pemasangan patch ulang. Jalankan sha256sum -c docs/dashboard-06/source.sha256 dari akar proyek. Baca entri terbaru docs/DEVELOPMENT-STATUS.md. Catatan tahap sebelumnya dipertahankan sebagai arsip.

# Dashboard tahap 5 | 13 Desember 2026
Paket lengkap kumulatif. Gunakan salinan staging. Jangan terapkan patch ulang. Jalankan sha256sum -c docs/dashboard-05/source.sha256 dari akar proyek. Lihat entri terakhir docs/DEVELOPMENT-STATUS.md untuk hasil dan batas uji. Catatan di bawah merupakan riwayat.

# Dashboard tahap 4 | 13 Desember 2026
Gunakan paket lengkap di staging. Jangan menerapkan patch lagi. Periksa sha256sum -c docs/dashboard-04/source.sha256 dari akar proyek. Lihat docs/DEVELOPMENT-STATUS.md untuk cakupan pengujian dan rollback. Bagian di bawah adalah riwayat.

# Dashboard tahap 3 | 13 Desember 2026
Gunakan source lengkap ini di staging tanpa menerapkan patch tambahan. Versi tetap beta.3. Perubahan dan batas validasi ada di docs/DEVELOPMENT-STATUS.md dan docs/DECISIONS.md. Jalankan sha256sum -c docs/dashboard-03/source.sha256 dari akar proyek. Catatan tahap 2 berikut merupakan arsip.

# KonsepSTIFIn • Dashboard tahap 2
13 Desember 2026 • Dasar 0.12.0-beta.3 + perbaikan dashboard tahap 1 • Kandidat staging, belum rilis produksi

## Mulai di sini
Gunakan isi ZIP tahap 2 langsung di salinan kerja terpisah. Paket sudah berisi seluruh perubahan tahap 1 dan 2. Jangan menerapkan patch lagi pada paket ini. Jangan menjalankan seluruh arsip patch lama atau mengganti konfigurasi server. Nomor di package.json dipertahankan. Nama tahap dan checksum di docs/dashboard-02 menjadi penanda revisi. Dokumen dan manifest rilis lama bersifat historis.

## Jejak perubahan
ID di bawah merupakan commit lokal untuk rekonstruksi. ZIP tidak membawa folder .git. Commit produksi belum diketahui. Nama berkas, jumlah baris dan selisih per tahap ada di docs/dashboard-02/riwayat.txt dan empat berkas patch. Dokumen keputusan dan aturan kerja dipelihara terpisah di docs/DECISIONS.md, docs/DEVELOPMENT-STATUS.md dan AGENTS.md.

| Tahap | Alasan dan hasil | Lokasi awal |
|---|---|---|
| 13a19e7 | Dasar dari KonsepSTIFIn-Dashboard.zip. Satu kueri CRM untuk dua grup, ringkasan, pesanan dan menu. | Audit-KonsepSTIFIn.md |
| c79e8d2 · P04 | Memperjelas menu per peran. Ikon, Ctrl atau Cmd + K untuk pencarian, Escape untuk menutup. Judul operasional tidak menyiratkan semua angka hanya hari ini. | src/app/admin/portal-navigation.tsx |
| 45e3467 · P04 P05 | Persentase kemajuan, label format, silabus desktop kanan, mode gelap dan ukuran teks tersimpan di perangkat. | src/app/akun/components/study-hub.tsx dan src/app/belajar/kelas/[id]/classroom.tsx |
| 42a049e · P02 | Mempercepat akses dari halaman utama ke materi terbit. Katalog dipindah, tidak digandakan. Animasi mengikuti preferensi gerak. | src/app/page.tsx dan src/app/components/home-motion.tsx |
| 5f6c481 · P12 | Perbaikan jarak menu, keterbacaan pencarian gelap dan tes penyimpanan preferensi yang diblokir. | src/app/belajar/use-reading-option.test.tsx |

Admina yang diterima adalah HTML Bootstrap. Eduspace memakai React 18, Vite dan Bootstrap. Adaptasi dilakukan dengan komponen proyek sendiri. Tidak ada impor tema utuh, data contoh, paket npm baru, perubahan database atau penggantian backend pada tahap 2.

## Pekerjaan berikutnya, sesuai urutan
1. **P12 • Validasi staging.** Cocokkan commit server dan perubahan sejak ZIP tahap 1. Jalankan npm ci, npm test, npm run build -- --webpack, lalu npm start di lingkungan staging. Periksa akun biasa, admin, super admin, affiliate, promotor dan pengelola cabang. Selesai bila menu relevan, keluar berhasil dan pengguna tidak menerima data cabang lain. Jangan pakai pembayaran atau pengiriman pesan nyata dalam pengujian.
2. **P04/P05 • Uji alur belajar terautentikasi.** Masuk sebagai peserta, buka kelas dari kartu, ganti materi, tandai selesai, muat ulang dan lanjutkan dari akun. Periksa PDF, e-book, video, masa berlaku, kelas kosong dan akses dicabut, termasuk ponsel. Cocokkan persentase dengan materi wajib. Uji kontras untuk keadaan gagal dan pemutar eksternal. Riwayat materi berbeda dari detik pemutaran video. Posisi detik belum ditambahkan. Mulai dari src/app/belajar/video-player.tsx dan periksa layanan progres yang ada sebelum memperluasnya.
3. **P03 • Rekonsiliasi.** Telusuri satu order uji dari CRM ke Moota, pembayaran terverifikasi, hak akses, callback ulang dan refund. Mulai dari src/lib/moota-store.ts dan src/lib/commerce-store.ts. Cocokkan ID, ledger dan hak akses. Selesai bila pengiriman ulang tidak menggandakan transaksi. Jangan menyatukan otorisasi admin dengan peserta.
4. **P02/P04 • Konsistensi halaman lain.** Periksa login, produk, pembayaran, filter CRM, dashboard mitra dan cabang. Prioritaskan satu tindakan utama per layar. Uji keyboard, zoom 200%, dan lebar 390, 1024, 1360. Satukan CSS setelah membandingkan semua peran. Pertahankan URL lama.
5. **P12/P13 • Kinerja dan rilis.** Ukur biaya PerformanceReport dan getNetworkOverview di src/app/admin/page.tsx. Bagian dilipat masih mengambil data. Optimalkan berdasarkan pengukuran. Catat bukti staging, cadangan, commit dan rollback sebelum rilis.

## Reproduksi dan pembatalan
Empat patch hanya untuk membandingkan atau merekonstruksi kode dari tahap 1. SHA-256 ZIP tahap 1 adalah a9f8b3677df6643c8c800328f1f9bf942c4e131fdaa511b3882aa51762d3d460. Pada salinan bersih tahap 1, salin folder docs/dashboard-02 dahulu. Jalankan dari akar proyek di Bash.

```bash
for patch in docs/dashboard-02/*.patch; do
  git apply --check "$patch" && git apply "$patch" || exit 1
done
sha256sum -c docs/dashboard-02/source.sha256
```

Untuk kembali ke tahap 1, pulihkan salinan sebelumnya dan build ulang menggunakan konfigurasi yang sama. Tinjau perubahan sesudah tahap 2 sebelum rollback. Tidak ada migrasi tahap 2 untuk dibalik.

## Format catatan berikutnya
Tambahkan entri pada docs/DEVELOPMENT-STATUS.md setiap selesai atau berhenti. Isi tanggal, ID roadmap, commit dasar, perubahan dan sebab, berkas, hasil uji, status lingkungan, risiko, rollback, hambatan, langkah berikut, serta kriteria selesai. Perbarui docs/DECISIONS.md jika keputusan teknis berubah. Simpan patch dan checksum baru dengan nama tahap baru. Pertahankan versi lama.

## Bukti lokal 13 Desember 2026
Build Webpack produksi lulus. Vitest 448 lulus, 6 dilewati. Rekonstruksi 4 patch cocok dengan checksum 13 berkas sumber. Chromium memeriksa empat tampilan pada tiga lebar tanpa overflow horizontal dokumen. Ctrl K dan Escape diuji pada lebar ponsel dengan keyboard. Mode fokus dan pemulihan mode gelap setelah reload lulus. Beranda lokal memakai konfigurasi pengembangan. Admin, potongan beranda peserta dan ruang kelas diuji memakai data simulasi tanpa login. Rute sementara tidak disertakan. Log ada di docs/dashboard-02. Pengujian produksi belum dilakukan.
