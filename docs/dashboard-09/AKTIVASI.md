# Dashboard 9 · Pembelian dan Doit.id

> Arsip tahap 9. Ikuti [panduan dashboard saat ini](../../BACA-DULU-DASHBOARD.md) untuk pekerjaan baru. [Bukti pengujian versi ini](https://github.com/muhamadsofyanar/konsepstifin-platform/tree/ca33e2f626f2fc0276b14fd1a1a9c337e622d9ac/docs/dashboard-09) tersedia dalam riwayat Git.
Paket lengkap 0.12.0-beta.3 untuk staging, berbasis ZIP commit 3f04cc5663eb26510cf8dd5719588727540f7110. Gunakan isi paket sekali. Versi aplikasi mengikuti tahap 8.

## Instalasi
1. Cadangkan basis data dan konfigurasi. Gunakan Node 24 serta PostgreSQL staging terpisah. Cocokkan skema sampai migrasi 046 dengan panduan tahap 8. Pertahankan konfigurasi lama termasuk Moota dan worker belajar.
2. Jalankan dari akar proyek dengan DATABASE_URL staging yang sudah diperiksa.

```sh
sha256sum -c docs/dashboard-09/source.sha256
npm ci
npm run typecheck
npm test -- --maxWorkers=4
npm run build -- --webpack
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 047-doit.sql
```

3. Daftar melalui https://doit.id/daftar/ dan ambil kredensial aplikasi dari menu Developer. Simpan nilai di pengaturan rahasia server. Jangan pakai awalan NEXT_PUBLIC atau menyimpan kunci di Git. Contoh untuk staging saja.

```dotenv
DOIT_MODE=sandbox
DOIT_API_KEY=pb_test_GANTI
DOIT_SIGNING_SECRET=GANTI
DOIT_PAUSE=false
```

4. Mulai ulang aplikasi. Periksa /api/health. Daftarkan https://DOMAIN-STAGING/api/webhooks/doit di portal Doit. Gunakan HTTPS publik tanpa login, pertahankan header PayBridge-Signature dan isi asli. Uji webhook.test hingga respons 200. Referensi https://doit.id/docs/.
5. Pilih produk digital berbayar dengan akun uji. Pilih Doit.id, lalu bayar nanti. Periksa tautan di Pembelian saya. Pastikan akun kedua tidak dapat mengaksesnya. Gunakan simulasi lunas di portal Doit. Perbarui status. Pastikan satu penerimaan, satu audit pembayaran dan satu akses per produk meski event dikirim ulang. Periksa komisi dan antrean learning_jobs. Uji juga bayar langsung, kupon, checkout gratis, Moota dan filter pembelian. Simulasi dapat membuka akses sungguhan pada basis data yang terhubung.
6. Produksi memerlukan akun terverifikasi, server dan database terpisah dari sandbox, DOIT_MODE=live, kunci pb_live_ dan signing secret live. Ulangi pengaturan webhook di domain produksi setelah lolos uji staging. Jangan mengganti lingkungan ketika masih ada tagihan terbuka.

## Operasional
Moota tetap terpilih pertama. Doit tersedia untuk produk digital berbayar pada halaman produk. Pilihan kanal mengikuti merchant. Voucher, layanan tes, dan pesanan manual mengikuti alur lama. Pencarian anggota mencakup 100 pembelian terbaru. Admin melihat status Doit di detail pesanan. Tagihan dikunci pada satu penyedia dan satu nomor pesanan. Tautan berlaku sesuai respons Doit. Jika tautan kedaluwarsa, cek transaksi di portal sebelum membuat pesanan pengganti karena pembayaran terlambat dapat masuk. Jangan membuat tagihan ganda.

Webhook 403 menandakan verifikasi gagal. Kode 422 memerlukan pemeriksaan referensi, ID, mode, atau nominal. Kode 409 menandakan konflik status atau saldo. Untuk 503 periksa koneksi dan penyimpanan tagihan, coba lagi dari Pembelian saya jika belum ada tautan, lalu replay event dari portal. Refund di Doit tidak otomatis dicatat. Rekonsiliasi melalui prosedur refund admin dan periksa pencabutan akses. Pesan transaksi Moota tidak dikirim untuk Doit.

## Penghentian
Set DOIT_PAUSE=true dan restart untuk menutup pilihan Doit baru sambil mempertahankan webhook dan percobaan ulang pesanan lama. Setelah rekonsiliasi seluruh transaksi dan pemantauan pembayaran terlambat, atur DOIT_MODE=off. Untuk rollback penuh, gunakan paket tahap 8 hanya setelah tidak ada tagihan Doit terbuka dan lindungi pesanan lama dari penagihan ulang. Pertahankan kolom, indeks, audit dan ledger.
