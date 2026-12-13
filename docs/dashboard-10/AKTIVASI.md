# Dashboard 10 · Pemeriksaan pembayaran admin
13 Desember 2026 · P03 dan P12 · 0.12.0-beta.3

Paket sumber lengkap dari ZIP commit 12e9d456ec9c3c4e0ca51272c4bff3c39d8bc7bb. Manifest tahap 9 sesuai untuk 25 dari 26 berkas sebelum perubahan. Hanya log docs/dashboard-09/build9 berbeda. Log asli dipertahankan. Gunakan manifest tahap 10 untuk perubahan terbaru.

## Persiapan
1. Ekstrak ke direktori kosong. Dari akar proyek jalankan `sha256sum -c docs/dashboard-10/source.sha256`. Bandingkan commit server dan perubahan lokal sebelum integrasi. Pertahankan konfigurasi dan storage server.
2. Gunakan staging terpisah dengan data simulasi. Periksa cadangan dan pemulihan. Ikuti docs/dashboard-09/AKTIVASI.md bila tahap 9 belum aktif. Filter Doit.id memerlukan kolom commerce_orders.doit dari migrasi 047. Tahap 10 tidak menambah migrasi, kunci, atau layanan. Status yang tampil berasal dari database lokal.
3. Gunakan Node 24, npm ci, npm run typecheck, npm test dan npm run build -- --webpack. Periksa /api/health dan akses tamu sebelum uji admin.

## Uji penerimaan staging
- Buka /admin/pesanan. Bandingkan jumlah semua pesanan dengan data awal. Pesanan non-Doit tetap tersedia. Pada rincian Doit.id pastikan tidak ada petunjuk Moota.
- Dari CRM pilih satu lead. Ganti filter lalu pindah halaman. ID lead harus bertahan dan penggantian filter harus kembali ke halaman 1. Coba layar ponsel dan desktop.
- Bandingkan status baru, menunggu, kedaluwarsa dan lunas dengan data uji. Gunakan /admin/pesanan?doit=review untuk melihat tagihan Doit berstatus paid dengan saldo ledger berbeda dari total. Periksa riwayat, termasuk refund dan koreksi. Data simulasi tetap bertanda Simulasi.
- Filter tidak membaca portal penyedia. Refund yang hanya tercatat di penyedia belum terlihat. Cocokkan secara manual sebelum tindakan apa pun. Jangan menagih ulang berdasarkan selisih saja.

## Pemulihan
Kembalikan image Dashboard 9 dengan konfigurasi yang sama. Pertahankan database, ledger, audit, dan webhook yang aktif. Tidak perlu membatalkan migrasi 047.
