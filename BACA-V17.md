# KonsepSTIFIn V17 • 0.17.0-rc.1 • 15 Desember 2026

## Satu pembaruan dari V16

1. Log Coolify menunjukkan 55fdbe06 sehat. Bandingkan main dengan V16 lokal sebelum menimpa perubahan sendiri. Arsip sumber awal V15 dan log tersebut berbeda revisi. Cadangkan database, konfigurasi dan commit sehat.
2. Untuk V16 atau V16.1 yang sesuai, ekstrak Update-V16-ke-V17.zip tepat di root repo. Pertahankan berkas lainnya. Alternatifnya gunakan isi folder KonsepSTIFIn-V17 dari ZIP lengkap. Pilih satu paket. Jangan pasang V16.1 terpisah. Abaikan instruksi pemasangan versi lama.
3. Tidak ada migrasi baru setelah 053. Periksa tabel platform_contact_profiles untuk city dan province. Jika migrasi 053 belum diterapkan, setelah backup jalankan dari root aplikasi dengan DATABASE_URL server.

```sh
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 053-member-region.sql
```

4. Periksa perubahan Git, sertakan berkas baru, commit dan push sekaligus. Jika auto-deploy aktif, tunggu Coolify selesai. Periksa /api/health menampilkan 0.17.0-rc.1. Untuk pemulihan kembalikan commit sehat dan pertahankan data serta kolom domisili.

## Perubahan dan pemeriksaan setelah rilis

| Kendala | Hasil yang perlu diperiksa |
|---|---|
| Kontak kosong walau sudah masuk | Daftar email melengkapi nama, nomor, email dan sandi terkonfirmasi. Domisili memerlukan 053. Akun lama bisa mengisi sekali dan memilih simpan di formulir pribadi. Edit kota dan provinsi di /akun/profil. |
| Formulir panjang, data promotor bisa tertukar | Buka /tes-stifin di HP. Kontak lengkap diringkas. Pindah ke calon peserta harus mengosongkan kontak dan persetujuan. Tombol kirim tetap terlihat. |
| Family Test sulit didata | Tambahkan nama panggilan opsional dengan izin. Periksa kapasitas promo dan total. Nama masuk ke catatan layanan. Jadwal masih dikonfirmasi tim. |
| Promotor aktif masuk jalur calon | Pilih ID dan alat untuk membuat tiket bantuan. Periksa balasan di /akun/aktivitas. |
| Sulit memantau permintaan | Aktivitas menampilkan KSF baru yang dikirim saat masuk, notifikasi belajar, tiket dan sisa tagihan digital. Pengajuan tamu dan data lama tanpa pemilik tidak otomatis ditautkan. |
| Sulit memilih beberapa produk | /akun/keranjang menyimpan hingga 20 produk digital per akun di browser selama 30 hari. Total mengikuti harga server sebelum kupon. Checkout dan tagihan per produk. Item keluar saat pesanan dibuat. Lanjutkan pembayaran dari transaksi. |
| Sudah beli masih mencari akses | Buka produk yang aktif dari halaman produk atau riwayat. Periksa kelas, ebook, paket, refund dan akun berbeda. |
| Banyak menu | Pintasan akun sesuai peran dan navigasi ringkas di HP. Admin dapat membuka /admin/produk dan /admin/kelas?section=products serta materi, peserta dan tiket. |
| Pengaturan pembayaran tersebar | Superadmin membuka /admin/pengaturan#payment-gateway, memilih Doit.id, Moota, keduanya atau jeda, menetapkan utama dan menekan Simpan semua integrasi. Perubahan rutin tidak perlu redeploy setelah konfigurasi server siap. Voucher live tetap memakai Moota. Jangan rotasi kunci ketika tagihan masih terbuka. |
| Muat ulang berlebihan | Data halaman produk diambil paralel dan pemeriksaan berkala di transaksi dibatasi saat ada pembayaran tertunda. Belum ada pengukuran kecepatan produksi. |

## Urutan perbaikan berikutnya

1. Segera verifikasi 053, pengisian akun lama, harga Family Test, penerimaan tiket dan rekonsiliasi pembayaran sampai akses terbit di lingkungan uji. Pastikan webhook lama tetap diproses saat gateway dijeda. Belum ada uji transaksi uang nyata. Lihat BACA-V16.md untuk prasyarat integrasi.
2. Prioritaskan deteksi akses paket yang terbit sebagian dan rekonsiliasi voucher sebelum memperluas Doit ke voucher. Periksa akun Google atau WhatsApp yang belum melengkapi profil.
3. Berikutnya pertimbangkan penyimpanan otomatis draf admin, sinkronisasi keranjang lintas perangkat, satu invoice untuk banyak produk dengan aturan refund per item, serta penjadwalan berdasarkan ketersediaan promotor.

## Verifikasi lokal

Build produksi dan healthcheck berhasil. Rangkaian utama 237 lulus, 3 dilewati. Pengujian tambahan mencakup pemisahan keranjang, izin nama keluarga dan isolasi pemilik KSF dengan PGlite. Simulasi Chromium 390×750 dan 850×940 memakai data akun dan pengiriman tiruan. Belum dipasang ke server produksi.
