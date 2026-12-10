# Fokus P02–P03
Prioritas: landing page dan katalog, termasuk dependensi salespage/checkout yang menghambat perjalanan pelanggan. BM/trainer pending. Jangan publikasi produk draft.
Perubahan: hero dua jalur, CTA katalog, metadata, urutan katalog, reset filter, jumlah hasil, perbaikan loading navigasi riwayat.
Status: implementasi lokal, belum build atau uji browser. Uji wajib: pengunjung anonim, akun aktif, pencarian/filter/reset, produk gratis/berbayar, tautan produk, login kembali ke produk, pembayaran sandbox, akses setelah verifikasi, HP/desktop. Jangan klaim 100% sebelum semua kriteria lulus.

## Iterasi katalog 2
P02/P03: kategori kebutuhan memakai tema cover yang sudah ada (heuristik judul, bukan kategori database); pencarian multi-kata; harga kosong/invalid tidak dianggap gratis; kartu ringkas, CTA jelas, hasil lama disembunyikan saat loading/error. Harga nol layanan tetap konfirmasi. Tidak mengubah checkout/API atau publikasi draft. Uji helper: 8 assertions lulus; TSX transpile lulus. Build/browser belum diuji.

## Iterasi 3 — P02/P03
Navigasi Sudah Tes pada header/footer bersama; CTA bawah salespage menuju formulir akses produk, bukan riwayat pesanan sebelum membeli; tautan kembali ke katalog; copy login netral untuk produk gratis dan berbayar. Tidak mengubah transaksi server. Thumbnail, rekomendasi produk individual dan pengujian browser masih pending.

## Iterasi 4 — P02/P03
Salespage digital menampilkan maksimal tiga produk published terkait, mengutamakan tema dan jenis, mengecualikan produk aktif dan layanan. Tidak mengubah harga server, checkout, role atau migrasi. Jika katalog gagal, bagian rekomendasi tidak tampil. Helper TypeScript dikompilasi dan 3 assertions lulus; sintaks TSX lulus. Build Next.js, browser dan pembayaran belum diuji.

## Iterasi 5 — P03/P04
Checkout digital: konfirmasi pesanan/free access, petunjuk pembayaran resmi, tautan pembelian, pengunci submit sinkron, retry dengan key dan payload yang sama, harga invalid tidak dianggap gratis, input telepon, penjelasan akun tunggal. Tidak mengubah API, gateway, migrasi, atau role. Retry dengan data berbeda diblokir konservatif; pengguna perlu memeriksa pesanan dahulu. Proteksi lintas reload/tab tetap bergantung pada server dan belum diselesaikan. Build/browser/transaksi belum diuji.

## Iterasi 6 — P04/P05
Filter akses aktif/nonaktif, empty state filter, deduplikasi progres, sembunyikan data lama saat loading/error (akses, pesanan, sertifikat, tiket, notifikasi), fallback judul pesanan, akses belajar tetap tersedia saat data cabang gagal atau belum dipetakan. Tidak mengubah otorisasi server. Sintaks TSX lulus; build dan browser belum diuji.

## Iterasi 7 — P05
Classroom: pencarian judul/modul, pengelompokan modul, hasil kosong, reset pencarian, persentase progres, normalisasi ID wajib, fokus judul setelah render, invalidasi request dan reset data saat retry. Sintaks TSX lulus; build/browser belum diuji. Tidak mengubah otorisasi server.

## V8–V10
Cover titles, responsive actions, class referral copy and promotion search feedback. V10 acceptance checklist added; full build and runtime acceptance pending.
