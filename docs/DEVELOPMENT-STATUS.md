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
