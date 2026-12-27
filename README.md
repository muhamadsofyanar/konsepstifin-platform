# KonsepSTIFIn Platform

Versi paket **1.2.0-rc.1**. Periksa `package.json`, lockfile, dan `/api/health` pada lingkungan tujuan. Nomor versi saja tidak membuktikan commit atau skema yang aktif.

- [Prioritas dashboard dan pengukuran opsional](docs/panduan/PRIORITAS-DASHBOARD.md)
- [Audit 27 Desember 2026](docs/AUDIT-2026-12-27.md)
- [Status dan bukti pengujian](docs/DEVELOPMENT-STATUS.md)
- [Keputusan](docs/DECISIONS.md) dan [roadmap](docs/ROADMAP.md)

Gunakan Node 24 dan `npm ci`. Urutan pengujian mengikuti [.github/workflows/quality.yml](.github/workflows/quality.yml). Jalankan uji integrasi pada klaster sementara melalui `SMOKE_PG_BIN`. Untuk pemeriksaan tata letak opsional saat `npm run test:smoke`, isi `LAUNCH_QA_MODULE` dengan lokasi modul Playwright dan `LAUNCH_CHROMIUM` dengan lokasi Chromium.

## Panduan kerja

Sebelum mengubah dashboard, periksa branch, commit, perubahan lokal dan skema tujuan. Baca entri terbaru di akhir catatan status dan cocokkan pekerjaan dengan ID roadmap. Gunakan kode branch aktif tanpa memasang ulang patch dashboard tahap 2–12. Jalankan pengujian yang menulis data hanya dengan data sintetis di lingkungan terpisah.

Catat tanggal, commit dasar, berkas, alasan, hasil uji per lingkungan, risiko, cara membatalkan, hambatan, langkah berikutnya dan kriteria selesai sesuai [panduan pengembangan](AGENTS.md).

- [Deployment staging](docs/DEPLOYMENT-GUIDE.md), [migrasi](docs/MIGRATION-GUIDE.md) dan [pemulihan](docs/ROLLBACK-GUIDE.md)
- [Hak akses](docs/ROLE-PERMISSIONS.md) dan [pengujian](docs/TEST-PLAN.md)

## Operasional dan materi

- [Operasional member, CRM dan Mailketing](docs/panduan/PANDUAN-RC1.md) mencakup backup dan pemulihan. Periksa versi sebelum menggunakan langkah instalasi.
- [Artikel](docs/panduan/PANDUAN_ARTIKEL.md), [pustaka](docs/panduan/PANDUAN_PUSTAKA_STIFIN.md), [halaman produk](docs/panduan/BACA-LANDING-PAGE.md) dan [promotor](docs/panduan/OPERASIONAL_PROMOTOR_NASIONAL.md).
- [Materi latihan](docs/isi/Materi-11.md) dan [alat simulasi outline](docs/panduan/outline/BACA-DULU.txt). Alat ini memakai isi migrasi 050. Jangan menerapkan ulang pada database yang sudah diproses.
- [Panduan per modul](docs/panduan) dan [rencana serta referensi terdahulu](docs/perencanaan) memuat konteks sesuai versi asal. Ikuti status pengembangan terkini sebelum mengambil keputusan.

## Riwayat versi

[Catatan dan bukti tahap awal](https://github.com/muhamadsofyanar/konsepstifin-platform/blob/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/BACA-DULU-DASHBOARD.md) dan [arsip dashboard](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/2aaf25f4611821c4c452b5b978574374e28a938b/docs) tersedia di Git. Untuk workshop lihat [panduan P05](docs/panduan/P05-AKTIVASI.md) dan cocokkan dengan skema saat ini.

[Log pengujian, gambar pratinjau, manifest dan rancangan lama](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/2aaf25f4611821c4c452b5b978574374e28a938b) tersimpan di Git. Untuk memulihkan satu berkas gunakan `git restore --source=2aaf25f -- nama-berkas` pada salinan kerja bersih.

Petunjuk instalasi ZIP lama, patch, laporan pengujian terdahulu dan catatan serah terima tersedia di [arsip sebelum pembersihan](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac). Nama berkas lama dalam catatan keputusan dan status merujuk ke arsip tersebut. Manifest dan checksum paket lama hanya berlaku untuk paket asalnya.

Untuk membaca berkas lama tanpa mengubah salinan kerja, gunakan `git show ca33e2f:MULAI-V55.md`. Ganti nama berkas sesuai kebutuhan.
