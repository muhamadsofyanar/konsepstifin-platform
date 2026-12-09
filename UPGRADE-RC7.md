# RC7 — penyimpanan status pekerjaan artikel AI
Berbasis RC6. API key tetap di pengaturan admin. Migration 027 menambah tabel status dan hasil AI dengan akses berdasarkan pemilik. Batas global tiga pekerjaan dan satu per admin diserialisasi dengan advisory lock PostgreSQL. Hasil tersedia 30 menit; pembersihan terjadi pada reservasi berikutnya. Pekerjaan yang terputus ditandai gagal setelah 15 menit; tidak ada retry otomatis atau worker permanen. ID pekerjaan belum disimpan di browser untuk pemulihan setelah reload.

## Sebelum deployment
Backup database. Uji pada staging dengan Node 24, npm ci, npm run typecheck, npm test, npm run build. Jalankan migration 026-development-targets.sql dan 027-article-jobs.sql secara berurutan jika belum diterapkan, menggunakan DATABASE_URL staging/produksi yang benar dan IDENTITY_ADMIN_CONFIRM=yes npm run migration:apply -- <filename>. Jangan menjalankan build sebagai pengganti migration. Uji dua admin, akses silang, tiga pekerjaan bersamaan, restart, dan koneksi Premium Portal. Rollback aplikasi ke commit sebelumnya; tabel tambahan dapat dipertahankan. Jangan hapus tabel saat rollback.

## Validasi lokal
54 tes Node dasar lulus (akses, session, rate limit, polling, business assistant, persistent plans). Belum ada tes PostgreSQL untuk migration 027, typecheck penuh, build Docker atau tes API langsung. Bukan rilis final.
