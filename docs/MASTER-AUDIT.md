# V93 — audit statis parsial
Baseline ZIP GitHub: eaa2ffb4111e28cbadc154617089d70b821e9905 (komentar arsip); package 0.12.0-beta.1. Kedua ZIP lolos unzip -t. Repository lokal merupakan snapshot, bukan koneksi GitHub live.

| Fitur | Bukti source | Kondisi sebelum | Risiko / prioritas |
|---|---|---|---|
| Produk | src/lib/learning-service.ts; /api/learning; learning_products | PARTIAL: penghapusan permanen | kehilangan data / P0 |
| Materi | learning-service.ts; learning_lessons | PARTIAL: penghapusan permanen | kehilangan konten / P0 |
| Publikasi massal | product-readiness.ts; learning-service.ts | PARTIAL: aturan UI dan server berbeda | duplikat / P0 |
| Access page | product-editor.tsx; belajar/kelas/[id]/classroom.tsx; migration 042 | PARTIAL: copy dasar | cakupan jenis produk / P0 |
| Checkout / Moota | src/app/api/webhooks/moota; commerce-service.ts | UNVERIFIED | pembayaran / P0 |
| Referral / promotor | src/app/akun/mitra; src/app/jadi-promotor | UNVERIFIED | scope / P1 |
| Cabang | src/app/akun/cabang | UNVERIFIED | scope / P1 |

Averion: pages/admin/products.php, canvas.php, lead-magnets.php, funnel-analytics.php, checkout-templates.php sebagai referensi; tidak ada kode PHP disalin. Audit lengkap semua route, constraint, UI dan integrasi belum selesai. DB produksi tidak tersedia.

## Siklus 2
PARTIAL (P0): GET /api/learning?view=syllabus sebelumnya mengembalikan judul materi terbit tanpa grant; query learning_lessons/learning_products/learning_grants diperketat. Preview produk arsip sebelumnya dapat dibuka melalui material tanpa grant; diperbaiki. Regresi database ditulis, belum dijalankan. PARTIAL: portal dan classroom sebelumnya menghitung progres dengan helper berbeda; disatukan. Label akses webinar/konsultasi/bundel diperjelas, tanpa mengarang jadwal atau konten. Unit helper lulus.


## V93 Partial 3
Static review found archived file selection and editor readiness mismatch; corrected. No production DB access.

## V93 Partial 4
P04 / langkah 14 dan 46 (PARTIAL): audit learning-service.ts menunjukkan layanan menggunakan snapshot kind=service dan tidak menerima classroom grant. Portal Pembelian menampilkan panduan berdasarkan status pembayaran dan jenis layanan, dengan tautan bantuan yang sudah ada. Tidak menampilkan jadwal atau status tes yang belum diketahui. File: src/lib/learning-presentation.ts, src/app/belajar/portal.tsx, tests/v93-access-presentation.test.mjs. Node unit test 5/5 lulus. Tidak ada migrasi, route, dependency atau environment baru. Build, TypeScript, browser, database dan production belum diuji.
