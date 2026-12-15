# 0.12.0-beta.1 — kandidat rilis (belum teruji build)
Basis: alpha.11 + patch kumulatif alpha.13–15, menggantikan file alpha.12 yang aktif. Jangan menimpa perubahan GitHub lain tanpa review diff.

## Sebelum deploy
- Backup PostgreSQL dan catat commit produksi alpha.12 untuk rollback.
- Terapkan file patch pada branch pengujian, jalankan npm ci, npm run typecheck, npm run build, npm test dengan Node 24. Jangan merge jika gagal.
- Setelah lulus, merge sekali dan deploy sekali melalui Coolify. Jangan jalankan migrasi 001–030 ulang.

## Setelah deploy
Di terminal container /app, setelah backup terverifikasi:
```sh
cd /app
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 031-stifin-sync-counts.sql && node scripts/audit-database.mjs && wget -qO- http://127.0.0.1:3000/api/health
```
Pastikan audit tidak melaporkan tabel hilang dan versi beta.1. Buka /admin/stifin-sync sebagai super_admin; uji bahwa akun admin biasa ditolak. Dashboard kosong sebelum sinkronisasi pertama.

## Uji API dan sinkronisasi
Atur STIFIN_AUDIT_BRANCH dan STIFIN_AUDIT_MONTH (YYYY-MM) sesuai cakupan yang diizinkan. Jika diperlukan, atur STIFIN_API_AUTH_HEADER dan STIFIN_API_AUTH_VALUE sebagai secret Coolify, jangan tempel token ke log/chat. Host probe dibatasi ke apro.stifin.id. Jalankan `node scripts/audit-stifin-api.mjs` dahulu. Hanya jika sukses dan kelengkapan laporan telah dikonfirmasi, jalankan `STIFIN_SYNC_CONFIRM=yes node scripts/stifin-sync.mjs run`. Lihat dashboard atau `node scripts/stifin-sync.mjs history`. Tidak ada penjadwalan otomatis. Jumlah unik hanya berdasarkan respons API, bukan jaminan kelengkapan laporan.

## Rollback
Jika aplikasi gagal, rollback deployment ke commit alpha.12. Migrasi 031 bersifat aditif; jangan hapus tabel atau restore database tanpa menilai transaksi baru dan kebutuhan pemulihan.

## Validasi lokal
7/7 unit test API simulasi lulus; tiga script lolos node --check. npm ci offline gagal ENOTCACHED; build, typecheck, PostgreSQL, API nyata, dashboard dan kontrol akses runtime belum diuji. Sinkronisasi peserta/promotor/trainer dan otomatisasi belum diimplementasikan. Kandidat ini bukan rilis produksi tervalidasi.

## Quality gate
Upload all patch files to a separate branch. GitHub Actions must pass npm ci, existing unit tests, STIFIn tests, typecheck and build before merging to main. Confirm Coolify only deploys main. Do not merge if checks fail. Production API and PostgreSQL checks remain separate.
