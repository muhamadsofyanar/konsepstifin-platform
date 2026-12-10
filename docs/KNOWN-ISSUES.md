# Keterbatasan
Audit dan implementasi 50 langkah belum lengkap. Validasi tujuh materi hanya pada publikasi massal; publikasi manual tidak diubah agar tidak mematahkan kelas lama. Kualitas isi tidak dapat dijamin oleh jumlah judul. Arsip materi opsional lama mengikuti perilaku akses existing. Belum ada verifikasi DB, API, Moota, browser, build. Perubahan belum dideploy.

Siklus 2: pembatasan metadata dan preview arsip belum diuji dengan PostgreSQL. Label jenis produk bukan implementasi jadwal webinar, konsultasi atau membership. Multi-grant, sertifikat, checkout, funnel dan promotor belum diaudit menyeluruh. Jangan deploy sebelum CI dan staging lulus.


## V93 Partial 3
Bundle access copy display depends on existing bundle grants; not runtime verified. Full build and database tests pending.

## V93 Partial 4
P04 / langkah 14 dan 46 (PARTIAL): audit learning-service.ts menunjukkan layanan menggunakan snapshot kind=service dan tidak menerima classroom grant. Portal Pembelian menampilkan panduan berdasarkan status pembayaran dan jenis layanan, dengan tautan bantuan yang sudah ada. Tidak menampilkan jadwal atau status tes yang belum diketahui. File: src/lib/learning-presentation.ts, src/app/belajar/portal.tsx, tests/v93-access-presentation.test.mjs. Node unit test 5/5 lulus. Tidak ada migrasi, route, dependency atau environment baru. Build, TypeScript, browser, database dan production belum diuji.
