# Patch checkout dan aktivasi awal
Basis: ZIP main versi package 0.12.0-beta.1. Overlay tiga file pada branch uji, bukan pengganti seluruh repo.
- Checkout memakai URL pembayaran resmi dari respons API jika status unpaid/partial dan belum kedaluwarsa. Pembelian saya tetap tersedia. Layanan fisik tetap melalui pengajuan CRM.
- Migrasi 034 opsional: dua kelas gratis dengan tiga materi teks masing-masing, hanya jika syarat SQL terpenuhi. Tinjau isi sebelum menjalankan. Tidak mengaktifkan kelas berbayar atau bundle. Jalankan setelah memastikan migrasi 028–033 yang relevan sudah diterapkan.
- Backup database, jalankan npm ci, npm run typecheck, npm test, npm run build pada branch uji. Setelah lulus dan deploy, jalankan IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 034-free-intro-publication.sql. Verifikasi katalog, akses gratis, checkout berbayar, kegagalan Moota, login return, dan CRM.
- Belum diuji build/runtime/DB. Tidak ada perubahan pada server produksi. Tidak ada perubahan login, dashboard, affiliate, komisi, atau LMS selain publikasi awal.
