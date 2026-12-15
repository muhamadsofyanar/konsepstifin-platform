# KonsepSTIFIn 0.10.27

## Harga yang ditampilkan

| Program | Harga |
|---|---:|
| WSL 1 | Rp750.000 |
| WSL 2 | Rp4.500.000 |
| ID & Scanner | Rp4.500.000 |
| Paket Lengkap Promotor | Rp8.500.000 |
| Total jika ketiga komponen dibeli satuan | Rp9.750.000 |
| Selisih harga | Rp1.250.000 |

Promo memakai periode dan status aktivasi yang tersimpan pada pengaturan. WST tetap program terpisah. Harga promo dikelola di Admin → Pengaturan → Promo Family Test & Year-End Workshop. Harga dasar layanan dikelola di Admin → Produk & Mitra.

## Pemasangan

Cadangkan database dan pertahankan environment serta storage persisten. Ekstrak arsip ke folder kosong. Berkas proyek berada langsung di akar arsip. Pasang sumber ini di repositori rilis sesuai prosedur Coolify.

Untuk database 0.10.26, pastikan migrasi 001–019 sudah terpasang, lalu terapkan 020–024 secara berurutan menggunakan container rilis dengan `DATABASE_URL` yang dituju:

```sh
cd /app
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 020-central-test-prices.sql
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 021-promoter-package-prices.sql
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 022-year-end-workshop-prices.sql
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 023-dashboard-chat-assignment.sql
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 024-partial-commission-payout.sql
```

Untuk database baru, jalankan `IDENTITY_ADMIN_CONFIRM=yes node scripts/identity-admin.mjs migrate` dengan konfigurasi database yang benar. Migrasi harga menerapkan perubahan sekali. Pengeditan admin setelahnya akan dipertahankan saat migrasi diulang.

Sesudah migrasi, periksa harga pada beranda, halaman promotor, detail produk, katalog umum, dan katalog mitra. Uji penugasan chat dengan dua admin, pengajuan pencairan komisi pilihan, dan formulir Family Test dengan data uji.
