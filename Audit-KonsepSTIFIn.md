# KonsepSTIFIn • Audit dashboard
13 Desember 2026 · 0.12.0-beta.3 · P00, P03, P04, P05, P12

## Keputusan
Pertahankan Next.js 16.2.10, React 19.2.4, TypeScript, Tailwind 4 dan PostgreSQL. Terapkan satu navigasi berbasis peran. Fokus pemeriksaan pada jalur ringkasan, CRM, pesanan, akses belajar dan sumber datanya. Inventaris kode berisi 23 halaman admin, 14 halaman akun dan belajar, serta 78 berkas route.ts di API. Angka ini menunjukkan luas sistem. Pemeriksaan tidak mencakup pengujian individual seluruh endpoint. ZIP tidak memuat riwayat Git atau basis data produksi.

## Temuan dan perubahan
| Prioritas | Bukti di sumber | Dampak dan tindakan |
|---|---|---|
| Tinggi | admin/page.tsx menampilkan 6 angka operasional dan 9 kartu prioritas. Dua kartu membaca awaitingPayment. | Empat angka utama, tabel 4 × 2 dan daftar kontak serta jadwal. Jumlah klien selesai tes dan jaringan tetap tersedia di bagian rincian. Angka pembayaran bersih merupakan total tercatat, bukan pendapatan hari ini. |
| Tinggi | crm-query.ts menghitung grup, daftar, metrik dan pilihan filter dua kali untuk ringkasan. | Satu pemanggilan SQL menghasilkan dua kelompok metrik dengan definisi yang sama. Daftar lima kontak tetap tersedia. Pilihan filter hanya dihitung untuk layar CRM biasa. Ini mengurangi perjalanan ke DB. Latensi produksi belum diukur. |
| Tinggi | portal-navigation.tsx menaruh submenu setelah akun dan tombol keluar. Halaman /admin/produk hanya mengarahkan ke /admin/kelas?section=products. | Kelompok bisa dibuka langsung. Gunakan Produk & Mitra → Semua produk untuk harga. URL lama masih valid. Cari menu mengenali layanan, harga, modul dan komisi. |
| Sedang | leads/page.tsx mendahulukan bantuan AI. commerce-workspace.tsx mendahulukan formulir panjang. | Bantuan di bawah CRM. Formulir draf dilipat kecuali ada leadId. Dari CRM tetap periksa identitas calon klien sebelum menyimpan draf. |
| Tinggi | akun/page.tsx mengulang akses cepat yang sudah ada pada StudyHub dan menu. | Peserta melihat akses aktif, progres materi wajib dan tautan ke materi terakhir. Latihan dan layanan tambahan bisa dibuka sesuai kebutuhan. Sertifikat dan bantuan tersedia di menu. Penghitungan akses memakai produk unik. |
| Sedang | Tampilan admin dan ruang belajar berbeda dalam ukuran judul, warna dan kepadatan. | Warna hijau, judul lebih kecil, tabel ringkas dan gerak masuk 5 piksel selama 180 ms dengan Web Animations API jika pengguna mengizinkan gerakan. Berlaku pada panel terkait, tidak mengubah halaman publik. |

## Batas penggabungan backend
- /api/learning/payment dan /api/admin/orders/[id]/moota-payment memiliki pemanggil dan pemeriksaan hak berbeda. Keduanya sudah menggunakan createMootaPaymentForOrder. Pertahankan kedua pintu masuk. Tidak ada bukti dari kartu ganda bahwa uang atau order tercatat dua kali.
- Tenggat respons pertama, tindak lanjut jatuh tempo dan jadwal hari ini dapat mencakup kontak yang sama. Jangan jumlahkan baris. Cocokkan tiap angka dengan hasil filter terkait.
- CRM mencatat proses calon promotor. Jaringan mencatat keanggotaan. Perbedaan total perlu rekonsiliasi per identitas dan cabang sebelum mengubah data.
- Laporan yang dilipat tetap dirender server. Tahap lanjutan perlu mengukur biaya kueri laporan dan memindahkan pemuatan ke saat diminta jika mahal. getNetworkOverview masih mengambil daftar anggota untuk menghitung jumlah. Pertimbangkan agregasi terpisah setelah menguji cakupan peran.
- CSS masih tersebar di globals.css, polish.css, editorial-v3.css dan admin-responsive.css. Tahap lanjutan perlu menyatukan aturan setelah uji visual seluruh peran, khususnya lebar 1000–1199 piksel.

## Pilihan Envato
[Admina](https://themeforest.net/item/admina-tailwind-nextjs-admin-dashboard-with-shadcn-ui/64689585) cocok untuk referensi tabel, filter, navigasi dan formulir. Proyek belum menggunakan shadcn/ui. Ambil komponen seperlunya bila sudah memiliki lisensi dan periksa dependensinya. [Eduport Next.js](https://themeforest.net/item/eduport-nextjs-education-course-and-lms-template/55294468) berguna untuk referensi halaman kursus. Bootstrap menambah sistem styling kedua. Tidak ada kode berbayar yang disertakan.

## Validasi sebelum rilis
1. Gunakan salinan staging dengan konfigurasi terpisah. Jalankan npm ci, npm test, npm run typecheck dan npm run build -- --webpack. Gunakan npm start untuk memeriksa hasil produksi lokal.
2. Uji desktop 1440, tablet 1024 dan ponsel 390 piksel. Coba navigasi keyboard, pencarian, buka-tutup submenu, keluar dan preferensi pengurangan gerakan.
3. Bandingkan delapan sel antrean dengan CRM. Uji grup kosong, kontak terlambat sekaligus baru dan batas tanggal WIB. Periksa kegagalan koneksi ditampilkan sebagai data tidak tersedia.
4. Buka pesanan langsung dan dari CRM. Uji draf, tagihan, callback duplikat dan refund dengan data uji. Pastikan transaksi dan hak akses hanya diberikan sekali.
5. Uji member kosong, akses kedaluwarsa, materi terakhir, akun ganda peran, affiliate, promotor, cabang, admin dan super admin. Pastikan data lintas cabang tidak terbuka.
6. Bandingkan perubahan dengan commit server sebelum rilis. Tidak ada migrasi skema baru. Untuk membatalkan perubahan, kembalikan kode sebelumnya dan build ulang. Abaikan patch dan manifest historis saat memasang revisi ini.

## Hasil lokal
Vitest mencatat 446 lulus dan 6 dilewati. Pemeriksaan TypeScript dan build produksi Webpack berhasil setelah penyesuaian parameter halaman akun. Uji PGlite membandingkan metrik dua grup dengan hasil CRM biasa dan memeriksa satu panggilan kueri. Pengujian visual pada browser dengan sesi terautentikasi, database produksi dan transaksi eksternal belum dilakukan.
