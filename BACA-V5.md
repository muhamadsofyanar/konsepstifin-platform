# KonsepSTIFIn V5 • 15 Desember 2026

Kandidat pembaruan dari V4 Full. Belum dipasang di produksi. Arsip sumber tidak menyertakan riwayat Git. Bandingkan dengan branch aktif sebelum menggabungkan agar perubahan lain tetap terjaga.

## Perubahan pertama

| Temuan V4 | Perubahan V5 | Cara memeriksa |
|---|---|---|
| Pendaftaran hanya meminta email dan sandi | Nama lengkap dan WhatsApp wajib. Nomor lokal 08 menjadi 628. Profil, akun, peran dan referral tersimpan dalam satu transaksi. | Daftar lewat referral, masuk, lalu buka produk digital. |
| Nama dan nomor diminta kembali | Checkout mengisi profil sendiri. Ubah peserta berlaku untuk pesanan itu saja. Kupon dapat dibuka bila perlu. | Coba akun baru dan akun lama tanpa profil. Periksa nama pada pesanan. |
| Dari riwayat pembelian perlu mencari kelas lagi | Tombol Buka produk menuju kelas atau ebook saat hak akses langsung aktif. Untuk paket atau hak yang tidak ditemukan, buka daftar akses. | Bandingkan pesanan lunas dengan yang belum dibayar. Pastikan materi privat terkunci sampai akses aktif. |
| Form tambah produk bertumpuk dan tombol Edit menggulir terlalu jauh | Satu panel Tambah produk. Edit dari tabel atau audit membuka editor di lokasi yang tepat. | Buka /admin/kelas?section=products lalu edit produk dari dua lokasi. |
| Sulit menemukan layanan dan isian dapat hilang saat berpindah | Di /admin/produk tersedia pencarian per kategori dan konfirmasi saat berpindah item atau kategori dengan perubahan belum disimpan. | Ubah harga tanpa menyimpan, pindah kategori lalu batalkan. |
| Tidak ada pilihan menghentikan penerbitan tagihan | Superadmin membuka /admin/pengaturan#payment-gateway, pilih Moota atau nonaktif lalu simpan integrasi. Pengaturan lama tetap memilih Moota. | Nonaktifkan di staging, coba checkout berbayar dan gratis, aktifkan kembali. Periksa webhook pesanan lama. |
| Kelas membaca instruksi akses secara terpisah | Instruksi diambil bersama hak akses dan dibuang jika tidak aktif. | Uji kelas aktif, kedaluwarsa dan tautan ke materi kelas lain. |

## Prioritas perubahan kedua

1. Mendesak sebelum membuka transaksi nyata — uji Moota di staging dari pembuatan tagihan hingga webhook, pengiriman ulang webhook, pelunasan, pencabutan akses dan refund. Pilihan aktif tidak menjamin token dan rekening valid. Saat nonaktif, tautan yang sudah terbit tetap bisa digunakan. Pesanan voucher masih dapat tercatat tanpa tautan dan tombol coba lagi masih dapat muncul. Tambahkan status nonaktif sebelum pemesanan voucher serta di layar pembayaran dan hentikan pembuatan pesanan voucher live saat nonaktif.
2. Mendesak sebelum rilis — cek kunci enkripsi dan data integrasi. Jika dekripsi gagal, aplikasi kini melaporkan kegagalan alih-alih diam-diam memakai konfigurasi lingkungan. Uji pemulihan di salinan database. Pastikan profil member lama lengkap, termasuk pengguna yang masuk melalui jalur lain.
3. Berikutnya — konfirmasi nama penyedia yang dimaksud dengan “doit”. Sumber V4 hanya memiliki Moota. Untuk penyedia kedua, simpan penyedia pada tiap tagihan, verifikasi callback masing-masing dan pastikan tagihan lama tetap ditangani penyedia asal.
4. Berikutnya — kirim tautan akses setelah pembayaran terverifikasi, tampilkan pesanan tertunda sebelum membeli ulang, dan beri superadmin daftar transaksi lunas tanpa hak akses. Pertahankan pemeriksaan kepemilikan setiap kali materi dibuka.
5. Penyempurnaan — verifikasi email atau WhatsApp bila diperlukan, tambah pengingat untuk melengkapi profil lama, dukung simpan draf otomatis dan peringatan sebelum meninggalkan editor digital.

## Pemasangan dan batas uji

Tidak ada migrasi baru. Pastikan migrasi V4 yang relevan sudah terpasang termasuk 012, 019 dan skema produk sampai 042. Jangan menjalankan ulang migrasi konten tanpa memeriksa status. Cadangkan database dan konfigurasi, pertahankan kunci enkripsi yang sama. Uji di staging dengan npm ci, npm test -- tests/learning src/lib/moota-client.test.ts dan npx next build --webpack. Jangan memasukkan kredensial ke ZIP. Jika perlu kembali, pulihkan versi aplikasi sebelumnya setelah memastikan status gateway karena V4 mengabaikan sakelar nonaktif.

Build lokal Next.js 16.2.10 dengan webpack selesai. Uji learning dan klien Moota menghasilkan 116 lulus dari 120. Empat pengujian tersisa lulus saat diulang setelah penyesuaian fixture database, simulasi router, data formulir dan pemeriksaan ebook privat sebelum pembayaran. Belum ada uji transaksi eksternal, perangkat nyata, atau database produksi.
