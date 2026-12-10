# KONSEP STIFIn — Master Blueprint v1.0
Status: usulan untuk persetujuan pemilik. Baseline produksi dilaporkan 0.12.0-beta.1, 10 Desember 2026.

## Visi dan prinsip wajib
Platform penjualan, edukasi, pengembangan diri dan kemitraan STIFIn. Prioritas: calon klien tes dan klien yang sudah tes; katalog beragam, landing page, checkout, member area, e-course dan access page; jalur affiliate dan promotor; trainer dan BM multi-cabang. Satu orang satu akun, banyak role, satu katalog, checkout, entitlement dan atribusi referral. Jangan mewajibkan tes untuk semua produk. Rekomendasi berdasarkan kebutuhan dan tujuan, bukan klaim kemampuan dari tipe tes.

## Alur
Pengunjung → landing page/edukasi → katalog → checkout → pembayaran terverifikasi → hak akses → member area → classroom/access page. Jalur tes: pendaftaran → jadwal → layanan → verifikasi hasil. Jalur mitra: affiliate → calon promotor → verifikasi resmi → role promotor; BM dan trainer melalui verifikasi tersendiri. Pengguna lama tidak perlu membuat akun baru.

## Identitas dan keamanan
User ID stabil; role dan scope cabang terpisah; entitlement produk terpisah dari role. BM hanya cabang yang ditugaskan; promotor hanya klien yang berwenang ditangani; trainer hanya peserta yang ditugaskan. Super admin dibatasi kewenangan dan audit. Account merge: bukti kepemilikan kedua identitas, preview konflik, persetujuan, transaksi atomik, audit, pencabutan sesi akun lama, rekonsiliasi komisi tanpa duplikasi, prosedur pemulihan. Jangan merge berdasarkan nama. Identitas eksternal unik per penyedia. Data tes pribadi tidak boleh tampil publik. Terapkan otorisasi server-side dan uji akses lintas cabang.

## Produk
Tes personal/couple/family, e-course, ebook, workshop, konsultasi, membership, produk digital/software, bundling, program promotor. Setiap produk: kategori, gambar, salespage, harga, aturan akses, status publikasi, aturan komisi. Materi draft tidak dipublikasikan tanpa review. Pembayaran dan webhook idempotent; akses hanya setelah kondisi pembayaran terpenuhi.

## Referensi desain
Screenshot Averion dan Darmutiara: katalog bergambar, member area, course player dengan sidebar, progres, checklist, diskusi, access page, affiliate. Arsip Darmutiara memuat pages/user/member-area.php, catalog.php, class-detail.php, material-view.php, embed-access.php, affiliate.php, reseller.php dan pages/public/checkout.php. Adaptasi pola UX, bukan salin kode PHP atau aset berlisensi. Audit source aktual sebelum implementasi.

## Gate rilis
Audit commit produksi dan schema; backup dan uji pemulihan; migrasi kompatibel; uji pembayaran, entitlement, merge, otorisasi, isolasi cabang, regresi; build; satu deployment gabungan bila aman; smoke test; catat hasil dan rollback. Jangan klaim selesai tanpa bukti. Tidak ada perubahan produksi dari dokumen ini.
