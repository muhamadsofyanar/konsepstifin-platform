# KonsepSTIFIn V18 • 0.18.0-rc.1 • 15 Desember 2026

## Satu rilis dari V17

Arsip acuan adalah KonsepSTIFIn-V17-Full.zip lokal. Log Coolify 661a702 sehat pada pukul 16.25 WIB. Isi commit itu belum dibandingkan dengan arsip lokal. Jika ada perubahan di main, gabungkan per berkas sebelum push.

1. Cadangkan database dan konfigurasi. Simpan commit sehat. Ekstrak Update-V17-ke-V18.zip di root repo V17, pertahankan berkas lain. Alternatif untuk instalasi lengkap tersedia dalam folder KonsepSTIFIn-V18. Pilih satu paket. Jangan unggah file ZIP ke dalam kode.
2. Pastikan migrasi sebelumnya termasuk 044, 046, 053 sudah aktif. Migrasi baru menambah tabel keranjang, pilihan pesan layanan, dan fungsi penentuan penerima. Jalankan sekali di lingkungan dengan DATABASE_URL yang benar, sesudah backup. Bisa sebelum deploy dari source baru atau dari terminal container V18 setelah deploy tanpa rebuild.

```sh
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 054-member-cart.sql
```

3. Untuk notifikasi, periksa Starsender, WA_LOGIN_ENABLED=true, WA_OTP_SECRET yang sudah ada (minimal 32 karakter), LEARNING_WA_ALERTS=true dan worker notifikasi. Pertahankan secret aktif. Gabungkan perubahan konfigurasi server sebelum deploy bila diperlukan. Tanpa 054 keranjang tetap lokal dan opsi notifikasi layanan belum tampil.
4. Periksa diff dan sertakan file baru. Push seluruh perubahan bersamaan. Bila Coolify otomatis berjalan, jangan klik redeploy lagi. Pastikan /api/health menunjukkan 0.18.0-rc.1 dan tidak ada galat worker. Pengaturan gateway tetap di /admin/pengaturan#payment-gateway.

## Audit 30 poin dan uji penerimaan

| Rencana | Hasil dan langkah pemeriksaan |
|---|---|
| 1–5. Iklan, kebutuhan, biaya, lokasi, formulir | Buka /cek-biaya-tes dari HP. Pilih personal, pasangan atau skema keluarga yang sedang aktif. Periksa total dan rata-rata paket keluarga. Kota berasal dari formulir V17. Pilih tanggal dan waktu dalam bagian opsional. CRM menerima usulan di catatan. Admin tetap mengonfirmasi jadwal. Tidak ada reservasi slot otomatis. |
| 6–8. Akun, checkout, keranjang | Pintasan akun V17 tetap tersedia. Setelah 054 tambahkan dua produk berbayar di perangkat A dan muat ulang /akun/keranjang di B dengan akun sama. Keranjang lama ikut saat perubahan pertama jika akun belum memiliki keranjang server. Keranjang server diutamakan, hingga 20 item dengan masa tampil 30 hari. |
| 9–10. Tagihan dan akses | Satu formulir membuat pesanan berurutan, satu tagihan per produk. Kupon melalui checkout satuan. Harga berubah, konflik perangkat atau masalah gateway dapat menghentikan rangkaian. Buka /belajar?tab=orders dan periksa pesanan tercatat sebelum mengulang. Periksa pembayaran hingga akses aktif di lingkungan uji. Invoice tunggal lintas produk belum tersedia. |
| 11–12. Belajar | Tombol lanjut dan progres sudah tersedia di /belajar?tab=classes. Uji kembali setelah keluar dan masuk akun. |
| 13–20. Business Center | /akun/mitra mempertahankan empat jalur, statistik dan referral. Pilih kampanye cek biaya, ganti jenis pesan, salin tautan, uji atribusi dengan akun berbeda. Di /akun#my-leads pilih kontak yang jatuh tempo. Filter hanya menghitung kontak yang dimuat. Hormati permintaan berhenti. |
| 21–22. Superadmin dan BM | Ringkasan /admin sudah ada. Di /akun/cabang pilih periode dan periksa jumlah profil yang menghasilkan pengajuan lewat tautan. Angka ini mengukur aktivitas referral, bukan jumlah tes selesai. |
| 23–25. Editor | /admin/kelas?section=products menyediakan duplikasi e-course dan ebook sebagai draf. Berkas, materi, peserta dan penjualan tidak ikut. Ubah judul dan harga, muat ulang tab, buka produk yang sama dan pulihkan. Cadangan lokal memuat teks utama, harga, alamat cover dan petunjuk akses. Status terbit, berkas, komisi dan materi tetap perlu disimpan manual. Tab ditutup dapat menghilangkan cadangan. |
| 26–27. Promo dan akses | Pengaturan promo dan periode yang ada tetap menjadi sumber harga. Superadmin membuka /admin/pesanan untuk memeriksa hingga 20 transaksi lunas dengan catatan akses belum ada atau paket tidak lengkap. Bandingkan dengan isi saat pembelian. Tidak ada pemberian akses otomatis tambahan oleh pemeriksaan ini. |
| 28–30. Notifikasi | Tautkan WhatsApp melalui /akun/metode-masuk. Beri izin pesan layanan di /akun/profil. Sambutan hanya untuk akun berumur kurang dari 24 jam yang sudah memilih ikut. Tagihan digital yang dibuat setelah izin diperiksa saat berumur 2–24 jam. Jadwal terkonfirmasi dalam 24 jam dikirim ke pemilik pengajuan yang masuk. Prospek baru berstatus ditawarkan dengan izin berbagi ditujukan ke promotor yang ditugaskan. Pemeriksaan sekitar tiap lima menit. Pengiriman mengikuti sesi WhatsApp, opt-out dan masa berlaku. Tidak ada pengiriman massal otomatis ke kontak lama. |

## Perbaikan berikutnya menurut prioritas

1. Sebelum menaikkan anggaran iklan, uji transaksi terkendali dari referral → beberapa produk → pembayaran → akses lengkap → refund. Cek antrean WhatsApp, deduplikasi dan pembatalan jadwal memakai nomor uji. Konfirmasi harga di admin sebelum iklan.
2. Tambahkan pemilihan slot berdasarkan ketersediaan promotor dan penguncian agar jadwal tidak bentrok. Tentukan aturan pembagian diskon, komisi dan refund sebelum membangun invoice tunggal.
3. Pertimbangkan penyimpanan draf penuh lintas perangkat, penggabungan keranjang lama dan rincian produktivitas per promotor. Tetapkan retensi data untuk keranjang kedaluwarsa yang kini diabaikan ketika dibaca.

## Pemulihan

Hentikan worker notifikasi sebelum rollback. Pastikan pesan dengan created_by bernilai ks18 yang masih pending atau awaiting_inbound tidak diproses oleh worker V17 karena versi lama tidak memeriksa ulang persetujuan baru. Batalkan antrean tersebut dahulu atau tetap jeda worker. Kembalikan commit sehat, pertahankan tabel baru dan periksa ulang /api/health. Pesanan yang sudah tercatat tetap harus direkonsiliasi.

## Bukti pengujian lokal

Build produksi Next.js dan healthcheck 0.18.0-rc.1 berhasil. Vitest 529 lulus dan 6 dilewati. Node mencakup 181 uji unit, 79 identitas, 7 jaringan dan 8 skrip yang lulus. Uji PGlite mencakup migrasi dua kali, pemisahan akun, konflik antarperangkat, penghapusan item terbeli, izin dan penghentian pengingat setelah lunas, serta pemeriksaan manual SQL paket parsial. Chromium dengan akun dan pengiriman simulasi memeriksa formulir promotor, keluarga dan usulan jadwal pada 390×750 dan 850×940. Halaman cek biaya menggunakan event Lead yang sudah ada saat pengajuan berhasil, bila Pixel aktif. Belum ada transaksi gateway nyata, pengiriman WhatsApp nyata, uji Docker Coolify atau perubahan server produksi.

Uji HTTP aplikasi standalone dengan database sementara juga lulus. Skenario mencakup pendaftaran member, keranjang, akses promotor, atribusi referral, penerimaan pembayaran parsial dan penuh lewat data sintetis, perlindungan berkas, progres dan pemulihan worker. Skrip uji disesuaikan dengan field pendaftaran, judul halaman dan dependensi runtime saat ini. Uji cabang memeriksa kedua metrik baru dan uji filter menerima variasi format kode.
