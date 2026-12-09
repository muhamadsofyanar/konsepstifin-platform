# RC3 kumulatif dari RC2
- Dashboard: tautan prioritas CRM menuju kelompok/status/tenggat yang tepat, tautan lead terbaru membuka detail; ringkasan konfigurasi AI dan akses cepat konten (bukan tes koneksi).
- CRM: filter lewat SLA di server dan UI, tetap mempertahankan metrik kelompok, filter awal dari URL. Tidak ada perubahan skema.
- AI artikel: respons sukses no-store. API key tetap melalui pengaturan lama.
- Uji Node 22.16 dengan --experimental-strip-types: 46 lulus. Pemeriksaan sintaks 6 file TS/TSX lulus. Uji SQL PGlite baru belum dijalankan karena npm ci offline gagal ENOTCACHED; build, typecheck dan tes penuh belum dijalankan. Docker menggunakan Node 24.
- Sebelum produksi: backup database dan storage, jalankan npm ci, npm run typecheck, npm test, npm run build di Node 24/staging. Uji dashboard, filter CRM dan detail lead, artikel AI, transaksi dan akses tiap peran. Pertahankan PLATFORM_ORIGIN serta konfigurasi lama. Jika gagal, rollback commit/image sebelumnya. Tidak ada migrasi baru.
- Belum termasuk AI background job, asisten sales/knowledge/analyst, otomatisasi CRM, dashboard BM khusus, pendampingan atau pusat promotor lengkap. Jangan anggap RC3 final.
