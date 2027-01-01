> Nama berkas rilis lama merujuk ke [arsip Git sebelum pembersihan 27 Desember 2026](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac).

# Status baseline
Bukti dari screenshot/log pengguna, bukan pemeriksaan langsung server: commit af7b628999412db2c771dcaa9e06c936a4fa7dda; versi 0.12.0-beta.1; healthcheck OK; migrasi 031 applied; 80 tabel, missing required none; 40 deskripsi dan 120 isi materi cocok dengan audit, seluruhnya draft. Dashboard monitoring menampilkan 12 bulan cabang JML-CAB-62. Januari–Desember: 1,0,1,3,3,2,1,1,1,4,25,1 = 43; Desember sementara. Data agregat saja, bukan validasi detail promotor atau kelengkapan sumber resmi.

Verified: deployment, healthcheck, audit sesuai cakupan script, sinkronisasi agregat dan dashboard. Fitur lain perlu audit source/produksi. Tidak ada kode aplikasi diubah oleh paket dokumentasi ini.

Template update: ID roadmap | status | commit | file | migrasi | test dan hasil | bukti produksi | blocker | langkah berikutnya.

## Beta.2 — tahap 1
P00: Analyzed (source lokal); verifikasi commit/schema produksi masih Blocked. P01/P09: Planned; audit gap tercatat di BETA2-BASELINE-AUDIT.md. Tidak ada perubahan runtime.

## Beta.2 langkah 03–10
See BETA2-STEPS-03-10.md. Partial implementation; no production verification.

## Public Focus V4
P02/P03: Implemented parsial — rekomendasi produk digital pada salespage; 3 assertions helper dan transpile TSX lulus. Commit GitHub belum diverifikasi; build/browser/payment blocked. BM tetap pending.

## Public Focus V5
Baseline deployment dilaporkan pengguna: a2a2bd526e72fa5ff0df78f7996e3c3cd3397993, build dan healthcheck lulus. Commit tidak diperiksa langsung. P03/P04: Implemented parsial, checkout confirmation dan retry guard; belum diuji runtime. P08/P09 pending.

## Public Focus V6
P04/P05: implementasi parsial perbaikan portal member dan tampilan progres; sintaks TSX lulus. Belum deployment, build atau uji transaksi.

V7: classroom search, module grouping, progress and retry improvements; syntax checked, runtime pending.

### Public Focus V11 (P02/P03)
Homepage previews up to six published digital products using the existing learning catalog, valid slugs and known prices only. Removed duplicate ConversionPaths and VisitorPathFinder from homepage; CustomerPaths and ServiceGuide remain. Catalog failure is isolated. No schema or payment changes. Local syntax/helper checks only; full build and browser checks pending. Production commit contents not independently verified.

### Public Focus V12–V16
After-test page reuses published homepage catalog; catalog descending price sort and page reset; digital product access information; checkout trims fields and rejects blank participant/contact; member dashboard prioritizes learning shortcuts. No payment server, schema or authorization changes. Syntax validation only; full build and runtime pending.

### Public Focus V17–V20
P05: product-specific access labels, shared classroom progress summary, completion message; no change to entitlement or publication. P06/P07: direct promotion catalog navigation in partner hub, existing role verification retained. P12/P13: local helper assertions and syntax checks; full dependency-backed tests, production commit comparison, payment sandbox and browser acceptance remain pending. V10 deployment reported at 90d4921. No new migration. V18 does not publish or author the 40 draft products or 120 draft lessons.

### Public Focus V21 (P02/P03/P12)
Reported V20 production commit c8b2b8f. Shared catalog eligibility now applies to related products, with ID and slug deduplication. Two standalone assertions passed; Vitest suite, full build and production verification pending. No schema changes.

### Public Focus V22 (P02/P04/P06)
Allowlisted exact public return paths and preserve valid partner tab on login. No permission changes. Standalone redirect assertions and TSX syntax check; browser and full build pending.

### Public Focus V23 (P03/P12)
Catalog sorting uses a shared non-mutating helper; unknown prices sort last in both directions. Search recognizes product type aliases. Six standalone assertions and TSX syntax passed; full build and Vitest pending. No schema changes.

### Public Focus V24
- Salespage digital: durasi akses pada informasi produk, tautan ke panel pemesanan, deskripsi kosong tidak tampil sebagai null/undefined.
- Tidak mengubah pembayaran atau otorisasi. Build dan browser belum diuji.

### Public Focus V25 — P00/P12/P13 (candidate)
- User-reported Coolify commit c9455bef42c1a9f9a78e5f97ce3eab6888bcfa6e: build and rolling healthcheck passed on 2026-12-10. ZIP commit equivalence not verified.
- ZIP audit found five retired Canvas files still present, contradicting alpha7 release and retirement test. Removed only those files; historical database data and migrations retained. Old /c links intentionally cease working per alpha7.
- Node 22 local unit tests: 85/86 before, 86/86 after; STIFIn mock tests 7/7 before. Node 24 build, dependency-backed tests and production verification pending. GitHub unreachable from audit environment. Review patch against current main before applying; no deployment performed.

## Batch V25–V34 — incremental hardening (P02–P06, P12–P13)
Baseline archive c9455bef42c1a9f9a78e5f97ce3eab6888bcfa6e. V25 retired Canvas routes; V26 catalog return path; V27 strict decimal catalog prices; V28 checkout input length validation; V29 commerce response nosniff; V30 fail-closed invalid learning start date (presentation only); V31 readable portal API errors; V32 strict required lesson identifiers; V33 internal digital-product referral destinations including partner subdomains; V34 regression tests. These are incremental fixes, not completion of all roadmap acceptance criteria. Node 22: 90 unit tests and 7 synthetic STIFIn script tests passed. No schema changes. Next build, typecheck, Vitest, browser, payment and production smoke pending; dependencies unavailable locally. Do not deploy until quality gates pass. No production writes or GitHub push performed.

## Batch V35–V44 (partial hardening)
P07/P09: Implemented partial — private lead API caching, safe lead ID, voucher limit validation, branch code and identity validation. P10/P11 integration hardening: official API host restriction and paired authentication, attachment size and email header validation. Trainer/workshop feature development remains pending (P08); no new role grants or schema changes. Node 22 native tests plus mocked STIFIn audit/sync: 100 passed, 0 failed. Full Next build, Vitest, live API and production deployment not verified. Official API host restriction follows existing audit probe; custom proxy hosts require explicit review. No deployment performed.

## Commerce & Learning focus — batch V45–V54, increment 1
Prioritize landing, catalog, checkout, member access, course, ebook and LMS. Existing payment and referral rules retained. Added entry links, initial catalog kind, checkout anchor and summary, member labels, module counts and optional post-course test/promoter links. No new payment, commission, ebook reader or LMS admin functionality in this increment. Browser and full build verification pending.

Increment 2: catalog purchase action prioritized, consistent responsive catalog/member cards and clearer classroom module grouping. Existing checkout, access and pricing rules unchanged. No inline PDF reader or new payment functionality yet.

### Commerce & Learning consolidated update
- Dedicated digital checkout view and authenticated PDF inline reader. Existing payment, access grants, curriculum admin and referral ledger retained.
- Production payment, browser PDF compatibility, and end-to-end checks remain release gates.

### V55–V64 visual refresh
Scoped homepage, catalog, member summary, checkout steps, classroom and admin styling. Existing payment, access and referral logic retained. Browser and transaction acceptance tests pending.

### V76 consolidated maintenance (P03/P06/P12/P13)
Baseline ZIP commit 029cf0a65cba07b612f3d8fc3ced634cc63ce864. Checkout and LMS upload patches reverse-check clean; other recent patches conflict in both directions, so no historical patch was reapplied. Fixed cover fallback on URL changes, consultation promotion filter, empty descriptions and unexpected web exit status. Updated stale preview assertion to current UI; added three static regression assertions. Node 22 native tests 109/109 and mocked STIFIn tests 7/7 passed. No new migration; existing 033-product-cover.sql must be verified in production. Full dependency-backed build, browser and production verification pending. No deployment.

### V78 consolidated candidate (P02/P03/P04/P05/P12/P13)
Based on V77 integrated ZIP. Catalog and owned-product filters now include consultation and bundle; search aliases and allowlisted catalog return paths expanded. Invalid/missing learning start dates and invalid unlock offsets fail closed in presentation and non-preview server material access. Progress rejects boolean IDs; status labels avoid inherited object properties. CI adds Vitest and synthetic standalone smoke gate. Node 22 native tests 117/117 and mocked STIFIn scripts 7/7 passed. No schema changes. Dependencies and Next documentation unavailable locally; full build, typecheck, Vitest, CI smoke, browser and production checks pending. No deployment. Not completion of P02–P13.

## V79
P01/P03/P04/P05/P12: partial implementation and standalone tests passed; see RELEASE-V79.md. Production and dependency-backed gates pending.

### V80
P05/P12/P13: partial implementation and local tests (127 Node + 7 synthetic API passed). Docker and smoke packaging fixed for learning cover dependency; strict IDs, private paths and expiry. Full build, DB integration and production verification pending. No new migration.
# V81 consolidated — P07/P09/P12
Baseline V80. Protect three admin promoter mutation routes with existing canonical origin guard. Bound CSV body to 2 MiB before parsing and catalog retrieval, reject invalid UTF-8 and incorrect media type. Preserve source record numbers for unknown regions. Validate manual mapping JSON, promoter existence, region existence and 200-code limit; malformed payload cannot silently clear mapping. Coverage uses bounded JSON and strict field types. Client rejects oversized CSV and malformed success responses. No schema or commission changes. Set PLATFORM_ORIGIN to the exact public origin (no trailing slash), already required by existing admin guard. Native Node tests 133/133 and mocked STIFIn API 7/7 passed; route/browser/database integration and full build not verified. Rollback to V80 or last verified release. Existing storage mount unchanged.
# V84 — Admin and CRM request boundaries (P02/P03/P12)
Baseline V83. Nine admin JSON routes use bounded object parsing; limits 2 KiB comments, 16 KiB optimization, 64 KiB CRM, 256 KiB knowledge/marketing/products, 2 MiB articles. Four route families now require canonical origin and admin principal for mutations (six handlers). Product IDs must be positive safe integers. Existing business rules and schema retained. Limits are engineering defaults, not approved business policy. PLATFORM_ORIGIN must match the browser origin. Added 14 parser/source wiring tests; not live HTTP integration. Full build/typecheck/browser/database unverified; no deployment. Rollback to last verified release.

## Combined checkout and member refresh
P01/P03/P04: local implementation: previous checkout patch and migration 034 merged; focused login and member overview now fetches scoped purchases with grants. Counts are limited to returned rows. Paid drafts remain unpublished. No production verification; dependency installation, build and DB tests pending.

### Update gabungan WIP — kurikulum publik (P02/P03/P05)
Implemented: salespage menampilkan judul dan modul materi published dari kelas published; tidak mengambil isi, URL atau file privat. Sintaks dua file lulus transpile. Build, database dan browser belum diuji; belum siap deploy. Tidak ada migrasi tambahan.

## RC043
P06/P07 Implemented parsial: empat jalur kampanye pada growth-center, filter bundel promotion-list, label dashboard/hub. Empat TSX transpile lulus; tanpa migrasi. Build, runtime dan atribusi belum diuji; belum deployed.
# RC044 — P06/P07 referral reporting and follow-up
Adds partner-scoped aggregate test requests, promoter requests, bundle orders and course/ebook orders to existing referral activity. Counts are not unique customers or paid conversions. Legacy leads without lead_type are not classified. Adds manual consent-based follow-up templates; no automated messaging, schema, commission or publication changes. Native tests 165/165; three TS/TSX files transpile without diagnostics. Added integration assertions not executed (dependencies absent). Next build, production commit/schema and payment verification pending. No deployment.

V85 candidate: P02/P03/P05 partial implementation; see V85-PARTIAL.md. Syntax transpile passed; full quality gates pending.

## V86
P02/P05/P06: partial UI implementation; TSX transpilation passed; full build/runtime pending. See V86-UPDATE.md.

## V93 partial
P03/P05: Implemented sebagian (arsip dan readiness bulk); unit readiness lulus; integration/build blocked. P00 audit statis parsial; tidak ada bukti produksi. Lihat MASTER-AUDIT.md dan TEST-REPORT.md.

## V93 Partial 4
P04 / langkah 14 dan 46 (PARTIAL): audit learning-service.ts menunjukkan layanan menggunakan snapshot kind=service dan tidak menerima classroom grant. Portal Pembelian menampilkan panduan berdasarkan status pembayaran dan jenis layanan, dengan tautan bantuan yang sudah ada. Tidak menampilkan jadwal atau status tes yang belum diketahui. File: src/lib/learning-presentation.ts, src/app/belajar/portal.tsx, tests/v93-access-presentation.test.mjs. Node unit test 5/5 lulus. Tidak ada migrasi, route, dependency atau environment baru. Build, TypeScript, browser, database dan production belum diuji.

## P03 — Landing page, 13 Desember 2026
Implemented pada salinan ZIP, belum deployed. Templat detail layanan dan produk digital menampilkan harga, syarat akses dan aksi utama di awal. Katalog, beranda, tes, promotor, affiliate dan halaman setelah tes disesuaikan. Tidak ada perubahan skema, autentikasi, checkout, pelacakan, atau pengaturan promo.
Build Next.js dan 15 pengujian terarah lulus. Pada pemeriksaan awal seluruh suite terdapat 44 kegagalan dan 6 tes dilewati. Uji navigasi katalog telah diperbarui dan lulus saat dijalankan ulang. Belum semua kegagalan di luar cakupan diselesaikan, termasuk skema PGlite tanpa cover_url, pengujian akun dan admin. Belum ada verifikasi produksi atau transaksi riil.

P03 — Revisi beranda. Hero krem, tipografi serif, foto keluarga, harga dari katalog, FAQ dan penghapusan kartu berulang. Build lulus, uji lokal 360, 390, 768 dan 1440 piksel. Formulir berhasil dibuka tanpa pengiriman data. Belum deploy.

## P03 V3 · 13 Desember 2026
Build produksi lulus. 34 pengujian terarah lulus. Delapan rute publik diuji lokal dengan Chromium. Katalog tanpa koneksi database memperlihatkan keadaan gagal memuat. Komponen belajar dashboard diuji terpisah memakai data contoh. Belum deploy atau menguji transaksi produksi.

P03 V4 — 13 Desember 2026. Pemilihan paket, perbandingan, navigasi materi dan kontak promotor. Build produksi dan 39 tes terarah lulus. Belum deploy. Lihat BACA-V4.md.

## 0.12.0-beta.2 | 13 Desember 2026
P02, P04–P07, P09, P10-07 dan P12 diuji secara lokal pada cakupan perubahan. Migrasi 043. P13 build berhasil, deployment belum dilakukan. Commit Git dan skema produksi tidak tersedia dalam ZIP. P10-12 tetap menunggu validasi akses. Lihat BETA2-VERIFIKASI.md dan MULAI-BETA-2.md.

## Beta.3 | P03 P04 P05 P07 P09 P11 P12 | Kandidat lokal
Build Next.js berhasil dan healthcheck standalone lokal mengembalikan 0.12.0-beta.3. Vitest 444 lulus, 6 dilewati. Uji tambahan penahanan materi contoh lulus, pengujian ulang 9 kasus akun dan pemasaran lulus, 5 uji jaringan core lulus. Migrasi 044 diuji pada PGlite. Belum menjalankan migrasi di VPS, build Docker produksi, uji visual lintas perangkat, transaksi nyata atau pemeriksaan sesi pengguna. Lihat MULAI-BETA-3.md sebelum merilis. Manifest lama hanya berlaku untuk rilis asal.

## P00 P03 P04 P05 P12 • Revisi dashboard
Vitest 446 lulus, 6 dilewati. Build webpack berhasil setelah penyesuaian props /akun. Belum diuji dengan sesi produksi, data lintas cabang atau transaksi nyata. Tidak ada deployment. Lihat Audit-KonsepSTIFIn.md.

## 13 Desember 2026 • P02 P04 P05 P12 • Dashboard tahap 2
Baseline lokal 13a19e7 sampai 5f6c481. Navigasi, progres, kelas, beranda dan preferensi. Build webpack berhasil. Vitest 448 lulus, 6 dilewati. Chromium 12 kombinasi lokal dengan data simulasi untuk panel. Rekonstruksi dari tahap 1 sesuai 13 checksum. Tidak ada deployment. Lanjutkan P12 staging lalu P04/P05 dan P03 sesuai BACA-DULU-DASHBOARD.md. Gunakan tahap 1 untuk rollback. Rekaman terperinci ada di docs/dashboard-02.

## 13 Desember 2026 | Dashboard 3 | P04/P05 lokal, P12 parsial
Basis ZIP 4e6d56e5eff9c950b9a63753e980cb6254da5a8d, 13 checksum tahap 2 cocok. Berkas dan perubahan tercantum di docs/dashboard-03/update.patch. Tujuan dan batas fitur ada di DECISIONS.md. Node 24.24, npm ci --ignore-scripts, npm run typecheck, npm run build -- --webpack lulus. Vitest 456 lulus, 6 dilewati. Komponen Chromium terisolasi dengan WebM simulasi HTTP 206, muat ulang lalu pilih detik 17 berhasil, tanpa overflow pada 390/1024/1360. Health standalone 200, halaman kelas 200 tanpa bukti login, API kelas 503 pada lingkungan lokal tanpa konfigurasi produksi. Log di docs/dashboard-03. Tidak ada migrasi atau deploy. Pulihkan ZIP tahap 2 lalu build ulang untuk rollback.
Berikutnya cocokkan commit dan skema staging, periksa konfigurasi DB dan sesi, pastikan API kelas berfungsi untuk peserta aktif, tolak akses dicabut dan lintas cabang, periksa enam peran serta alur selesai dan lanjut dari akun sesuai BACA-DULU-DASHBOARD.md. P03 rekonsiliasi masih tertunda.

## 13 Desember 2026 | P04 P05 P12 | Dashboard 4
Dasar Dashboard 03, tujuh checksum sesuai, commit ZIP asal 4e6d56e5eff9c950b9a63753e980cb6254da5a8d. Perbaikan urutan autentikasi dan filter progres serta masa akses. Daftar berkas dan perubahan di docs/dashboard-04/update.patch, alasan di DECISIONS.md. Lokal Node 24.24.0. Build webpack dan typecheck lulus setelah memperbaiki pemanggilan katalog. Vitest 468 lulus, 6 dilewati. 12 uji terarah termasuk simulasi sesi dan layanan. Chromium dengan data simulasi pada 390, 1024, 1360 px lulus perluas daftar, tanpa overflow horizontal, filter Selesai melalui Enter. Standalone tanpa sesi health 200, kelas/dashboard/admin 401 sesuai harapan. Log di docs/dashboard-04.
Tanpa migrasi atau deployment. Belum ada akses staging dan database terkonfigurasi. P12 belum lengkap. Verifikasi sesi aktif dengan enam peran, isolasi cabang, hak dicabut, materi dan progres sesudah login. P03 masih perlu order uji Moota sampai refund. Untuk rollback pulihkan paket 03 dan build ulang dengan konfigurasi lama.

## 13 Desember 2026 | Dashboard 5 | P03 P04 P05 P07 P09 P12 P13
Basis Dashboard 04, semua checksum tahap 4 cocok. ZIP sumber awal 4e6d56e5eff9c950b9a63753e980cb6254da5a8d. Perubahan di docs/dashboard-05/update.patch dan source.sha256, alasan di DECISIONS.md. Panel admin memuat laporan dan jaringan hanya jika dipilih. Jumlah jenis katalog serta pintasan promotor dan cabang. Tanpa migrasi baru. Node 24.24, npm test -- --maxWorkers=5 menghasilkan 477 lulus dan 6 dilewati. Typecheck dan build webpack lulus. Chromium pada HTML admin simulasi 390, 1024 dan 1360 px, fokus tombol Tab dan lebar panel sesuai. Health 200, kelas tanpa sesi 401, kedua panel admin tanpa sesi mengarahkan ke login melalui HTML streaming. Admin dan super admin dapat membuka ringkasan simulasi, empat peran lain ditolak. PGlite mencatat satu pembayaran, satu permintaan rekonsiliasi, saldo nol setelah refund dan pengulangan callback. Log di docs/dashboard-05.
Staging dan produksi belum diakses. Periksa sesi aktual, isolasi antar cabang dan siklus pembayaran bertanda tangan sampai aktivasi lalu pencabutan akses pada refund. Ukur waktu respons dengan data staging. Rilis hanya setelah verifikasi dan backup. Rollback dengan membangun ulang paket 04 dengan konfigurasi yang sama.

## 13 Desember 2026 | Dashboard 6 | P03 P04 P05 P06 P07 P12
Dasar Dashboard 05, checksum 13 berkas cocok. ZIP awal 4e6d56e5eff9c950b9a63753e980cb6254da5a8d. Daftar berkas dan perubahan di docs/dashboard-06/update.patch, alasan di DECISIONS.md. Kartu admin berikon, panduan tab mitra, label dan filter materi wajib, prioritas materi wajib yang terbuka, tahapan checkout berbayar dan keterangan durasi akses. Tidak ada migrasi baru.
Node 24.24.0 lokal, npm test -- --maxWorkers=5 menghasilkan 481 lulus dan 6 dilewati. Build Webpack dan typecheck lulus. Chromium dengan data simulasi pada komponen kelas dan checkout lebar 390, 1024 dan 1360 piksel, tanpa overflow horizontal. Filter menyisakan dua dari tiga pelajaran. PGlite memastikan satu hak akses setelah callback ganda, akun lain ditolak, saldo nol dan materi tertutup setelah refund penuh diproses serta callback dikirim ulang. Log tersedia di docs/dashboard-06.
Staging dan produksi belum diakses. Berikutnya periksa visual admin dan mitra dengan sesi nyata, isolasi cabang, callback bertanda tangan, waktu antrean rekonsiliasi, akses setelah refund dan pengiriman notifikasi dalam sandbox. Rollback dengan membangun ulang paket 05 memakai konfigurasi semula.

## 13 Desember 2026 | Dashboard 7 | P01 P04 P07 P09 P11 P12
Basis Dashboard 06, 12 checksum cocok. ZIP sumber awal 4e6d56e5eff9c950b9a63753e980cb6254da5a8d. Lihat docs/dashboard-07/update.patch dan source.sha256 untuk berkas. Login dan daftar Google atau WhatsApp, penautan eksplisit, ilustrasi, pintasan akun, filter tenggat CRM dan pilihan cabang sesuai penugasan. Migrasi aditif 045-account-providers.sql. Keputusan dan alasan di DECISIONS.md.
Lokal Node 24.24.0, TypeScript dan build Webpack lulus. Vitest 488 lulus, 6 dilewati. PGlite migrasi berulang dan sesi, OTP, penautan, verifikasi identitas, pembatasan admin dan akun nonaktif. Penyedia eksternal simulasi. Chromium pada build lokal dengan konfigurasi uji dan respons pengiriman OTP simulasi, tombol Google tampil, formulir WhatsApp dapat mencapai input OTP tanpa overflow horizontal di 390, 1024, 1360 px. Health 200. Log dan pratinjau di docs/dashboard-07.
Belum menjalankan migrasi di server, verifikasi domain, pengiriman nyata, OAuth Google nyata, sesi admin dan cabang staging atau deployment. Uji regresi akun lama, referral, callback resmi, pembatasan antar cabang dan pemulihan pada staging. Rollback ke 06 sesuai AKTIVASI.md dengan mempertahankan tabel.

## 13 Desember 2026 | Dashboard 8 | P01 P03 P04 P05 P06 P07 P11 P12
Basis Dashboard 07, 24 checksum sesuai, commit ZIP awal 4e6d56e5eff9c950b9a63753e980cb6254da5a8d. Daftar berkas di docs/dashboard-08/source.sha256. Rincian perubahan di update.patch dan DECISIONS.md. Migrasi 046 untuk profil, target, pemulihan dan notifikasi. Profil, reset WA, lepas tautan, ringkasan member, mitra, tren admin, hemat katalog dan checkout. Node 24.24.0 lokal, build Webpack dan typecheck lulus. Vitest 494 lulus, 6 dilewati. Enam uji tambahan cabang lulus. PGlite memeriksa migrasi dua kali, pencabutan sesi dan kelayakan antrean. Uji profil memakai adapter simulasi. Chromium komponen profil dan grafik dengan data contoh, halaman pemulihan dengan respons OTP simulasi pada 390/1024/1360, tanpa overflow. Health lokal OK dan tamu profil diarahkan ke login. Bukti di docs/dashboard-08.
Belum diterapkan di staging atau produksi. Langkah berikutnya uji sesi aktual, cakupan cabang, pengiriman dengan akun uji berizin dan pembayaran sandbox. Kriteria dan rollback ke 07 ada di AKTIVASI.md. Nonaktifkan antrean baru sebelum mengganti worker.

## 13 Desember 2026 | Dashboard 9 | P03 P04 P12
Sumber ZIP 3f04cc5663eb26510cf8dd5719588727540f7110, seluruh 32 checksum Dashboard 8 sesuai. Implementasi lokal Doit.id pada produk digital, status admin, pencarian dan filter riwayat anggota. Berkas dan alasan tercatat di docs/dashboard-09/source.sha256 serta DECISIONS.md. Migrasi aditif 047-doit.sql. Node 24, typecheck dan build webpack lulus. Vitest 497 lulus dan 6 dilewati. Uji cabang terpisah 6 lulus. PGlite dengan migrasi 002, 007 dan 047 dua kali untuk migrasi baru, API pembayaran simulasi, signature, kepemilikan, nominal, kedaluwarsa, webhook berulang, akses dan refund. Smoke lokal memeriksa health, webhook.test, penolakan signature salah, payload tidak lengkap dan akses tamu. Log di docs/dashboard-09.
Belum ada transaksi eksternal, migrasi server, verifikasi staging/produksi atau uji visual lintas perangkat. Perlu kredensial merchant dan endpoint HTTPS staging. Ikuti AKTIVASI.md untuk verifikasi sandbox, kriteria aktivasi dan rollback. Refund dari penyedia masih perlu rekonsiliasi admin.

## 13 Desember 2026 | Dashboard 10 | P03 P12 | Tested lokal
ZIP 12e9d456ec9c3c4e0ca51272c4bff3c39d8bc7bb. Filter dan pemeriksaan saldo Doit.id di admin, pemisahan instruksi pembayaran. Daftar berkas di docs/dashboard-10/source.sha256. Tanpa migrasi baru. Cache tsconfig.tsbuildinfo dikeluarkan dari paket. Node 24, build Webpack dengan TypeScript lulus. Vitest 500 lulus dan 6 dilewati setelah memperbaiki pesan daftar kosong. Enam uji cabang lulus. Health lokal OK, tamu diarahkan ke login melalui HTML. Belum diuji dengan sesi admin staging, merchant eksternal atau produksi. Uji penerimaan dan rollback ke tahap 9 di docs/dashboard-10/AKTIVASI.md.

## 13 Desember 2026 | Dashboard 11 | P03 P12 | Tested lokal
Basis Dashboard 10. Pencarian kode dan navigasi daftar admin. Berkas tercatat di docs/dashboard-11/source.sha256, keputusan di DECISIONS.md. Migrasi tetap 047. Node 24, tsc --noEmit dan build Webpack lulus. Vitest 506 lulus, 6 dilewati. Uji tambahan navigasi dengan data simulasi lulus, 6 uji cabang lulus. Health OK dan tamu dialihkan ke login dari daftar maupun rincian. Belum diuji di staging atau produksi. Langkah berikutnya uji sesi admin, volume data dan layar ponsel sesuai docs/dashboard-11/AKTIVASI.md. Rollback ke image tahap 10.

## Dashboard 12 • P05/P07/P08/P09/P12 • 13 Desember 2026
Pratinjau lokal berdasarkan Dashboard 11. Berkas di docs/dashboard-12/source.sha256. Build Webpack bersih dengan dependensi lokal berhasil, 130 tes LMS lulus. JSDOM memeriksa 50 pilihan, skor WSL, pengacakan ulang dan formulir video. PGlite menguji SQL dua kali. Chromium lokal tidak memiliki executable sehingga pengujian perangkat dan pemutaran tertunda. Verifikasi akun cabang, pembatasan akses dan undangan di staging masih diperlukan. Belum ada migrasi atau deployment server. Petunjuk dan rollback di docs/dashboard-12/AKTIVASI.md.

## 13 Desember 2026 • P05 • Dashboard 12 revisi
Basis da94b360083ffd5902ff2f486df379e81aef616e. Hapus src/app/belajar/akademi dan demo docs/dashboard-12, lepas tautan akun/cabang dan belajar/kelas. Perbarui admin/kelas/learning-admin.tsx, lib/learning-service.ts dan lib/workshop.ts agar workshop dapat memakai akses LMS. Migrasi 049-workshop-lms.sql. Uji lokal PGlite skema terbatas lulus untuk impor ulang, materi lama, akses manual, silabus aktif dan dicabut serta penolakan layanan lain. Sintaks TSX lulus. Belum build penuh atau staging. Lihat docs/dashboard-12/AKTIVASI.md untuk uji lanjutan dan pemulihan.

13 Desember 2026 • P05 • Koreksi Coolify. Dockerfile menyertakan workshop.ts untuk runner. Typecheck, build Next.js, impor modul runner dengan Node 24 dan 15 tes LMS lokal lulus. Belum diuji pada Docker atau Coolify. Pemulihan mengikuti AKTIVASI.md.

## 13 Desember 2026 · P05 Dashboard 13
Implementasi lokal dan hasil uji di P05-AKTIVASI.md. Perubahan pada scripts/academy, learning-service, workshop, API learning, kelas admin, portal, classroom, CSS dan verifikasi sertifikat. Staging, validasi nama, materi dan produksi masih menunggu. Rollback melalui commit dan snapshot terkait.

## 2026-12-13 • P05 V14

Katalog, akun, kelas, produk dan admin diperbarui di src/app. scripts/v14 memperbarui materi V13 tanpa menambah produk. Build Next.js dan 46 tes antarmuka lulus. Uji PGlite lokal untuk 12 akun mencakup pembatalan, penerapan dan pengulangan dengan 50 produk berisi bab, 631 sesi dan 52 ujian. Katalog diuji dengan data simulasi pada lebar 380 dan 1280 px. Produksi belum diuji. Aktivasi dan pemulihan mengikuti P14-AKTIVASI.md.

## 2026-12-13 · P05 · KonsepSTIFIn_V15 · Implementasi lokal
Lokasi src/app/evaluasi, src/app/api/v15, src/lib/v15, private/v15, migrasi 051–052, kelas dan portal V14, Dockerfile dan pengujian. Penambahan evaluasi dan materi menjaga akun dan transaksi lama. Titik awal arsip main (7), tanpa metadata commit git. Status uji dan batasan ada di docs/V15.md. Belum ada staging atau deployment. Syarat rilis meliputi review soal, hak media, tanda tangan, uji akses dan QR pada domain target. Cadangkan database dan storage sebelum aktivasi. Rollback mengikuti panduan V15.

## 2026-12-15 • V16 RC1 • P01, P03, P04, P05
Diuji lokal. Baca BACA-V16.md untuk bukti, risiko tersisa, pemeriksaan rilis dan pembatalan. Perubahan meliputi registrasi dan identity/store, 053-member-region, product-checkout dan learning-service, integration-settings, doit, moota-store, API checkout dan voucher, member portal, pengelolaan produk, pesanan dan notification-worker. Target mengurangi input berulang dan perubahan ENV, memantau pembayaran tanpa akses, mempertahankan dependency V15. Belum diuji di staging atau produksi.

## 15 Desember 2026 • P01/P02/P03 • 0.16.1-rc.1
Formulir layanan, public-refresh.css, API account/me dan contact, dashboard-chat-service serta tes terkait. Lihat BACA-V16.1.md untuk temuan, alasan perubahan, hasil uji lokal, pemasangan, pembatalan dan pekerjaan tersisa. Belum deployed.

## 2026-12-15 • V17 • P01–P05
P01 profil dan kontak, P02 permintaan keluarga dan tiket, P03 keranjang dan transaksi, P04 akses belajar, P05 navigasi admin. Perubahan di src/app/{akun,api,produk,belajar,admin}, public-interest-action dan src/lib/{interest-store,member-cart}. Build dan health lokal berhasil, 237 lulus dan 3 dilewati pada rangkaian utama. Uji tambahan keranjang, izin dan pemilik KSF berhasil. Berikutnya periksa 053 dan webhook hingga hak akses. Panduan dan pemulihan di BACA-V17.md.

## 2026-12-15 • V18 • P01–P05
Permintaan layanan lebih singkat dan pembelian berulang lebih mudah. P01–P02 di src/app/cek-biaya-tes, public-interest-action, akun/{mitra,cabang,profil,aktivitas,components}, api/{account,interests}, src/lib/{referral-service,identity/store} dan scripts/notification-worker.mjs. P03–P04 di akun/keranjang, api/learning, src/lib/{member-cart,learning-service}, scripts/migrations/054-member-cart.sql. P05 di src/app/admin/{kelas,pesanan}. Rincian perubahan dan pengujian di BACA-V18.md. Uji lokal build Next, 529 lulus dan 6 dilewati pada Vitest, 275 lulus pada rangkaian Node. Belum diverifikasi di staging atau produksi. Selanjutnya pastikan dua perangkat, pembayaran hingga akses, dan penghentian WA lewat akun uji. Jika bermasalah ikuti pemulihan antrean ks18 sebelum mengembalikan V17.

## 2026-12-15 • P01–P05 • V19 RC lokal

Berkas utama ada di src/app/admin/{kelas,pengaturan}, src/lib/{pg-store.ts,pg19.json,learning-service.ts,product-readiness.ts}, public/pg19, src/app/api/learning/{pg,files,upload} dan scripts/smoke-release.mjs. Editor, akses ebook dan pemilihan gateway diringkas karena file lama gagal diunggah dan produk kosong dapat diaktifkan. Lihat BACA-V19.md untuk hasil uji, prioritas dan rollback. Belum deploy. Selesai di produksi setelah sepuluh produk terisi, unduhan member teruji dan checkout Moota diverifikasi. Doit.id menunggu persetujuan.

## 2026-12-16 · V20 RC1 · P01–P05

Audit baca produksi V19 menemukan 67 produk, termasuk tiga kelas yang lolos hitungan draf namun belum mencapai tujuh pelajaran terbit. Moota utama, Doit.id menunggu persetujuan. Perubahan lokal di src/app/akun, src/app/api/account, src/app/belajar, src/app/produk, src/app/admin, src/lib/{identity/store,learning-service,practice20,reading-choice}, scripts/migrations/055-member-preferences.sql dan scripts/smoke-release.mjs. Sasaran mengurangi input berulang, membuka ebook dari satu tempat dan memisahkan materi terbit dari draf. Hasil uji, langkah aktivasi 055, kriteria penerimaan dan prioritas di BACA-V20.md. Belum ada deploy V20. Rollback kode V19 dengan kedua kolom opsional tetap disimpan.

## 16 Desember 2026 · V21 RC1 · Paket lokal
P01 akun/profil dan api/account/profile toleran terhadap ketidaktersediaan notifikasi. P02 lead-list, growth-center dan akun/cabang untuk tindak lanjut. P03 admin/website, site-copy, site-store, beranda dan detail produk. P04 admin/kelas, api/admin/workbook dan belajar/kelas untuk latihan opsional. P05 member-directory dan cadangan gambar publik di api/learning/covers.
Build produksi berhasil. Vitest 537 lulus dan 6 dilewati. Smoke standalone dengan PGlite berhasil termasuk CMS, revisi, profil saat tabel notifikasi hilang, latihan dan 10 PDF. Belum deploy atau menguji konkurensi PostgreSQL nyata. Lihat BACA-V21.md untuk batasan, prosedur dan rollback ke V20.

## 16 Desember 2026 · V22 RC1
Produksi V21 telah menerima 11 latihan pilihan dan inventaris menampilkan 0 temuan otomatis. Paket lokal V22 mengubah akun/profil, admin/kelas/learning-admin, akun/mitra/growth-center, akun/cabang, lib/pace, admin/pengaturan/integration-panel, pengujian dan dokumentasi. Build berhasil. Vitest 540 lulus, 6 dilewati. Smoke standalone PGlite lulus termasuk saran dan penyimpanan profil serta akses sepuluh PDF. Belum menguji transaksi nyata atau tampilan V22 di HP produksi. Pemulihan dan prioritas P01–P04 ada di BACA-V22.md.

## 16 Desember 2026 · V23 RC1
Paket lokal. Perubahan pengaturan dan direktori member, operations-service, learning-service, editor produk, akun/cabang, mitra/growth-center, API work dan leads, lead-list, serta migrasi 056. Build berhasil, 541 tes lulus dan 6 dilewati. Smoke standalone PGlite termasuk migrasi berulang, agenda, CRM, akses duplikat, profil dan 10 PDF berhasil. Produksi dan perangkat fisik belum diuji. Urutan pemeriksaan dan pemulihan di BACA-V23.md.

## 16 Desember 2026 · V24 RC1
Paket lokal. Perubahan admin/kelas/learning-admin, belajar/course-cover, akun/components/study-hub dan lead-list, akun/cabang, reminder24 dan smoke-release. Build berhasil. Vitest 544 lulus dan 6 dilewati. Smoke standalone PGlite berhasil termasuk 10 PDF serta login ulang dan akses kelas setelah reset. Galeri produksi, kalender di HP dan transaksi nyata belum diuji. Lihat BACA-V24.md untuk pemulihan dan prioritas.

## 16 Desember 2026 · V25 RC1
Paket lokal. Detail produk, checkout, shelf dan next-study, classroom, course-cover, API referral/activity dan growth-center. Build berhasil, 546 tes lulus dan 6 dilewati. Smoke PGlite berhasil termasuk kanal kampanye, 10 PDF dan akses setelah reset. Periksa BACA-V25.md untuk langkah instalasi dan pemulihan. Belum deploy, menguji HP fisik atau pembayaran nyata.

## 16 Desember 2026 · V26 RC1
Perubahan keranjang, admin/pengaturan, API admin/check-books dan scripts/smoke-release.mjs. Build produksi lokal berhasil, 547 tes lulus, 6 dilewati. Chromium lokal memakai data simulasi dan memblokir permintaan keluar. Uji 16 rute di 320/390/1440 px, 10 PDF, satu ebook sengaja tanpa file, penolakan akses member, reset dan pemulihan snapshot PGlite berhasil. Petunjuk dan kriteria produksi di BACA-V26.md. Belum deploy.

## 16 Desember 2026 · V27 RC1
Pembaruan akun, checkout, prioritas kontak, ringkasan BM dan admin, serta pemulihan kesalahan. Build lokal dan uji aplikasi mandiri lulus. Node 275 lulus, Vitest 548 lulus dan 6 dilewati. Produksi, pembayaran nyata dan cadangan asli belum diuji. Lihat BACA-V27.md untuk verifikasi dan cara kembali ke V26.

## V30 • 16 Desember 2026 • P00/P02–P07/P09
Gabungan dari V29 dan RC16. Komponen action-guide pada tes-stifin, jadi-promotor dan akun/mitra membantu pemilihan dan promosi. Akun/cabang menampilkan pembagian sisa target. Produk/product-checkout dan belajar/portal menautkan pemeriksaan pembelian. Admin/kelas, learning-service dan product-readiness menjaga materi editorial. Audit tambahan scripts/audit-release.mjs dan usulan scripts/editorial. Versi package 1.0.0-rc.4.
Build produksi lokal lulus. Node 184 lulus, Vitest 557 lulus dan 6 dilewati. Server standalone lokal mengembalikan versi yang sesuai, status 200 dan panduan baru di kedua landing page. Belum diverifikasi pada HEAD GitHub atau data produksi. Lanjutkan pengujian staging menurut MULAI-V30.md. Rollback melalui commit terakhir sebelum V30.

## 16 Desember 2026 • V31 • P01/P03/P04/P10
Pendaftaran email, pilihan sinkronisasi di profil, pengaturan Super Admin, migrasi 057, worker email, Dockerfile dan tes list. Build lokal lulus. Node 184 + 1 uji PGlite, Vitest 557 + 1 uji panel lulus dan 6 dilewati. API Mailketing disimulasikan. Belum di-deploy dan belum ada validasi akun produksi. Uji persetujuan, list uji serta autoresponder dan cara rollback di MULAI-V31.md.

## 16 Desember 2026 • V32 • P01/P03/P04/P10
Email layanan untuk empat aktivitas LMS dan empat naskah edukasi untuk diekspor. UI dan API admin email-studio, src/lib/email-studio.ts, scripts/email-studio.mjs, email-notification-worker, Dockerfile dan migrasi 058. Pengujian lokal build dan typecheck lulus, Node 185 + 2, Vitest 558 + 1, enam dilewati. Uji acara PostgreSQL memakai PGlite. Tidak ada kiriman produksi, perubahan list eksternal maupun deployment. Panduan aktivasi, pengujian dan rollback di MULAI-V32.md.

V32 • 16 Desember 2026 • P00/P12. Perbaikan CI di interest-store.integration.test.ts membatasi koneksi uji migrasi 044 menjadi satu agar transaksi utuh. smoke-release.mjs menyertakan modul Mailketing V31 dan V32 sesuai Dockerfile. Uji lokal standalone dengan PGlite lulus. Untuk membatalkan perubahan tes, revert commit CI tanpa mengubah database.

## 17 Desember 2026 • V33–V35 • P02/P04/P05/P07/P09/P11/P12
Kandidat gabungan 1.0.0-rc.7 dari V32 main 1ab6f9ce7618a15d1f1a20fe92baa8c4ed757a00. Perjalanan Saya, dashboard khusus Super Admin Pusat Pertumbuhan, laporan cohort dan CRM, pembuat tautan UTM serta status email V32; dokumentasi dan pengujian terkait. Tidak ada migrasi baru, import subscriber, perubahan jadwal, worker, pengiriman email, akses LMS atau gateway. Build produksi lokal (termasuk pemeriksaan TypeScript) lulus; suite Node 189 lulus, Vitest 566 lulus dan 6 dilewati. Setelah menserialkan pembacaan dashboard agar kompatibel dengan harness PGlite, uji koneksi SQL dan smoke HTTP standalone lengkap lulus. Data sintetis saja. Belum diverifikasi pada PostgreSQL produksi, browser perangkat nyata, CI GitHub atau deployment. Lihat MULAI-V35.md untuk quality gate, staging dan rollback ke V32.

## 17 Desember 2026 • V36–V40 • P04/P06/P07/P09/P11/P12
Kandidat kumulatif 1.0.0-rc.8 dari merge V35 main 9bd26956636d9ccb6e1a665a99cad933e26682b7. Dua puluh naskah pendidikan (5 per list) dengan preview/editor/copy; ruang operasional segmentasi eksklusif dan antrean CRM prioritas; agenda 7 hari promotor; pembinaan scope BM. Rute admin/pertumbuhan/seri, admin/pertumbuhan/operasional, akun/mitra/agenda, akun/cabang/pembinaan; library growth-operations, education-series, growth-query dan integrasi menu. Tidak ada migrasi baru, perubahan worker, import atau pengiriman, penyimpanan suntingan email, status Mailketing atau deployment. Build dan typecheck lulus; Node 191 lulus; Vitest 572 lulus, 6 dilewati. Smoke HTTP standalone PGlite akhir lulus, termasuk agenda, role guard, penugasan cabang dan regresi sebelumnya. Data sintetis saja; CI/staging/PostgreSQL produksi, kualitas visual perangkat nyata, load query dan aturan eksklusi/tautan unsubscribe native Mailketing belum diverifikasi. Lihat MULAI-V40.md untuk quality gate dan rollback kode ke V35 atau image produksi sehat sebelumnya.

## 17 Desember 2026 • V41–V50 • P02/P03/P04/P07/P08/P09/P11/P12
Kandidat kumulatif 1.0.0-rc.9 dari merge V40 b5b9ce6495f976a95f4ea5a4a0da90a23b88fa23 (CI PR #8 sukses). Kalkulator kapasitas tepat dari katalog/promo, notes intake editable, UTM hero→calculator; konversi cohort CRM dan ledger nyata, enam draf follow-up manual; jalur promotor scoped sesi memisahkan CRM, akses LMS, role/pemetaan, link onboarding existing; pembinaan BM 30 hari. Rute cek-biaya-tes, admin/pertumbuhan/konversi, akun/jalur-promotor dan perluasan akun/cabang/pembinaan; library conversion-plan/query/store, PublicInterestAction, dan navigasi. Tidak ada migrasi baru, pengiriman, perubahan role, gateway, worker, list atau deployment. Build produksi termasuk TypeScript lulus; Node 193 lulus; Vitest 576 lulus, 6 dilewati. Smoke HTTP standalone PGlite lulus (kalkulator, agregat konversi, member dan promotor path, scope BM dan regresi). Data sintetis, CI baru/staging/produksi, visual perangkat nyata dan uji load belum; status CRM tidak membuktikan kelulusan resmi. Lihat MULAI-V50.md untuk aktivasi dan rollback ke V40.

## 17 Desember 2026 • V51–V55 (P03/P04/P05/P06/P07/P11/P12/P13)
Basis main fb65fceade0411a5fc9ba0acafe183588902dff5 tree 47f780d7eef71c84ac87013aec916590f573ac51; 1306 dari 1307 blob source lokal cocok (beda cache tsconfig.tsbuildinfo hasil kompilasi, tidak akan diikutkan dalam perubahan). Log Coolify menunjukkan healthy dan rolling selesai; health live rc.9. Kandidat rc.10: order-filter, commerce-service, admin/pesanan, learning-service, purchase-access, portal belajar, study-hub, aktivitas dan hub mitra; panel pemenuhan baca saja per order (superadmin). Uji lokal dan deployment kandidat dicatat sesudah gate. Migrasi tetap 058; tidak ada perubahan Mailketing, aktivitas nyata, role, tarif atau komisi. Rollback kode/image rc.9. Lihat MULAI-V55.md.

Hasil lokal final rc.10: Node unit 193 lulus; Vitest 586 lulus, 6 dilewati (153 file lulus, 3 dilewati) setelah koreksi kompatibilitas query literal Doit.id; typecheck dan build Next/Turbopack lulus. Smoke standalone HTTP disposable PGlite lulus termasuk order-specific grant, admin status panel dan pencarian nama pelanggan. Tidak ada panggilan pengiriman nyata. Native PostgreSQL CI, perangkat nyata dan transaksi produksi kandidat belum diverifikasi. Jangan merge sebelum CI lulus.

## 2026-12-17 • P01 • 1.1.0-rc.1

Kandidat staging member dan CRM. Sinkronisasi mati untuk mencegah pendaftaran ulang sebelum penghentian eksternal terbukti. Migrasi 059 aditif. Lihat [pengujian, batasan dan rollback](panduan/PANDUAN-RC1.md). Belum dipasang di produksi.

## 2026-12-17 · P01/P04 · Implemented
Satukan halaman masuk agar pengguna tidak perlu memilih portal sebelum autentikasi. Berkas terkait src/lib/role-navigation.ts, src/app/akun/tujuan/page.tsx, src/app/login/page.tsx, src/app/akun/login/page.tsx, src/app/admin/login/page.tsx, src/lib/product-links.ts, src/proxy.ts, src/app/admin/portal-navigation.tsx, src/app/akun/cabang/page.tsx, tests/login-home.test.mjs, docs/DECISIONS.md. Dua pengujian Node lokal lulus untuk urutan peran dan validasi tujuan. Periksa CI pada commit terkait, lalu uji di staging dengan akun multiperan, Google/WA terkonfigurasi, checkout, reset, dan penolakan akses admin bagi member. Produksi belum diverifikasi. Batalkan dengan revert commit ini dan deploy ulang tanpa mengubah database.
P01/P04 · 2026-12-17 · src/app/meta-pixel.tsx mengecualikan /login seperti halaman akun lama. scripts/smoke-release.mjs menguji rute lama dan tujuan berdasarkan sesi pada build standalone. Lihat CI untuk hasil. Batalkan bersama perubahan P01 di atas.

## 17 Desember 2026 — 1.2.0-rc.1 — kandidat lokal

P01–P07 dan P09. Dasar 908009f3a2a6f7b89de5ee8bf8da2a8b09587145. Perubahan di src/app/akun, admin, components, public-interest-action, API referral dan members, src/lib, tests dan versi npm. Tanpa migrasi tambahan. Belum ada commit atau rilis produksi dari paket ini.

Build Next.js, TypeScript dan ESLint selesai dengan kode 0. Lint mengeluarkan pesan parser AwaitExpression. Vitest 587 lulus dan 6 dilewati. Node unit 212, identitas 79, jaringan 7 dan skrip 8 lulus. Uji HTTP lokal memakai build standalone, akun sintetis dan PGlite dengan beberapa koneksi. Pengujian mencakup login, tujuan peran, halaman mitra dan cabang, penolakan akses admin untuk member, segmen, monitor email dan pembacaan hasil ekspor XLSX. Klien uji mengizinkan cookie Secure melalui HTTP loopback hanya saat pengujian.

Uji lanjutan di staging mencakup PostgreSQL asli, HTTPS, antarmuka ponsel, alur pesanan, isolasi antarcabang dan berhenti berlangganan di penyedia. Belum diuji dengan transaksi atau pengiriman produksi. Jika gagal, kembalikan commit gabungan dan deploy versi sebelumnya.

## 27 Desember 2026 · P00/P01/P02/P03/P04/P05/P06/P07/P09/P11/P12

Commit 1ff1a80 pada fix/audit-platform-20261227. Perbaikan preferensi saat mendaftar, pembatasan input, navigasi dan cleanup konteks Docker. Daftar berkas, alasan dan langkah pemulihan di [laporan audit](AUDIT-2026-12-27.md). Lokal lulus 592 Vitest, 6 integrasi PostgreSQL, 307 Node, lint, tipe, build, smoke HTTP, 19 skenario browser dan restore sintetis. Uji produksi terbatas halaman publik dan pengalihan login. Verifikasi akun resmi, data, penyedia dan pemulihan server masih terbuka. Belum deploy.

## 27 Desember 2026 · P00/P12 · Pembersihan dokumentasi

Basis main ca33e2f, branch chore/cleanup-docs-20261227. Hapus 172 Markdown, 65 TXT dan 47 patch historis (2.120.816 byte). Jumlah tiga jenis berkas ini di akar proyek turun dari 240 menjadi 31. README, BACA-DULU-DASHBOARD, panduan migrasi dan pengujian, catatan keputusan, status dan enam panduan aktivasi dashboard diperbarui. Daftar tepat tersedia melalui `git diff --name-status ca33e2f HEAD` pada commit pembersihan.

Validasi lokal meliputi 31 tautan relatif, pemeriksaan rujukan nama berkas dalam kode, git diff --check dan 8 tes skrip yang lulus. Tidak ada perubahan runtime, pengujian, migrasi, dependensi, kredensial atau data produksi. Tidak ada deployment. Pulihkan satu berkas dengan `git restore --source=ca33e2f -- nama-berkas` pada salinan kerja bersih atau revert commit pembersihan untuk seluruh paket.

## 27 Desember 2026 · P00/P12 · Pembersihan tahap kedua

Basis main 2aaf25f sesudah PR #13. Branch chore/cleanup-arsip-20261227 menghapus 106 berkas historis atau tidak terpakai dan memindahkan 32 berkas. Akar proyek turun dari 48 menjadi 17 berkas. Perbaiki tautan arsip di BACA-DULU-DASHBOARD.md dan TEST-PLAN.md, rujukan panduan RC1 serta indeks README. Daftar lengkap melalui `git diff --name-status 2aaf25f HEAD` pada commit ini.

Delapan tes skrip dan tujuh tes Vitest terkait lulus. Lima tes navigasi yang sama juga lulus tanpa argumen konfigurasi. Tidak ada perubahan aplikasi, skema, aset publik atau data produksi. Tidak menjalankan build penuh atau deployment. Untuk rollback gunakan revert commit ini atau ambil berkas tertentu dari [arsip sebelum tahap kedua](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/2aaf25f4611821c4c452b5b978574374e28a938b).

## 27 Desember 2026 · P00/P12 · Folder utama

Basis 1751e2e. AGENTS.md sudah mencakup seluruh AGENTS-ADDENDUM.md. Gabungkan BACA-DULU-DASHBOARD.md ke README.md dan sesuaikan rujukan AGENTS.md. Keluarkan next-env.d.ts dari Git dan konteks Docker melalui .gitignore serta .dockerignore. Akar repositori kini memuat 14 berkas terlacak. npm run typecheck membuat ulang deklarasi yang dihapus dan lulus. Pemeriksaan 27 tautan relatif dan 13 rujukan arsip lulus. Tanpa perubahan aplikasi, skema atau deployment. Untuk membatalkan, revert commit ini.

## 27 Desember 2026 · P01/P04/P07/P09/P12 · Prioritas dashboard

Basis 2cce2f2. Perubahan mencakup layout akun, cabang, hub mitra, study-hub, komponen priority dan CSS, modul priority dan priority-analytics, API account/priority, privasi, konfigurasi contoh, paket posthog-node, tes dan smoke-release. [Panduan pemeriksaan dan rollback](panduan/PRIORITAS-DASHBOARD.md).

Build lokal lulus. Lulus 30 tes Vitest terkait, 212 tes unit Node, 8 tes skrip dan 6 tes integrasi PostgreSQL sementara. Uji alur pada hasil build lulus dengan data simulasi, termasuk pemeriksaan peran cabang dan promotor. Chromium melaporkan nol kesalahan tata letak pada 19 pemeriksaan. Pengiriman PostHog dimatikan selama uji alur. Belum ada verifikasi penerimaan klik di staging atau deployment produksi. Tanpa migrasi dan tanpa perubahan harga.

## 28 Desember 2026 · P04/P07/P09/P12 · Pembinaan, kontak dan masa akses

Basis 52731e4. Perubahan 27–28 Desember pada halaman akun, komponen coaching, contact-pages, lead-list, study-hub, growth.module.css, network-service dan network-store beserta tes halaman, pembinaan, masa akses dan tests/network/core.test.mjs. [Panduan dan batas fitur](panduan/PRIORITAS-DASHBOARD.md).

Daftar yang melebihi 100 kontak dapat menyembunyikan kontak baru di luar halaman pertama. Pengelompokan kini dilakukan sebelum pembagian halaman untuk daftar besar. Uji 104 kontak mencakup halaman kedua, kontak baru, penolakan dan penutupan. Pencarian BM mempertahankan draf saat filter berubah. Klien dapat meninjau akses yang akan berakhir dalam tujuh hari.

Lint, pemeriksaan tipe, build dan uji alur lokal lulus. Sebanyak 46 tes terkait akun, 7 tes jaringan, 212 tes unit Node, 8 tes skrip dan 6 tes integrasi PostgreSQL sementara lulus. Tidak ditemukan kesalahan tata letak dalam uji browser dengan akun simulasi. Belum ada pengujian staging atau penerapan produksi. Sebelum rilis, periksa ketiga alur pada akun uji di staging. Untuk membatalkan perubahan, revert commit fitur. Tidak ada migrasi atau perubahan harga.

## 28 Desember 2026 · P09/P10-04/P10-06/P10-07/P12 · Evaluasi BM

Basis 20552e2 sesudah PR #17. Berkas utama di src/app/akun/cabang meliputi page.tsx, trend.tsx, coaching.tsx dan growth.module.css. Riwayat terotorisasi di src/lib/identity/store.ts dan pembulatan di branch-metrics.ts. Tambahkan tes komponen, branch-metrics, branch-growth dan scripts/smoke-release.mjs. [Panduan membaca grafik](panduan/PRIORITAS-DASHBOARD.md).

BM dapat meninjau enam bulan tanpa menarik data peserta tambahan dan menyaring aktivitas digital dalam daftar pembinaan. Riwayat kosong berbeda dari jumlah nol. Bulan berjalan dikecualikan dari evaluasi akhir. Target yang belum tercapai tidak lagi dibulatkan menjadi 100%.

Lokal lulus 213 tes unit Node, 80 tes identitas dan 5 tes komponen BM. Lint dan build lulus. Uji alur dengan PGlite sementara dan Chromium 131 lulus, termasuk grafik pada 320, 390 dan 1440 piksel serta pencarian promotor. Belum diverifikasi pada staging atau produksi. Di staging periksa histori sinkronisasi, target terakhir dan batas cabang dengan akun uji. Batalkan dengan revert commit fitur. Tanpa migrasi. P10-12 tetap menunggu sumber data dan izin.

## 28 Desember 2026 · P01/P04/P07/P09/P11/P12 · Paket operasional tiga peran

Basis a385523 dari PR #18. Gabungkan alur pembinaan BM, pusat bisnis, pencarian dan jadwal kontak, materi promosi, aktivitas akun serta pengingat pribadi. [Panduan penggunaan dan batas fitur](panduan/PRIORITAS-DASHBOARD.md).

Berkas di src/app/akun meliputi page, aktivitas, cabang/pembinaan, components dan mitra. Sisi server mencakup API leads, growth-operations, network-service, network-store, identity/scoped-leads, promoter-followup dan reminder24. Uji komponen, izin, agregat dan alur terdapat di src, tests serta scripts/smoke-release.mjs.

Lokal lulus build, lint, typecheck, 619 tes Vitest, 6 tes integrasi terpisah di PostgreSQL 17, 213 tes Node, 81 tes identitas, 7 tes jaringan dan 8 tes skrip. Uji browser Chromium dengan data sementara lulus untuk 22 halaman dan variasi navigasi pada 320, 390 dan 1440 piksel, beserta interaksi khusus pembinaan BM. Verifikasi jadwal milik member tidak tampil di akun promotor lain. Tidak ada pengiriman PostHog dalam uji alur.

Belum diterapkan ke staging atau produksi. Periksa agenda, izin historis kontak dan jadwal akun uji setelah integrasi. Kontak lama tanpa kedua izin tidak masuk daftar promotor. Tidak ada migrasi, perubahan harga, atau pengiriman pesan. Untuk membatalkan, revert commit paket.

## 28 Desember 2026 · P04/P07/P09/P12 · Beranda tiga peran

Basis 4df3bfb dari PR #19. Di src/app/akun, komponen Horizon dan Dock digunakan oleh beranda pribadi serta cabang. Pusat bisnis menggunakan Horizon dan CampaignResults. Panduan ada di [Prioritas dashboard](panduan/PRIORITAS-DASHBOARD.md). Pengujian baru mencakup pemulihan pintasan, penyaringan kampanye dan pemuatan ulang browser dalam scripts/smoke-release.mjs.

Pengujian lokal mencakup build, typecheck, lint, 628 tes Vitest, 6 tes integrasi PostgreSQL 17 terpisah, 213 tes Node, 81 tes identitas, 7 tes jaringan dan 8 tes skrip. Chromium memeriksa 22 halaman dan variasi navigasi di lebar 320, 390 dan 1440 piksel serta alur pembinaan BM dengan data sementara.

Belum diterapkan ke staging atau produksi. Periksa kejelasan nama cabang dan susunan pintasan di perangkat pengguna setelah integrasi. Perangkat bersama menggunakan pilihan yang sama untuk peran yang sama. Tidak ada migrasi, penambahan layanan eksternal atau perubahan pembayaran. Revert commit untuk mengembalikan tampilan lama.

## 28 Desember 2026 · P02/P03/P07/P12 · Landing page publik

Basis e09dc7d setelah PR #20. Navigasi bersama, pencarian tujuan dan judul halaman, panduan delapan kebutuhan, perbandingan paket sebelum kelas, pintasan kalkulator serta tampilan responsif. Berkas terkait di src/app mencakup public-site-shell, mobile-navigation, explore, visitor, visitor-path-finder, components/calculator-link, beranda, tes-stifin, sudah-tes, cek-biaya-tes, wilayah, edukasi, belajar, jadi-promotor, affiliate, dan etalase-mitra. Halaman lain mewarisi gaya atau navigasi bersama.

Lokal lulus build, typecheck dan lint. Selama pengerjaan 639 tes Vitest lulus, enam tes integrasi dilewati dan 213 tes Node lulus. Setelah penyesuaian terakhir, 18 tes terkait lulus. Uji Chromium pada 22 URL memakai lebar 320, 390, 768, 1024, 1366 dan 1440 piksel. Periksa menu, pencarian, fokus bagian, panduan, jumlah peserta, serta UTM dari tautan kalkulator. Data wilayah memakai simulasi Jawa Barat dan Kota Bandung karena sumber eksternal tidak terjangkau. Kondisi data kosong diperiksa terpisah.

Belum diterapkan ke staging atau produksi. Periksa dengan CMS, katalog aktif, etalase mitra, profil promotor dan data wilayah sebenarnya setelah integrasi. Tidak ada perubahan skema, tarif atau pemrosesan pembayaran. Untuk membatalkan, revert commit paket.

## 28 Desember 2026 · P02/P03/P12 · Paket, foto dan testimoni

Basis 636b13d setelah PR #21. Beranda dan tes-stifin menampilkan perbandingan dua opsi katalog serta galeri enam foto yang dapat difilter dan diperbesar. Berkas utama di src/app meliputi page, tes-stifin/page, activity-gallery, components/compare-tests, package-picker, stories dan admin/website/editor, termasuk gaya terkait. src/lib/site-copy memvalidasi kutipan dan konfirmasi izin melalui jalur editor yang sama. Lihat panduan superadmin di panduan/PRIORITAS-DASHBOARD.md.

Lokal lulus build, lint, typecheck dan 38 tes terarah, termasuk components/visitor-proof.test.tsx. Chromium memeriksa beranda dan halaman Tes STIFIn pada 320, 390, 768 dan 1440 piksel, pilihan skema, filter foto, tombol sebelumnya dan berikutnya serta Escape. Uji editor memakai data sintetis. Belum menguji penyimpanan pada basis data produksi atau melakukan deploy. Belum ada kutipan peserta yang dipublikasikan.

Periksa penerbitan serta penarikan kutipan dengan akun superadmin di staging. Tanpa migrasi atau perubahan harga. Untuk membatalkan, kosongkan semua kutipan melalui editor sebelum revert commit agar revisi aktif tetap cocok dengan validator lama.

## 28 Desember 2026 WIB · P02/P03/P07/P09/P12 · Pemesanan dan tindak lanjut

Branch feat/alur-pemesanan dari d5303f2. Perubahan mencakup public-interest-action, components/booking-summary dan booking.module.css, halaman produk, API account/me dan interests, interest-store, network-service, akun/components/lead-list dan contact-tools, identity/store, akun/cabang, privasi dan priority-analytics. [Alur FigJam](https://www.figma.com/board/sIpr4meJa5BqsZAcFugylq).

Lokal lulus build produksi, lint, typecheck, 58 tes Vitest terarah serta 6 tes integrasi network/core dan identity/branch-growth. Chromium memeriksa pemesanan personal hingga referensi menggunakan respons simulasi pada lebar 320, 390 dan 1440 piksel. SDK analitik diuji dengan tiruan. Tidak ada migrasi atau perubahan harga.

Belum deploy. Di staging periksa satu referral dengan jadwal, visibilitas bagi promotor penanggung jawab, ringkasan cabang serta hasil analitik dengan dan tanpa izin. Penerimaan event di PostHog produksi belum diverifikasi. Untuk membatalkan, revert commit ini lalu deploy ulang. Riwayat yang sudah disimpan tetap ada.

## 28 Desember 2026 WIB · P04 · Beranda member

Branch feat/ruang-member dari 35416c1. Untuk mengurangi pengulangan menu, src/app/admin/portal-navigation.tsx mengelompokkan tujuan akun member. src/app/akun/page.tsx dan components/member-home.tsx serta member-home.module.css memusatkan langkah belajar, jadwal, pembayaran, koleksi, jurnal dan satu rekomendasi. components/study-hub.tsx menggunakan components/use-study-shelf.ts bersama beranda. ebook/page.tsx dan ebook/shelf.tsx membuka filter gratis dari tombol awal. Lihat member-home.test.tsx, ebook/shelf.test.tsx dan docs/panduan/PRIORITAS-DASHBOARD.md.

Lokal lulus build produksi, typecheck, lint dan 85 tes terarah. Chromium menggunakan halaman terisolasi dengan data simulasi pada lebar 320, 390 dan 1440 piksel. Diuji menu ponsel, pencarian, progres, tautan filter gratis dan lebar halaman. Belum ada uji akun produksi, merge atau deploy. Di staging periksa akun baru, akses aktif, selesai, jatuh tempo, jurnal setelah simpan dan peralihan peran. Ukur penggunaan ulang dan pembelian secara terpisah setelah rilis. Belum ada bukti perubahan penjualan. Revert commit dan deploy ulang untuk membatalkan. Tanpa migrasi.

## 28 Desember 2026 WIB · P04/P05/P12 · Paket belajar member

Branch feat/member-belajar dari 37c9384. [Alur FigJam](https://www.figma.com/board/pS1tUEcP326bO7zhKotT4M). src/app/akun/page.tsx, components/member-home.tsx dan study/ menyatukan prioritas materi, pilihan minat, STIFIn Daily, dan rekomendasi. ebook/shelf dan perjalanan/page menambahkan favorit, riwayat, topik dan langkah pilihan. belajar/kelas/[id]/classroom memasang penanda serta catatan melalui api/account/study, lib/member-study dan migrasi 060. Perbarui privasi, lib/priority, panduan, kamus data dan keputusan.

Lokal lulus build produksi, typecheck, lint dan 115 tes terarah. Tes route.test.ts menggunakan PGlite terisolasi, dua pemilik sintetis dan penerapan migrasi dua kali. Tes study.test.tsx meliputi penanda PDF, kegagalan simpan dan rekomendasi. Chromium dengan API simulasi berhasil pada lebar 320, 390 dan 1440 piksel untuk fokus harian, latihan, progres jalur, favorit dan catatan. Belum menguji PDF di semua perangkat atau penerimaan event produksi.

Rilis setelah backup dan uji staging. Jalankan IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 060-member-study.sql sekali dari terminal aplikasi versi baru dengan DATABASE_URL yang tepat. Migrasi bersifat aditif dan tidak berjalan otomatis. Sebelum migrasi, penyimpanan belajar akan menampilkan status belum tersedia. Uji masuk ulang dan akses lintas perangkat serta pastikan akun berbeda tidak melihat catatan. Verifikasi event hanya setelah persetujuan. Belum merge, deploy atau migrasi produksi. Untuk membatalkan, revert commit aplikasi dan deploy ulang. Biarkan tabel tambahan agar data member terjaga.

### 28 Desember 2026 WIB · P05/P12 · Tes pratinjau PDF

Pada faf9607, GitHub Actions gagal karena tests/batch45-commerce.test.mjs masih mencari URL pratinjau di classroom.tsx. Tes kini memeriksa pemanggilan Reader dari kelas, URL materi dan sumber iframe di akun/study/reader.tsx. Pemeriksaan autentikasi dan respons privat tetap berlaku. Tidak ada perubahan aplikasi atau skema. Lokal lulus 213 tes Node dan 3 tes komponen belajar. Periksa ulang GitHub Actions sebelum merge. Revert commit tes ini hanya jika lokasi pratinjau dikembalikan ke kelas.

### 28 Desember 2026 WIB · P04/P05/P12 · Navigasi ruang belajar

Basis main 924e09b. portal-navigation.tsx dan editorial-v3.css menjaga urutan menu pribadi lintas peran dan keterbacaan pemilih peran. portal.tsx dan learning.css menyatukan judul, filter dan koleksi, menampilkan kelas terakhir sekali serta memisahkan transaksi. Lihat DECISIONS dan panduan PRIORITAS-DASHBOARD. Tes workspaces, batch55, batch65 dan smoke-release memeriksa struktur dan batas peran.

Lokal lulus lint, typecheck, build produksi, 224 tes Vitest terarah dan 213 tes Node. Simulasi browser akun multi-peran dengan data contoh pada 320, 390, 1024 dan 1440 piksel memeriksa filter, reset, Pembelian dan Kembali tanpa luapan horizontal. Smoke lokal PGlite melewati navigasi lalu gagal pada jadwal pemilik. Percobaan diagnostik satu koneksi melewati jadwal kemudian menerima 503 di /api/admin/website. Tidak ada modifikasi diagnostik dalam patch. Periksa CI PostgreSQL sebelum merge dan uji staging dengan akun member biasa serta multi-peran, termasuk akses materi dan transaksi. Belum merge atau deploy. Tanpa perubahan database. Rollback dengan revert commit dan deploy ulang.

### 28 Desember 2026 WIB · P04/P05/P12 · Member Experience

Basis be7296d. Beranda akun, member-home, portal-navigation, study/profile dan recommend memisahkan tujuan pribadi dari pekerjaan, mengurangi pengulangan dan menyaring rekomendasi. ebook/shelf, study/reader, api/account/study, classroom dan CSS terkait memudahkan baca ulang, favorit serta mode malam. Periksa riwayat WSL1 yang memakai singkatan lain secara manual. PDF mengikuti dukungan browser untuk #page.

Lokal lulus lint, typecheck, build, 213 tes Node dan 228 tes Vitest terarah. Setelah penambahan tes favorit, uji ulang 30 tes terkait lulus termasuk cegah pintasan jadwal ganda. Simulasi Chromium dengan data contoh menguji beranda serta perpustakaan di 320, 390, 1024 dan 1440 piksel. Belum merge, staging atau deploy. Periksa CI lalu uji staging dengan akun terpisah, periksa akses PDF dan referral hingga checkout serta event dengan izin. Tidak ada perubahan skema atau konfigurasi layanan. Batalkan dengan revert commit dan deploy ulang.

### 29 Desember 2026 WIB · P04/P05/P12 · Beranda member biasa

Basis 29aca5a. member-home.tsx, member-home.module.css, member-home.test.tsx dan study/coach.tsx mengutamakan satu materi, menampilkan dua pilihan lain dan memisahkan pencarian dari daftar ringkas. Riwayat baca membantu mengenali e-book yang sudah dibuka. Latihan diringkas dan riwayat pembelian hanya di menu Pembelian. Dashboard kerja promotor tetap.

Lokal lulus 81 tes akun, ESLint berkas terkait dan typecheck. Simulasi Chromium pada 320, 390, 1024 dan 1440 piksel menguji akun baru, aktif dan bertagihan, cari, reset serta membuka latihan. Belum merge, staging atau deploy. Periksa CI dan uji staging dengan akun member biasa sebelum rilis. Tanpa perubahan basis data. Batalkan dengan revert commit dan deploy ulang.

### 29 Desember 2026 WIB · P03/P04/P05/P12 · Alur member dan admin

Basis 0563c8b. Perubahan pada akun/components, produk dan product-checkout, belajar/portal, classroom dan CSS, evaluasi/video serta admin/pesanan menyederhanakan tampilan berulang. Pengujian di member-home, order-filter, video dan batch55. Lokal typecheck, lint terarah dan 213 tes Node lulus. Vitest terarah 240/241, lalu setelah koreksi judul data contoh pencarian, 23/23 tes terkait lulus. Chromium lokal dengan data simulasi memeriksa daftar dan detail admin, checkout, pembelian serta kelas di 320, 390, 1024 dan 1440 piksel tanpa luapan halaman. Tidak menguji pembayaran nyata atau pemutaran video eksternal.

Cek CI dan staging. Periksa konfigurasi serta daftar kesalahan lengkap Moota 422 sebelum menguji penerbitan tautan di lingkungan uji. Verifikasi video asli dengan izin embed. Belum merge atau deploy. Tidak ada perubahan skema maupun data produksi. Revert commit dan deploy ulang untuk rollback.

### 29 Desember 2026 WIB · P03/P04/P05/P12 · Belajar dan transaksi

Basis 9407f88. Perubahan di src/app/belajar, admin/kelas, api/learning dan src/lib/learning-service untuk mengurutkan materi, meninjau isi, mengunggah dan memutar MP4 privat. Video HTML5 nonkuis menandai selesai saat berakhir. YouTube dan Vimeo tetap manual. Rak akun/ebook menambahkan sampul pengganti, urutan dan pemuatan bertahap. Produk, keranjang, portal, admin/pesanan dan layanan transaksi menyediakan opsi transfer bank. Konfirmasi masuk ke Bantuan peserta dan perlu dicocokkan dengan mutasi.

Lokal lulus TypeScript, ESLint, 213 tes Node dan 217 tes Vitest terarah. Setelah penyempurnaan, 52 tes terkait lulus serta pengujian ulang dua kasus di tests/learning/service.test.ts setelah penyesuaian tipe. Chromium dengan data simulasi pada 320, 390, 1024 dan 1440 piksel memeriksa rak, susun materi, daftar dan rincian admin, checkout, pembelian dan kelas tanpa luapan horizontal. Belum menguji video pihak ketiga, unggahan pada server produksi atau transfer nyata.

Cek CI dan staging, termasuk izin penyimpanan privat dan batas unggahan. Transfer bawaan nonaktif. Untuk memakai fitur, periksa rekening di Pengaturan admin, pastikan gateway otomatis tidak aktif dan tetapkan LEARNING_MANUAL_TRANSFER=true saat deploy. Tanpa migrasi. Sebelum rollback hentikan pemesanan baru, selesaikan pesanan transfer terbuka, nonaktifkan opsi, arsipkan materi MP4 yang memerlukan pemutar baru lalu revert commit dan deploy ulang. Tidak ada perubahan produksi.

Koreksi P04 pada 29 Desember 2026 WIB. CI awal menemukan perubahan bentuk respons PDF. src/app/api/learning/route.ts kini hanya menambahkan isMp4 untuk MP4. Tes route.test.ts mencakup penyembunyian lokasi privat. Lokal 12 tes API, lint terarah dan typecheck lulus. Tunggu CI ulang. Rollback bersama paket utama.

### 29 Desember 2026 WIB · P01–P05/P12 · Pengunjung dan member

Basis 7d29ca4. Perubahan pada public-site-shell, public-account-link, mobile-navigation, tes-stifin, sudah-tes, edukasi, wilayah, login, akun/daftar, admin/portal-navigation, belajar/portal, akun, growth dan visitor-member.css mengurangi navigasi ganda, memisahkan notifikasi dari tiket, meringkas katalog serta rak e-book dan memperbaiki kontras. Tanpa perubahan skema, izin, gateway atau data produksi.

Lokal lulus TypeScript, lint terarah, 213 tes Node dan 62 tes Vitest. Chromium awal pada 320, 390, 1024 dan 1440 piksel tanpa luapan horizontal pada 13 tampilan, termasuk komponen member dengan data simulasi. Uji ulang di staging dengan akun nyata setelah CI. Periksa tautan kembali setelah pendaftaran, izin peran, status pengajuan, percakapan dan tiket. Waktu pemuatan wilayah bergantung pada sumber data eksternal. Belum merge atau deploy. Untuk membatalkan, revert commit ini dan deploy ulang.

## 29 Desember 2026 WIB · P03/P04/P05/P12 · Member personal

Basis 727c95a. Beranda dan pilihan belajar di akun/components, sasaran mingguan dan rekomendasi di akun/study, penanda notifikasi di akun/aktivitas dan api/account/study, navigasi member di akun/profil dan admin/portal-navigation, langkah lanjutan di belajar/kelas dan ringkasan silabus di produk. Perlu migrasi 060 yang sudah tersedia. Tanpa migrasi tambahan.

Lokal lulus TypeScript, lint berkas berubah, 213 tes Node dan 145 tes Vitest termasuk SQL dengan PGlite. Chromium menggunakan data simulasi untuk beranda, e-book, katalog dan bantuan pada 320, 390, 1024 dan 1440 piksel. Sebelum rilis periksa kembali simpan dan lewati pada akun uji, notifikasi setelah masuk ulang, serta impor kalender pada perangkat tujuan. Belum diuji terhadap data produksi.

## 29 Desember 2026 WIB · P05 · Video contoh

Basis cde2d3a. src/app/evaluasi/video.tsx dan video.test.tsx menampilkan kembali contoh YouTube pada kelas tanpa pemutar utama agar tampilan dapat diperiksa selama pengembangan. Lulus 23 tes lokal terkait, ESLint terarah dan TypeScript. Tes memeriksa iframe dan tautan, belum memverifikasi pemutaran langsung YouTube. Uji perangkat setelah rilis. Batalkan dengan revert commit tanpa migrasi.

## 29 Desember 2026 WIB · P05 · Kelas nyaman

Basis 772c3b3. Pemutar dan navigasi di belajar/kelas, learning.css, youtube, video-player dan evaluasi/video. Tanya jawab dan rekomendasi di lesson-extras, api/learning dan learning-service. Pemeriksaan contoh dan input tautan di evaluasi/editor, panel, ui.css, learning-video dan api/v15.

Lulus 87 tes lokal dalam 10 berkas termasuk kelas-nyaman, service dan API evaluasi, TypeScript dan lint terarah. Simulasi Chromium pada 320, 390, 1024 dan 1440 piksel menguji perpindahan materi, formulir diskusi dan lebar halaman. API YouTube disimulasikan. Verifikasi pemutaran, layar penuh, lanjut dari posisi terakhir dan balasan admin pada perangkat nyata sebelum rilis. Belum deploy. Batalkan dengan revert commit, tanpa migrasi.

## 29 Desember 2026 WIB · P05/P12 · Keterlibatan member

Basis 6979e32. Beranda, akun/study dan akun/ebook menampilkan panduan tujuh hari, latihan, lencana, rekomendasi, pilihan setelah tes, jalur promotor, pintasan HP dan berbagi halaman publik. api/account/study, member-study, priority-analytics dan privasi mengelola izin serta pengukuran. scripts/study-reminder.mjs, email-notification-worker.mjs dan rc1-mail.mjs mengatur jadwal dan pemeriksaan kirim. api/v15 dan evaluasi menampilkan progres agregat per materi.

Lokal lulus TypeScript, lint terarah, 113 tes Vitest dan 214 tes Node. Chromium simulasi memeriksa beranda sebelum dan sesudah tes serta perpustakaan pada 320, 390, 1024 dan 1440 piksel. Tidak ada pengiriman email nyata atau aktivasi layanan. Sebelum rilis, periksa persetujuan dan pembatalan dengan akun uji. Tanpa migrasi tambahan pada basis 060. Untuk membatalkan, nonaktifkan pengingat, pastikan tidak ada antrean study_weekly tertunda lalu revert commit.

## 29 Desember 2026 WIB · P01–P07, P11–P13 · Dashboard dan perjalanan member

Basis main 444547b. Satu paket untuk mengurangi perpindahan menu dan menghubungkan alur belajar sampai konsultasi.

- src/app/admin/{portal-navigation,menu-icon,page}, src/app/akun/{page,components,mitra,keamanan,metode-masuk,security-panel}, editorial-v3.css. Bilah bawah lima tujuan menurut ruang kerja, header ponsel seragam, pintasan dilipat, kontak dan paginasi mengarah ke daftar kerja. Respons agenda tidak lengkap tidak lagi merusak halaman.
- src/app/belajar/{kelas,learning.css,youtube}, src/app/akun/study/{reader,fit-pdf,study.module.css}. Hilangkan pengulangan e-book tunggal. PDF pas lebar, pindah halaman dan simpan penanda. Ukuran iframe mengikuti pembungkus. Aksi kelas tidak menimpa navigasi.
- src/app/akun/{daftar,ebook}, src/lib/product-links.ts, src/app/produk. Tiga isian wajib, akses gratis lebih singkat, filter gratis dan tujuan kembali tetap, kupon diperlukan jika pembayaran dijeda.
- src/app/akun/study/engage.tsx, akun/jalur-promotor, scripts/study-reminder.mjs, src/app/admin/pertumbuhan/konversi dan src/lib/conversion-{query,store}. Undangan umum tanpa komisi, tautan biaya dan formulir konsultasi, pengingat belajar berdasarkan aktivitas dengan izin, ringkasan registrasi sampai promotor aktif untuk super admin.
- Pengujian lokal di tests/{learning/classroom,study-reminder,member-conversion} dan berkas tes di samping komponen. npm test 708 lulus dan 6 dilewati. Uji ulang area akun termasuk dua tes baru untuk PDF 65 lulus. Node 215 lulus termasuk outbox dan agregasi PGlite. Typecheck, lint berkas berubah dan build produksi lokal lulus. Chromium lokal dengan data simulasi pada 320/390/1024/1440 px untuk member, pendaftaran, rak, promotor, kerangka admin dan ukuran pemutar. PDF sintetis dua halaman diuji pada 390 px.
- Belum diverifikasi di perangkat fisik, YouTube eksternal, staging atau produksi. Periksa docs/TEST-PLAN.md sebelum rilis, khususnya pemutaran asli, PDF privat dan peralihan akun multiperan. Tidak ada migrasi baru, pengiriman eksternal, perubahan Moota atau transaksi nyata. Rollback dengan revert commit paket dan build ulang.

## 30 Desember 2026 WIB · P04/P05/P07/P12/P13 · Member aktif

- Basis main 9712b87. Di src/app/akun, components/member-home dan ebook/shelf memandu langkah pertama serta memprioritaskan bacaan. aktivitas, portal.css dan jalur-promotor menyederhanakan akses agenda, pesan, tagihan dan tahap calon promotor. study/{weekly,coach,fit-pdf,reader,study.module.css} menampilkan latihan tujuh hari dan menyediakan zoom serta simpan otomatis di Pas lebar.
- src/app/belajar/{kelas/[id]/classroom,lesson-extras} menampilkan materi selanjutnya dan memuat rekomendasi sesuai permintaan. src/app/admin/pertumbuhan/konversi dan src/lib/conversion-query.ts menambah indikator agregat. Dockerfile mengurangi penyalinan dan perubahan pemilik berulang.
- Uji lokal pada komponen terkait dan tests/member-conversion.test.mjs. Vitest terarah 165 lulus di 43 berkas, test:unit:node 215 lulus, ESLint berkas JS/TS yang berubah dan build Next produksi lulus. Chromium lokal dengan data simulasi pada 320, 390, 1024, 1440 px untuk kelas, beranda member, akun dengan tipe tes, promotor, kerangka admin, rak dan pendaftaran. Periksa zoom dan permintaan simpan halaman PDF di 390 px. Pintasan latihan ganda di panduan dihapus dan diuji ulang.
- Belum diuji pada perangkat fisik, Docker, staging atau produksi. Ikuti docs/TEST-PLAN.md sebelum rilis. Belum ada bukti waktu build Docker baru. Tanpa migrasi dan tanpa perubahan Moota. Batalkan dengan git revert atas commit paket ini dan pulihkan image sebelumnya jika sudah dirilis.

## 30 Desember 2026 WIB · P04/P05/P12 · Fokus belajar

- Basis e359ad5. src/app/belajar/{youtube,video-player,kelas/[id]/classroom,learning.css,portal} dan src/app/evaluasi/video menyederhanakan pemutaran dan langkah setelah materi. Hilangkan ajakan keluar dan promosi di dalam kelas. Video contoh tetap tersedia.
- src/app/akun/study/{fit-pdf,reader,study.module.css} untuk geser, zoom, favorit dan pembaca bawaan. src/app/admin/portal-navigation dan src/app/akun/{components,page,aktivitas,pesan,ebook,daftar,jalur-promotor,mitra} untuk sapaan WIB, label dan navigasi yang konsisten.
- Lulus lokal 163 tes Vitest terarah di 37 berkas dan 215 tes Node, termasuk pembaruan ekspektasi tes di samping komponen, tests/learning dan tests/batch45-commerce.test.mjs. Typecheck, ESLint berkas berubah, dan build produksi Next lulus. Chromium simulasi 320/390/1024/1440 px untuk kelas, beranda, rak, pendaftaran serta kerangka admin dan promotor. Chromium berhenti saat membuka rak 1440 px lalu seluruh ukuran 1440 lulus saat dijalankan terpisah. Zoom dan simpan PDF diperiksa pada 390 px. Gestur diuji dengan event sintetis.
- Belum diuji di perangkat fisik, jaringan YouTube asli, staging atau produksi. Lanjutkan sesuai docs/TEST-PLAN.md. Tanpa migrasi atau perubahan konfigurasi. Batalkan dengan git revert commit ini.

## 30 Desember 2026 WIB · P04/P05/P12 · Member ditemani

- Basis 42530a3. src/app/akun/{components,ebook,profil,study,portal.css} untuk langkah pertama, pemulihan daftar di tab yang sama, favorit, profil dan catatan. src/app/belajar untuk koleksi, judul catatan, navigasi asal dan tindakan berikutnya. src/app/components/dashboard-chat untuk draf, posisi baca dan balasan baru.
- Uji lokal mencakup 172 tes Vitest di 41 berkas termasuk tests/learning/workspaces.test.tsx dan isolasi catatan memakai PGlite, 215 tes Node, ESLint berkas berubah, typecheck dan build Next. Simulasi Chromium pada 320, 390, 1024 dan 1440 piksel mencakup beranda sebelum dan sesudah tes, rak, profil, pesan, koleksi, katalog, bantuan, perjalanan dan kelas. Pembaca PDF diuji pada 390 piksel.
- Gunakan docs/TEST-PLAN.md untuk uji perangkat fisik dan staging. Tidak ada pesan nyata, perubahan produksi, konfigurasi atau migrasi. Batalkan dengan git revert pada commit paket ini.

## 30 Desember 2026 WIB · P11/P12 · Sinkronisasi member Mailketing

- Basis 728e1a5. src/app/{akun/daftar,akun/security-panel.tsx,api/account/register} menjelaskan persetujuan dan verifikasi. src/app/{admin/member,admin/pengaturan/mail-lists.tsx,api/admin/members} dan src/lib/member-mail-report.ts menampilkan hambatan, hasil per akun, pilihan list dan status 30 hari. scripts/{email-notification-worker,mail-sync}.mjs membatasi pemrosesan berurutan dan menghentikan putaran bila hasil tidak sukses.
- Lokal lulus 215 tes Node termasuk tests/{mail-lists,rc1}.test.mjs dan 111 tes Vitest terarah termasuk tests/learning/registration-api.test.ts, admin/member dan admin/pengaturan. Typecheck, ESLint berkas berubah dan build Next lulus. PGlite dan API simulasi, tanpa kiriman nyata.
- Belum memastikan status produksi, konfigurasi atau persetujuan per akun yang dilaporkan. Lanjutkan dengan docs/panduan/PANDUAN-RC1.md dan docs/TEST-PLAN.md. Selesai operasional setelah alamat uji berizin terverifikasi masuk list yang sesuai tepat sekali dan pencabutan diuji. Tanpa migrasi. Batalkan kode dengan git revert commit ini.

## 30 Desember 2026 WIB · P11/P12 · Catatan Belajar 90 hari

- Lanjutan lokal 39ba51b. src/lib/education-series.ts, src/app/admin/{pertumbuhan,pengaturan/email-studio.tsx} memperpanjang seri, pratinjau dan ringkasan. Dockerfile dan scripts/{education-journey,rc1-mail,email-notification-worker,study-reminder}.mjs memakai satu antrean dengan pemeriksaan izin saat akan mengirim.
- 216 tes Node, 120 tes Vitest terarah, typecheck, ESLint berkas berubah dan build Next lulus lokal. Uji ulang 8 tes Node terarah setelah penyesuaian tujuan dan skenario dua list. Cakupan tes baru di tests/{rc1,growth-operations}.test.mjs dan src/app/admin/pertumbuhan/seri/series-editor.test.tsx.
- Tidak ada perubahan data atau konfigurasi produksi, aktivasi, migrasi atau kontak eksternal. Belum diuji dengan penyedia langsung. Panduan aktivasi dan rollback di docs/panduan/PANDUAN-RC1.md. Matikan fitur dan pastikan antrean edu90 selesai sebelum git revert. Kriteria operasional di docs/TEST-PLAN.md.

### 30 Desember 2026 WIB · P11/P12 · Monitor tanpa token

GitHub Actions menemukan respons 503 saat konfigurasi Mailketing tidak memiliki apiToken. src/app/api/admin/members/route.ts kini memberi nilai kosong pada laporan sehingga Super Admin dapat melihat status token belum tersedia. tests/learning/rc1.integration.test.ts memeriksa HTTP 200 dan tokenReady=false. Tiga tes terarah dan ESLint lulus lokal. Batalkan dengan git revert commit ini.

### 30 Desember 2026 WIB · P11/P12 · Pemeriksaan rilis seri edukasi

scripts/smoke-release.mjs menyertakan education-series.ts seperti Dockerfile, memeriksa judul 90 hari, pratinjau 20 email, panel pengiriman dan ID list. ESLint serta pemeriksaan lokal V36–V40 lulus. Uji lokal PGlite selanjutnya berhenti pada laporan konversi. Verifikasi menyeluruh memakai PostgreSQL di CI. Batalkan dengan git revert commit ini.

### 2026-12-30 · P11/P12 · Kontrol Mailketing · diuji lokal
src/app/admin/{pengaturan,member}, src/app/api/admin/members, src/lib/mail-lists.ts, scripts/{email-notification-worker,mail-sync}.mjs dan tests/mail-lists.test.mjs. Satu tab untuk mengaktifkan atau menjeda kontak tanpa redeploy berulang. 8 tes Vitest dan 4 tes Node lulus, termasuk simulasi PGlite dengan skema lama, hak akses, audit, izin dan deduplikasi. TypeScript dan ESLint untuk perubahan TS lulus. Belum diuji dengan penyedia atau produksi. Uji staging terisolasi mengikuti PANDUAN-RC1.md. Rollback dengan menghentikan worker, memastikan konfigurasi lama nonaktif dan mengembalikan commit aplikasi. Kolom opsional dapat dibiarkan.

### 2026-12-31 · P11/P12 · Pusat email · uji lokal
Basis main 121b7473 (PR #41). src/app/admin/pengaturan, admin/pertumbuhan/seri dan api/admin/mail-center menyatukan ringkasan, pengingat, seri dan broadcast. src/lib/{mail-center,education-series}, scripts/{rc1-mail,email-notification-worker,education-journey,study-reminder}, Dockerfile dan smoke-release menangani pilihan tersimpan, pengiriman dan pengujian. Tidak ada perubahan konfigurasi produksi.
- 19 Vitest dan 9 tes Node terarah lulus. TypeScript dan lint perubahan TS lulus. Paket standalone lulus uji akses Super Admin, simpan contoh tanpa mengirim, larangan akses member serta panel seri V36–V40.
- Uji lengkap PGlite terhenti pada Conversion query unavailable, juga tercatat pada versi sebelumnya. Verifikasi CI PostgreSQL sebelum merge. Pengiriman ke penyedia nyata dan pencabutan eksternal belum diuji.
- Batalkan sesuai PANDUAN-RC1, amankan semua antrean dan hentikan worker sebelum revert. Jangan mencampur versi worker lama dengan antrean baru.

## 31 Desember 2026 · P03/P05/P12 · Katalog dan latihan pendamping

- Audit enam halaman publik, 67 produk. Rincian harga dan batas verifikasi ada di AUDIT-KATALOG.md. Panduan produksi bertahap ada di REKAMAN-KELAS.md.
- src/lib/catalog-art.ts dan public/images/kelas memetakan 56 ilustrasi baru serta 11 aset layanan lama. Komponen course-cover, portal, home-catalog, halaman produk dan rak e-book berbagi tampilan. family-test-price dan API learning membedakan contoh promo keluarga. Data study-cases, service-preparation dan study-guide melengkapi halaman produk dan ruang kelas. learning-service menyertakan slug pada akses milik akun.
- Lokal. Build Next berhasil. Pemeriksaan tipe dan ESLint berkas yang diubah lulus. 216 tes Node lulus dalam mode serial. Vitest awal 730 lulus, 6 dilewati dan 2 hook database melewati 20 detik ketika build berjalan. Pengulangan 101 tes termasuk kedua berkas tersebut lulus dengan batas 120 detik. Setelah mengganti ilustrasi terakhir, 50 tes terarah lulus. Chromium lokal dengan data simulasi pada lebar 360 dan 1280 piksel memuat sampul, membuka studi kasus dan menampilkan pembahasan tanpa gulir horizontal. Next menyarankan pemuatan lebih awal untuk sampul pertama pada simulasi.
- Belum memeriksa konten PDF privat, konfigurasi admin, masa akses tiap bundel dan isi tiap kelas produksi. Periksa di staging dengan akun berizin, terutama tautan lama, video dan progres sebelum menyetujui rilis. Tidak ada perubahan data atau migrasi. Untuk membatalkan, revert commit katalog dan bangun ulang aplikasi.

## 31 Desember 2026 · P03/P05/P12 · Sampul santun

Tinjauan visual 67 sampul bawaan menghasilkan 32 penggantian dan dua aset tambahan di public/images/kelas. Pemetaan dua layanan di src/lib/catalog-art.ts, tes di src/lib/study-guide.test.ts, galeri di AUDIT-KATALOG.md. Lokal 38 tes terkait dan ESLint lulus. Tidak memeriksa unggahan khusus admin produksi. Belum deploy. Revert commit ini untuk mengembalikan pemetaan dan gambar sebelumnya.

## 1 Januari 2027 WIB · P01/P04/P07/P12 · Beranda tiga peran

- Basis main 0c7084ec. Berkas lama yang diubah dibandingkan dengan SHA blob GitHub. Struktur migrasi lokal hingga 060. Tanpa migrasi, perubahan katalog, pengiriman atau perubahan konfigurasi.
- src/app/akun/page, components/{member-home,member-tabs,contact-pages,priority}, mitra/{page,hub,growth-center,agenda/page}, voucher/page dan components/growth-paths membedakan belajar pribadi, pekerjaan promotor dan daftar kontak. Dashboard member mengutamakan materi aktif dan menyembunyikan rekomendasi saat pencarian. src/app/admin/{page,portal-navigation,menu-icon}, components/workspace-actions dan editorial-v3.css memperjelas pintasan, antrean serta kontras tombol.
- Lokal dengan data simulasi. 117 tes Vitest terarah pada 30 berkas dan 216 tes Node lulus. TypeScript, ESLint berkas TSX yang diubah dan build Next lulus. Chromium pada 320, 360 dan 1280 piksel memeriksa tiga beranda dengan data contoh tanpa gulir horizontal. Pemeriksaan visual memakai komponen di halaman uji dengan peran simulasi. Tes akun multiperan mencakup pemisahan akses kontak. Tidak ada data produksi dalam simulasi.
- Belum diuji pada staging atau produksi. Sebelum rilis, periksa perpindahan ruang, kontak yang ditugaskan, progres, pesanan tertunda, antrean admin dan tampilan super admin dengan akun uji berizin. Pembatalan melalui revert commit ini lalu build ulang.

## 1 Januari 2027 WIB · P03/P04/P05/P07/P12 · Navigasi setelah beranda

- Basis main 1f1ed6eb setelah PR 45. Isi Git sama dengan 4a05c622. Skema lokal sampai migrasi 060, tanpa perubahan database, harga, produk atau konfigurasi.
- src/app/belajar/{portal,study-links,kelas/[id],ui,learning.css}, akun/{ebook,study/fit-pdf,components/member-tabs} dan src/lib/product-links menyambungkan koleksi, bacaan, pesanan dan bantuan. Pembaca bisa menuju nomor halaman. Hasil pesanan membedakan akses yang masih diproses dari tagihan.
- src/app/akun/mitra/{hub,growth-center} memberi fokus pada pilihan kampanye. src/app/admin/{portal-navigation,kelas/learning-admin} mempermudah perpindahan ruang, pilihan bagian di ponsel dan kembali ke produk asal. Peringatan edit materi berlaku saat mengganti materi atau produk di panel dan saat memuat ulang halaman. Tidak ada simpan otomatis.
- Lokal. 163 tes Vitest terarah dan 216 tes Node lulus, termasuk pengujian tujuan kembali, pesanan, halaman PDF simulasi, dan pergantian produk. TypeScript dan ESLint lulus. Chromium dengan data simulasi memeriksa lebar 320, 360, 1280 piksel untuk koleksi, pesanan, buku, pengelolaan materi dan promotor. Pilihan Undang member membuka kampanye member.
- Belum ada uji akun nyata, pengiriman, transaksi, penyimpanan materi produksi atau deployment. Sebelum rilis, cek akses setelah pembayaran, PDF privat dan perubahan materi pada staging dengan akun uji. Batalkan dengan revert commit ini dan build ulang.

## 1 Januari 2027 WIB · P04/P05/P12 · Langkah pertama dan kembali belajar

- Basis main 59019efb setelah PR 46. Migrasi terakhir di repositori 060. Tidak ada perubahan skema, produk, pesanan atau hak akses.
- src/app/akun/page.tsx dan components/member-home.tsx memberi pilihan bacaan pertama, sisa materi wajib dan jalan kembali ke kelas selesai. components/member-home.module.css memisahkan ilustrasi dari teks. study/coach.tsx menyelaraskan tanggal latihan dengan pintasan.
- components/member-home.test.tsx menguji pilihan sesuai kode, pengantar umum, rak cadangan, fokus yang dilewati, latihan dan akses ulang.
- Lokal. 122 tes Vitest terarah dan 216 tes Node lulus. ESLint dan build Next.js lulus. Chromium dengan data simulasi memeriksa kondisi baru, kembali dan selesai di lebar 320, 360, 1280 piksel. Teks sambutan yang sempat tertutup ilustrasi sudah dipisah dan diuji ulang.
- Belum diuji di staging atau produksi. Dengan akun uji, pastikan judul e-book gratis sesuai katalog nyata, akses ulang membuka materi aktif, serta tanda latihan berganti pada hari baru WIB. Batalkan dengan revert commit ini dan build ulang.

## 1 Januari 2027 WIB · P04/P05 · Kenyamanan di dalam kelas

- Basis main 8300f129, sama dengan isi f7d48442. Migrasi terakhir di repositori 060. Tidak ada perubahan database, katalog, transaksi, izin atau konfigurasi.
- src/app/akun/study/{reader,use-marks} mengirim penanda PDF tanpa menunggu timer dan menawarkan penyimpanan ulang setelah gagal. src/app/belajar/{video-player,youtube,learning.css} menjaga posisi video berkas saat berpindah, menambah kontrol sepuluh detik dan memeriksa batas durasi YouTube bila tersedia. src/app/belajar/kelas/[id]/classroom.tsx memulihkan materi saat perpindahan gagal.
- Pengujian regresi di src/app/akun/study/fit-pdf.test.tsx, src/app/belajar/video-player.test.tsx dan tests/learning/classroom.test.tsx. Chromium dengan API simulasi, video WebM lokal dan PDF tiga halaman memeriksa lebar 320, 360, 1280 piksel. Pada lebar 360, uji koneksi gagal, pemulihan posisi detik ke-10, coba lagi dan buka ulang halaman 2 berhasil.
- Belum diuji di staging atau produksi. Verifikasi berkas MP4 privat, YouTube nyata, perpindahan lewat riwayat browser, penanda PDF lintas perangkat dan jaringan seluler dengan akun uji. Posisi video bergantung pada penyimpanan browser. Perubahan dapat dibatalkan dengan revert commit dan build ulang.
- Lokal. 272 tes Vitest dan 216 tes Node lulus. ESLint dan build Next.js lulus.
