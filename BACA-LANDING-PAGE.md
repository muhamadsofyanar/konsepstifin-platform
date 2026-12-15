# Pembaruan landing page Konsep STIFIn

Paket berisi source lengkap dari ZIP pengguna. Letakkan isi folder utama di root repositori yang sama, periksa perbedaan terhadap main terkini sebelum merge. Gunakan konfigurasi Coolify dan variabel lingkungan sebelumnya. Tidak ada migrasi baru dalam perubahan ini. Verifikasi di staging sebelum produksi.

## Halaman yang perlu diperiksa

- Beranda, /tes-stifin, /jadi-promotor, /affiliate dan /sudah-tes mendapat penyesuaian teks atau tampilan.
- /belajar?tab=catalog menampilkan pilihan menurut jenis produk, harga, dan rincian.
- /produk/layanan/paketKeluarga mengambil periode dan jumlah peserta dari promo aktif. Pastikan skema cabang sesuai sebelum iklan. Periksa pula /produk/layanan/tesPersonal dan /produk/layanan/tesPasangan.
- /produk/[slug] memakai data masing-masing e-course, e-book, webinar, konsultasi dan paket kelas. Periksa gratis, berbayar, sudah dimiliki dan harga kosong. Uji pemesanan dengan akun staging.
- Periksa tindak lanjut lead dan referral. Tautan WhatsApp cabang tidak menggantikan formulir nasional.

## Isi yang disarankan untuk admin

Awali deskripsi dengan satu paragraf singkat hingga 260 karakter. Jelaskan siapa penggunanya dan apa yang akan diterima. Gunakan judul bagian di baris tersendiri berikut jika diperlukan.

Manfaat:
Tulis yang benar-benar disediakan dalam produk.

Untuk siapa:
Sebutkan kebutuhan peserta dan prasyarat.

Cara mengikuti:
Jelaskan akses, format, lokasi atau jadwal yang sudah pasti.

Pertanyaan umum:
Jawab pertanyaan paling sering masuk sebelum pemesanan.

## Verifikasi

Lihat docs/DEVELOPMENT-STATUS.md. Sampel hasil render lokal menggunakan data uji dan CSS build pada 360, 390, 768 dan 1366 piksel. Pengujian ini tidak mencakup transaksi, data produksi ataupun seluruh kombinasi konten admin.
