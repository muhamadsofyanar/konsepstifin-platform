# KonsepSTIFIn V16 • 0.16.0-rc.1 • 15 Desember 2026

Dasar pengembangan ialah arsip proyek 0.15.0-rc.1 dengan komentar Git 81565ac5e69df30dbfbbc5a0a7dcc6dd6ae10b48. Log deployment gagal memakai 8c4a9e8ac7e6df101992daf2dd08b36644e6ea56. Kedua revisi berbeda. Bandingkan perubahan setelah revisi sumber sebelum menggabungkan ke main. Seluruh materi privat V15, workshop, evaluasi, kurikulum dan migrasi 001–052 tetap disertakan.

## Urutan untuk satu kali deploy

1. Cadangkan database, konfigurasi dan commit terakhir yang sehat. Gunakan isi folder KonsepSTIFIn-V16 sebagai root aplikasi. Pastikan Dockerfile, package.json, package-lock.json, private/v15, scripts dan src berasal dari paket yang sama. Jangan menambahkan folder V16 di dalam root aplikasi lama. Pertahankan .env dan penyimpanan data pengguna di server.
2. Periksa migrasi yang sudah diterapkan di server. Angka 052 adalah isi arsip sumber. Status database produksi belum diketahui. Periksa khususnya 012, 019, 045–047 dan migrasi LMS sampai 052. Jangan menjalankan ulang migrasi isi materi tanpa memeriksa data.
3. Setelah backup, jalankan migrasi tambahan berikut dari root versi baru dengan DATABASE_URL yang benar di lingkungan server. Bisa dijalankan sebelum rilis atau dari terminal container baru setelah deploy. Kolom domisili ditampilkan setelah migrasi terdeteksi saat membuka formulir berikutnya.

```sh
IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 053-member-region.sql
```

4. Uji build dengan Node 24, npm ci dan npm run build. Pastikan health check sehat. Uji alur di staging sebelum mengarahkan trafik produksi. Gunakan satu commit yang telah lolos pemeriksaan untuk Coolify. Deploy worker notifikasi dari revisi yang sama jika digunakan.
5. Buka /admin/pengaturan#payment-gateway sebagai superadmin. Pilih Moota, Doit.id, keduanya atau jeda keduanya. Tekan Simpan semua integrasi. Perubahan pilihan selanjutnya tidak memerlukan redeploy.

## Yang berubah dan cara memeriksanya

| Temuan | Hasil V16 | Pemeriksaan |
|---|---|---|
| Build sebelumnya kehilangan dependensi | Paket dan lockfile V15 lengkap, termasuk qrcode, pdf-lib dan @pdf-lib/fontkit | Pastikan versi aplikasi pada log 0.16.0-rc.1 |
| Daftar email hanya meminta email dan sandi | Nama, WhatsApp, email, sandi dan konfirmasi. Provinsi serta kabupaten/kota wajib setelah 053. Nomor lokal dinormalisasi. | Daftar dari tautan referral, masuk, buka checkout |
| Data peserta diisi ulang | Profil tersimpan terisi otomatis. Klik Ubah peserta untuk pesanan orang lain. Kupon dilipat. | Coba akun lama tanpa profil serta akun baru |
| Pesanan bisa berulang setelah refresh | Pesanan berbayar identik yang belum dibayar dapat dipakai kembali dalam 15 menit untuk pengguna yang sama, dengan harga dan penyedia yang sama | Muat ulang dan pastikan nomor pesanan tetap sama. Perubahan peserta, kupon atau gateway dapat membuat pesanan berbeda |
| Pembelian sulit dibuka | Produk aktif dapat dibuka dari riwayat. Kelas dan ebook yang sudah dimiliki dapat dibuka dari halaman produk. Paket menggunakan daftar akses. | Periksa akun pembeli, akun lain, kedaluwarsa dan refund |
| Perubahan layanan dapat hilang | Pencarian per kategori dan konfirmasi sebelum berpindah layanan. Tombol Edit dari materi memakai editor digital yang sudah ada. | /admin/produk dan /admin/kelas?section=products |
| Doit bergantung pada ENV | Mode, API key, signing secret, pilihan aktif dan utama tersimpan terenkripsi. Kunci kosong mempertahankan nilai terdahulu. | Uji simpan, buka ulang dan cek pilihan checkout |
| Gateway yang belum siap tetap ditawarkan | Moota membutuhkan token, rekening dan secret. Doit memerlukan mode dan kunci sesuai. Satu pilihan dipakai otomatis. Jika keduanya tidak tersedia, pembelian berbayar baru ditolak, produk gratis tetap bisa diambil | Uji empat kombinasi dan kupon penuh |
| Risiko pembayaran lunas tanpa akses | Webhook Doit mengembalikan status gagal sementara saat rekonsiliasi gagal. Pengiriman ulang dapat memproses akses kembali. Superadmin melihat hingga 20 transaksi digital lunas tanpa catatan hak akses di /admin/pesanan | Periksa antrean rekonsiliasi dan worker sebelum memberikan akses manual |
| Notifikasi WhatsApp kurang praktis | Worker menyertakan tautan Produk saya pada notifikasi aktivasi yang diizinkan jika PLATFORM_ORIGIN memakai HTTPS | Uji akun yang memiliki nomor terverifikasi dan telah mengaktifkan pemberitahuan |

## Pembayaran dan batas penggunaan

- Endpoint Doit /api/webhooks/doit dan Moota /api/webhooks/moota tetap digunakan. Menjeda gateway menutup penerbitan tautan baru. Webhook lama tetap diperiksa dengan kunci yang dikonfigurasi. Hindari mengganti kunci, mode atau akun penyedia selama masih ada transaksi terbuka.
- DOIT_PAUSE=true tetap berfungsi sebagai penghentian darurat. Mode sandbox Doit diblokir saat NODE_ENV=production, termasuk staging yang menggunakan build produksi. Jalankan pengujian sandbox pada lingkungan terisolasi dengan database uji. Jangan gunakan database produksi untuk simulasi.
- Nilai ENV dipakai sebagai awal sebelum konfigurasi tersimpan. DATABASE_URL juga digunakan oleh mekanisme enkripsi bawaan. Perubahan nilainya dapat membuat konfigurasi lama tidak terbaca. Pastikan ada cadangan kunci dan rencana pemulihan. Jangan membagikan kredensial melalui chat atau commit.
- Voucher live masih menggunakan Moota. Pembuatan pesanan voucher live dijeda saat Moota tidak tersedia. Dukungan Doit untuk voucher memerlukan pengujian pemenuhan voucher terpisah.
- Cakupan registrasi lengkap adalah jalur email. Google dan WhatsApp tetap mengikuti alur lama. Akun yang belum memiliki profil dapat mengisi data peserta saat checkout. Perubahan peserta bersifat per pesanan.

## Prioritas perubahan berikutnya

1. Sebelum transaksi nyata, verifikasi rekening, webhook, pembayaran parsial, callback berulang, kedaluwarsa, refund, antrean akses dan notifikasi pada staging. Status konfigurasi hanya menunjukkan kelengkapan isian.
2. Tambahkan pemantauan hak akses paket yang terbit sebagian, riwayat rotasi kunci gateway dan penanganan peralihan gateway saat pesanan belum lunas. Daftar sekarang hanya menangkap pesanan yang sama sekali belum memiliki catatan hak akses.
3. Lengkapi profil setelah login Google atau WhatsApp, penyuntingan domisili, dan persetujuan promosi terpisah. Tambahkan tautan aktivasi melalui email serta simpan otomatis draf editor.
4. Evaluasi memakai kunci enkripsi khusus yang terpisah dari DATABASE_URL dengan migrasi aman. Tinjau pula peringatan CF_DNS_API_TOKEN pada log Docker lama di pengaturan Coolify.

## Pembatalan

Kembalikan commit dan worker terakhir yang sehat. Jangan menghapus kolom domisili atau riwayat transaksi. V15 tidak membaca sakelar baru, sehingga periksa konfigurasi ENV, tagihan terbuka dan akses hasil pembayaran sebelum mengaktifkan penjualan lagi.

## Bukti uji lokal

Node 24, instalasi npm ci dengan 502 paket, build npm run build Next 16.2.10 Turbopack berhasil, termasuk TypeScript dan 56 halaman statis. Server standalone mengembalikan status ok versi 0.16.0-rc.1 dari /api/health dan HTTP 200 untuk /akun/daftar. Impor modul worker dan pemeriksaan sintaks notifikasi berhasil.

148 uji dari 29 berkas lulus. Cakupan meliputi learning, Doit, Moota, pengaturan terenkripsi, checkout, preferensi, pesanan dan login alternatif. Dua skenario atribusi menggunakan nama peserta berbeda agar menguji transaksi terpisah. Pengujian khusus memverifikasi pemakaian kembali pesanan identik dan penyimpanan profil dengan maupun tanpa referral. Tidak ada pengiriman WhatsApp, pembayaran sungguhan, build Docker di server, uji staging atau deploy produksi.
