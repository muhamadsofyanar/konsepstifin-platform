BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='25s';
LOCK TABLE learning_products, learning_lessons IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE outline_seed(slug text,product text,n int,mod text,title text,body text) ON COMMIT DROP;
INSERT INTO outline_seed VALUES ('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',1,'Dasar','Pengertian STIFIn','Apa yang perlu diamati ketika seorang peserta merasa hasil tesnya tidak sesuai pengalaman di sekolah?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang pengertian stifin.'),
('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',2,'Dasar','Tujuan penggunaan','Bagaimana tujuan penggunaan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat seorang peserta merasa hasil tesnya tidak sesuai pengalaman di sekolah.
2. Jelaskan kaitan antara “Pengertian STIFIn” dan “Tujuan penggunaan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',3,'Pendalaman','Istilah utama','Menguji asumsi tentang istilah utama

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika seorang peserta merasa hasil tesnya tidak sesuai pengalaman di sekolah.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',4,'Praktik','Lima mesin kecerdasan','Latihan kasus saat seorang peserta merasa hasil tesnya tidak sesuai pengalaman di sekolah

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Lima mesin kecerdasan”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa tabel istilah, contoh perilaku dan batas kesimpulan.'),
('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',5,'Praktik','Sembilan personaliti','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali tabel istilah, contoh perilaku dan batas kesimpulan.
2. Ajukan satu pertanyaan tentang “Sembilan personaliti” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',6,'Penerapan','Batas interpretasi','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Batas interpretasi” dapat diterapkan ketika seorang peserta merasa hasil tesnya tidak sesuai pengalaman di sekolah.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-fundamental-01','Mengenal Konsep STIFIn',7,'Evaluasi','Refleksi penggunaan','Hasil akhir berupa tabel istilah, contoh perilaku dan batas kesimpulan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Pengertian STIFIn”.
2. Lengkapi tabel istilah, contoh perilaku dan batas kesimpulan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',1,'Dasar','Peta lima mesin','Apa yang perlu diamati ketika lima anggota kelompok menyiapkan presentasi dengan cara berbeda?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang peta lima mesin.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',2,'Dasar','Sensing','Bagaimana sensing membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat lima anggota kelompok menyiapkan presentasi dengan cara berbeda.
2. Jelaskan kaitan antara “Peta lima mesin” dan “Sensing”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',3,'Pendalaman','Thinking','Menguji asumsi tentang thinking

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika lima anggota kelompok menyiapkan presentasi dengan cara berbeda.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',4,'Praktik','Intuiting','Latihan kasus saat lima anggota kelompok menyiapkan presentasi dengan cara berbeda

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Intuiting”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa perbandingan lima pendekatan tanpa peringkat.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',5,'Praktik','Feeling','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali perbandingan lima pendekatan tanpa peringkat.
2. Ajukan satu pertanyaan tentang “Feeling” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',6,'Penerapan','Insting','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Insting” dapat diterapkan ketika lima anggota kelompok menyiapkan presentasi dengan cara berbeda.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-fundamental-02','Mengenal 5 Mesin Kecerdasan',7,'Evaluasi','Perbandingan tanpa pelabelan','Hasil akhir berupa perbandingan lima pendekatan tanpa peringkat

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Peta lima mesin”.
2. Lengkapi perbandingan lima pendekatan tanpa peringkat dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',1,'Dasar','Pengantar personaliti','Apa yang perlu diamati ketika dua orang dengan kode serupa memilih cara belajar berbeda?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang pengantar personaliti.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',2,'Dasar','Si dan Se','Bagaimana si dan se membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat dua orang dengan kode serupa memilih cara belajar berbeda.
2. Jelaskan kaitan antara “Pengantar personaliti” dan “Si dan Se”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',3,'Pendalaman','Ti dan Te','Menguji asumsi tentang ti dan te

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika dua orang dengan kode serupa memilih cara belajar berbeda.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',4,'Praktik','Ii dan Ie','Latihan kasus saat dua orang dengan kode serupa memilih cara belajar berbeda

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Ii dan Ie”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa peta sembilan kode beserta pertanyaan klarifikasi.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',5,'Praktik','Fi dan Fe','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali peta sembilan kode beserta pertanyaan klarifikasi.
2. Ajukan satu pertanyaan tentang “Fi dan Fe” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',6,'Penerapan','In','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “In” dapat diterapkan ketika dua orang dengan kode serupa memilih cara belajar berbeda.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-fundamental-03','Mengenal 9 Personal Genetic',7,'Evaluasi','Refleksi perbedaan','Hasil akhir berupa peta sembilan kode beserta pertanyaan klarifikasi

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Pengantar personaliti”.
2. Lengkapi peta sembilan kode beserta pertanyaan klarifikasi dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',1,'Dasar','Membaca laporan','Apa yang perlu diamati ketika peserta ingin memilih jurusan hanya dari satu hasil tes?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang membaca laporan.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',2,'Dasar','Istilah hasil','Bagaimana istilah hasil membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat peserta ingin memilih jurusan hanya dari satu hasil tes.
2. Jelaskan kaitan antara “Membaca laporan” dan “Istilah hasil”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',3,'Pendalaman','Pertanyaan untuk promotor','Menguji asumsi tentang pertanyaan untuk promotor

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika peserta ingin memilih jurusan hanya dari satu hasil tes.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',4,'Praktik','Observasi kebiasaan','Latihan kasus saat peserta ingin memilih jurusan hanya dari satu hasil tes

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi kebiasaan”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa daftar informasi tambahan untuk memilih jurusan.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',5,'Praktik','Batas kesimpulan','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali daftar informasi tambahan untuk memilih jurusan.
2. Ajukan satu pertanyaan tentang “Batas kesimpulan” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',6,'Penerapan','Rencana pengembangan','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Rencana pengembangan” dapat diterapkan ketika peserta ingin memilih jurusan hanya dari satu hasil tes.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-fundamental-04','Memahami Hasil Tes STIFIn',7,'Evaluasi','Evaluasi','Hasil akhir berupa daftar informasi tambahan untuk memilih jurusan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Membaca laporan”.
2. Lengkapi daftar informasi tambahan untuk memilih jurusan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-05','Mengenal Sensing',1,'Dasar','Istilah Sensing dalam STIFIn','Apa yang perlu diamati ketika peserta mencoba merakit model setelah melihat demonstrasi?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah sensing dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-05','Mengenal Sensing',2,'Dasar','Posisi Sensing dalam kerangka STIFIn','Bagaimana posisi sensing dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat peserta mencoba merakit model setelah melihat demonstrasi.
2. Jelaskan kaitan antara “Istilah Sensing dalam STIFIn” dan “Posisi Sensing dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-05','Mengenal Sensing',3,'Pendalaman','Pertanyaan tentang hasil Sensing','Menguji asumsi tentang pertanyaan tentang hasil sensing

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika peserta mencoba merakit model setelah melihat demonstrasi.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-05','Mengenal Sensing',4,'Praktik','Observasi belajar terkait Sensing','Latihan kasus saat peserta mencoba merakit model setelah melihat demonstrasi

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Sensing”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa perbandingan ketepatan dua kali percobaan.'),
('edukasi-v012-personal-05','Mengenal Sensing',5,'Praktik','Komunikasi dan refleksi Sensing','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali perbandingan ketepatan dua kali percobaan.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Sensing” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-05','Mengenal Sensing',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Sensing','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Sensing” dapat diterapkan ketika peserta mencoba merakit model setelah melihat demonstrasi.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-05','Mengenal Sensing',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Sensing','Hasil akhir berupa perbandingan ketepatan dua kali percobaan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Sensing dalam STIFIn”.
2. Lengkapi perbandingan ketepatan dua kali percobaan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-06','Mengenal Thinking',1,'Dasar','Istilah Thinking dalam STIFIn','Apa yang perlu diamati ketika tim perlu memilih pemasok dari tiga penawaran?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah thinking dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-06','Mengenal Thinking',2,'Dasar','Posisi Thinking dalam kerangka STIFIn','Bagaimana posisi thinking dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat tim perlu memilih pemasok dari tiga penawaran.
2. Jelaskan kaitan antara “Istilah Thinking dalam STIFIn” dan “Posisi Thinking dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-06','Mengenal Thinking',3,'Pendalaman','Pertanyaan tentang hasil Thinking','Menguji asumsi tentang pertanyaan tentang hasil thinking

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika tim perlu memilih pemasok dari tiga penawaran.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-06','Mengenal Thinking',4,'Praktik','Observasi belajar terkait Thinking','Latihan kasus saat tim perlu memilih pemasok dari tiga penawaran

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Thinking”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa matriks kriteria, bukti dan keputusan.'),
('edukasi-v012-personal-06','Mengenal Thinking',5,'Praktik','Komunikasi dan refleksi Thinking','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali matriks kriteria, bukti dan keputusan.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Thinking” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-06','Mengenal Thinking',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Thinking','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Thinking” dapat diterapkan ketika tim perlu memilih pemasok dari tiga penawaran.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-06','Mengenal Thinking',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Thinking','Hasil akhir berupa matriks kriteria, bukti dan keputusan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Thinking dalam STIFIn”.
2. Lengkapi matriks kriteria, bukti dan keputusan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-07','Mengenal Intuiting',1,'Dasar','Istilah Intuiting dalam STIFIn','Apa yang perlu diamati ketika panitia perlu ide acara saat lokasi berubah?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah intuiting dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-07','Mengenal Intuiting',2,'Dasar','Posisi Intuiting dalam kerangka STIFIn','Bagaimana posisi intuiting dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat panitia perlu ide acara saat lokasi berubah.
2. Jelaskan kaitan antara “Istilah Intuiting dalam STIFIn” dan “Posisi Intuiting dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-07','Mengenal Intuiting',3,'Pendalaman','Pertanyaan tentang hasil Intuiting','Menguji asumsi tentang pertanyaan tentang hasil intuiting

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika panitia perlu ide acara saat lokasi berubah.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-07','Mengenal Intuiting',4,'Praktik','Observasi belajar terkait Intuiting','Latihan kasus saat panitia perlu ide acara saat lokasi berubah

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Intuiting”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa sketsa dua konsep beserta kendalanya.'),
('edukasi-v012-personal-07','Mengenal Intuiting',5,'Praktik','Komunikasi dan refleksi Intuiting','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali sketsa dua konsep beserta kendalanya.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Intuiting” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-07','Mengenal Intuiting',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Intuiting','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Intuiting” dapat diterapkan ketika panitia perlu ide acara saat lokasi berubah.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-07','Mengenal Intuiting',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Intuiting','Hasil akhir berupa sketsa dua konsep beserta kendalanya

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Intuiting dalam STIFIn”.
2. Lengkapi sketsa dua konsep beserta kendalanya dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-08','Mengenal Feeling',1,'Dasar','Istilah Feeling dalam STIFIn','Apa yang perlu diamati ketika rekan tampak diam setelah menerima masukan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah feeling dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-08','Mengenal Feeling',2,'Dasar','Posisi Feeling dalam kerangka STIFIn','Bagaimana posisi feeling dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat rekan tampak diam setelah menerima masukan.
2. Jelaskan kaitan antara “Istilah Feeling dalam STIFIn” dan “Posisi Feeling dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-08','Mengenal Feeling',3,'Pendalaman','Pertanyaan tentang hasil Feeling','Menguji asumsi tentang pertanyaan tentang hasil feeling

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika rekan tampak diam setelah menerima masukan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-08','Mengenal Feeling',4,'Praktik','Observasi belajar terkait Feeling','Latihan kasus saat rekan tampak diam setelah menerima masukan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Feeling”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa catatan pertanyaan dan jawaban yang sudah dikonfirmasi.'),
('edukasi-v012-personal-08','Mengenal Feeling',5,'Praktik','Komunikasi dan refleksi Feeling','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali catatan pertanyaan dan jawaban yang sudah dikonfirmasi.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Feeling” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-08','Mengenal Feeling',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Feeling','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Feeling” dapat diterapkan ketika rekan tampak diam setelah menerima masukan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-08','Mengenal Feeling',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Feeling','Hasil akhir berupa catatan pertanyaan dan jawaban yang sudah dikonfirmasi

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Feeling dalam STIFIn”.
2. Lengkapi catatan pertanyaan dan jawaban yang sudah dikonfirmasi dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-09','Mengenal Insting',1,'Dasar','Istilah Insting dalam STIFIn','Apa yang perlu diamati ketika jadwal kegiatan berubah menjelang pembukaan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah insting dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-09','Mengenal Insting',2,'Dasar','Posisi Insting dalam kerangka STIFIn','Bagaimana posisi insting dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat jadwal kegiatan berubah menjelang pembukaan.
2. Jelaskan kaitan antara “Istilah Insting dalam STIFIn” dan “Posisi Insting dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-09','Mengenal Insting',3,'Pendalaman','Pertanyaan tentang hasil Insting','Menguji asumsi tentang pertanyaan tentang hasil insting

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika jadwal kegiatan berubah menjelang pembukaan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-09','Mengenal Insting',4,'Praktik','Observasi belajar terkait Insting','Latihan kasus saat jadwal kegiatan berubah menjelang pembukaan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Insting”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa urutan tindakan dan alasan prioritas.'),
('edukasi-v012-personal-09','Mengenal Insting',5,'Praktik','Komunikasi dan refleksi Insting','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali urutan tindakan dan alasan prioritas.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Insting” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-09','Mengenal Insting',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Insting','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Insting” dapat diterapkan ketika jadwal kegiatan berubah menjelang pembukaan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-09','Mengenal Insting',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Insting','Hasil akhir berupa urutan tindakan dan alasan prioritas

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Insting dalam STIFIn”.
2. Lengkapi urutan tindakan dan alasan prioritas dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-10','Mengenal Si',1,'Dasar','Istilah Si dalam STIFIn','Apa yang perlu diamati ketika pelajar menyusun kartu kosakata lalu menguji ingatannya?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah si dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-10','Mengenal Si',2,'Dasar','Posisi Si dalam kerangka STIFIn','Bagaimana posisi si dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pelajar menyusun kartu kosakata lalu menguji ingatannya.
2. Jelaskan kaitan antara “Istilah Si dalam STIFIn” dan “Posisi Si dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-10','Mengenal Si',3,'Pendalaman','Pertanyaan tentang hasil Si','Menguji asumsi tentang pertanyaan tentang hasil si

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pelajar menyusun kartu kosakata lalu menguji ingatannya.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-10','Mengenal Si',4,'Praktik','Observasi belajar terkait Si','Latihan kasus saat pelajar menyusun kartu kosakata lalu menguji ingatannya

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Si”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa rekap kata yang diingat tanpa bantuan.'),
('edukasi-v012-personal-10','Mengenal Si',5,'Praktik','Komunikasi dan refleksi Si','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali rekap kata yang diingat tanpa bantuan.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Si” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-10','Mengenal Si',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Si','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Si” dapat diterapkan ketika pelajar menyusun kartu kosakata lalu menguji ingatannya.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-10','Mengenal Si',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Si','Hasil akhir berupa rekap kata yang diingat tanpa bantuan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Si dalam STIFIn”.
2. Lengkapi rekap kata yang diingat tanpa bantuan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-11','Mengenal Se',1,'Dasar','Istilah Se dalam STIFIn','Apa yang perlu diamati ketika peserta memperagakan cara mengemas barang kepada teman?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah se dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-11','Mengenal Se',2,'Dasar','Posisi Se dalam kerangka STIFIn','Bagaimana posisi se dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat peserta memperagakan cara mengemas barang kepada teman.
2. Jelaskan kaitan antara “Istilah Se dalam STIFIn” dan “Posisi Se dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-11','Mengenal Se',3,'Pendalaman','Pertanyaan tentang hasil Se','Menguji asumsi tentang pertanyaan tentang hasil se

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika peserta memperagakan cara mengemas barang kepada teman.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-11','Mengenal Se',4,'Praktik','Observasi belajar terkait Se','Latihan kasus saat peserta memperagakan cara mengemas barang kepada teman

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Se”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa daftar langkah yang sulit ditiru.'),
('edukasi-v012-personal-11','Mengenal Se',5,'Praktik','Komunikasi dan refleksi Se','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali daftar langkah yang sulit ditiru.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Se” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-11','Mengenal Se',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Se','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Se” dapat diterapkan ketika peserta memperagakan cara mengemas barang kepada teman.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-11','Mengenal Se',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Se','Hasil akhir berupa daftar langkah yang sulit ditiru

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Se dalam STIFIn”.
2. Lengkapi daftar langkah yang sulit ditiru dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-12','Mengenal Ti',1,'Dasar','Istilah Ti dalam STIFIn','Apa yang perlu diamati ketika analis menemukan dua penyebab selisih stok?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah ti dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-12','Mengenal Ti',2,'Dasar','Posisi Ti dalam kerangka STIFIn','Bagaimana posisi ti dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat analis menemukan dua penyebab selisih stok.
2. Jelaskan kaitan antara “Istilah Ti dalam STIFIn” dan “Posisi Ti dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-12','Mengenal Ti',3,'Pendalaman','Pertanyaan tentang hasil Ti','Menguji asumsi tentang pertanyaan tentang hasil ti

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika analis menemukan dua penyebab selisih stok.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-12','Mengenal Ti',4,'Praktik','Observasi belajar terkait Ti','Latihan kasus saat analis menemukan dua penyebab selisih stok

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Ti”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa peta dugaan dan bukti pendukung.'),
('edukasi-v012-personal-12','Mengenal Ti',5,'Praktik','Komunikasi dan refleksi Ti','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali peta dugaan dan bukti pendukung.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Ti” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-12','Mengenal Ti',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Ti','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Ti” dapat diterapkan ketika analis menemukan dua penyebab selisih stok.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-12','Mengenal Ti',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Ti','Hasil akhir berupa peta dugaan dan bukti pendukung

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Ti dalam STIFIn”.
2. Lengkapi peta dugaan dan bukti pendukung dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-13','Mengenal Te',1,'Dasar','Istilah Te dalam STIFIn','Apa yang perlu diamati ketika koordinator perlu menyamakan cara memeriksa pesanan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah te dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-13','Mengenal Te',2,'Dasar','Posisi Te dalam kerangka STIFIn','Bagaimana posisi te dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat koordinator perlu menyamakan cara memeriksa pesanan.
2. Jelaskan kaitan antara “Istilah Te dalam STIFIn” dan “Posisi Te dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-13','Mengenal Te',3,'Pendalaman','Pertanyaan tentang hasil Te','Menguji asumsi tentang pertanyaan tentang hasil te

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika koordinator perlu menyamakan cara memeriksa pesanan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-13','Mengenal Te',4,'Praktik','Observasi belajar terkait Te','Latihan kasus saat koordinator perlu menyamakan cara memeriksa pesanan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Te”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa daftar periksa mutu yang dapat diuji.'),
('edukasi-v012-personal-13','Mengenal Te',5,'Praktik','Komunikasi dan refleksi Te','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali daftar periksa mutu yang dapat diuji.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Te” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-13','Mengenal Te',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Te','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Te” dapat diterapkan ketika koordinator perlu menyamakan cara memeriksa pesanan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-13','Mengenal Te',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Te','Hasil akhir berupa daftar periksa mutu yang dapat diuji

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Te dalam STIFIn”.
2. Lengkapi daftar periksa mutu yang dapat diuji dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-14','Mengenal Ii',1,'Dasar','Istilah Ii dalam STIFIn','Apa yang perlu diamati ketika penulis mengembangkan satu ide menjadi alur cerita?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah ii dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-14','Mengenal Ii',2,'Dasar','Posisi Ii dalam kerangka STIFIn','Bagaimana posisi ii dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat penulis mengembangkan satu ide menjadi alur cerita.
2. Jelaskan kaitan antara “Istilah Ii dalam STIFIn” dan “Posisi Ii dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-14','Mengenal Ii',3,'Pendalaman','Pertanyaan tentang hasil Ii','Menguji asumsi tentang pertanyaan tentang hasil ii

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika penulis mengembangkan satu ide menjadi alur cerita.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-14','Mengenal Ii',4,'Praktik','Observasi belajar terkait Ii','Latihan kasus saat penulis mengembangkan satu ide menjadi alur cerita

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Ii”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa sketsa alur dan pilihan revisi.'),
('edukasi-v012-personal-14','Mengenal Ii',5,'Praktik','Komunikasi dan refleksi Ii','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali sketsa alur dan pilihan revisi.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Ii” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-14','Mengenal Ii',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Ii','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Ii” dapat diterapkan ketika penulis mengembangkan satu ide menjadi alur cerita.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-14','Mengenal Ii',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Ii','Hasil akhir berupa sketsa alur dan pilihan revisi

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Ii dalam STIFIn”.
2. Lengkapi sketsa alur dan pilihan revisi dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-15','Mengenal Ie',1,'Dasar','Istilah Ie dalam STIFIn','Apa yang perlu diamati ketika kelompok mengusulkan banyak cara memperbaiki antrean?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah ie dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-15','Mengenal Ie',2,'Dasar','Posisi Ie dalam kerangka STIFIn','Bagaimana posisi ie dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat kelompok mengusulkan banyak cara memperbaiki antrean.
2. Jelaskan kaitan antara “Istilah Ie dalam STIFIn” dan “Posisi Ie dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-15','Mengenal Ie',3,'Pendalaman','Pertanyaan tentang hasil Ie','Menguji asumsi tentang pertanyaan tentang hasil ie

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika kelompok mengusulkan banyak cara memperbaiki antrean.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-15','Mengenal Ie',4,'Praktik','Observasi belajar terkait Ie','Latihan kasus saat kelompok mengusulkan banyak cara memperbaiki antrean

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Ie”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa dua rancangan yang siap diuji.'),
('edukasi-v012-personal-15','Mengenal Ie',5,'Praktik','Komunikasi dan refleksi Ie','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali dua rancangan yang siap diuji.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Ie” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-15','Mengenal Ie',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Ie','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Ie” dapat diterapkan ketika kelompok mengusulkan banyak cara memperbaiki antrean.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-15','Mengenal Ie',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Ie','Hasil akhir berupa dua rancangan yang siap diuji

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Ie dalam STIFIn”.
2. Lengkapi dua rancangan yang siap diuji dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-16','Mengenal Fi',1,'Dasar','Istilah Fi dalam STIFIn','Apa yang perlu diamati ketika pelajar ragu menerima tanggung jawab organisasi?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah fi dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-16','Mengenal Fi',2,'Dasar','Posisi Fi dalam kerangka STIFIn','Bagaimana posisi fi dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pelajar ragu menerima tanggung jawab organisasi.
2. Jelaskan kaitan antara “Istilah Fi dalam STIFIn” dan “Posisi Fi dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-16','Mengenal Fi',3,'Pendalaman','Pertanyaan tentang hasil Fi','Menguji asumsi tentang pertanyaan tentang hasil fi

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pelajar ragu menerima tanggung jawab organisasi.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-16','Mengenal Fi',4,'Praktik','Observasi belajar terkait Fi','Latihan kasus saat pelajar ragu menerima tanggung jawab organisasi

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Fi”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa catatan nilai, pilihan dan konsekuensi.'),
('edukasi-v012-personal-16','Mengenal Fi',5,'Praktik','Komunikasi dan refleksi Fi','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali catatan nilai, pilihan dan konsekuensi.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Fi” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-16','Mengenal Fi',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Fi','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Fi” dapat diterapkan ketika pelajar ragu menerima tanggung jawab organisasi.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-16','Mengenal Fi',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Fi','Hasil akhir berupa catatan nilai, pilihan dan konsekuensi

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Fi dalam STIFIn”.
2. Lengkapi catatan nilai, pilihan dan konsekuensi dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-17','Mengenal Fe',1,'Dasar','Istilah Fe dalam STIFIn','Apa yang perlu diamati ketika fasilitator menghadapi anggota yang jarang bicara?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah fe dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-17','Mengenal Fe',2,'Dasar','Posisi Fe dalam kerangka STIFIn','Bagaimana posisi fe dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat fasilitator menghadapi anggota yang jarang bicara.
2. Jelaskan kaitan antara “Istilah Fe dalam STIFIn” dan “Posisi Fe dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-17','Mengenal Fe',3,'Pendalaman','Pertanyaan tentang hasil Fe','Menguji asumsi tentang pertanyaan tentang hasil fe

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika fasilitator menghadapi anggota yang jarang bicara.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-17','Mengenal Fe',4,'Praktik','Observasi belajar terkait Fe','Latihan kasus saat fasilitator menghadapi anggota yang jarang bicara

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait Fe”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa rangkuman kebutuhan yang disepakati.'),
('edukasi-v012-personal-17','Mengenal Fe',5,'Praktik','Komunikasi dan refleksi Fe','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali rangkuman kebutuhan yang disepakati.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi Fe” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-17','Mengenal Fe',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan Fe','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan Fe” dapat diterapkan ketika fasilitator menghadapi anggota yang jarang bicara.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-17','Mengenal Fe',7,'Evaluasi','Rencana pengembangan dan batas interpretasi Fe','Hasil akhir berupa rangkuman kebutuhan yang disepakati

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah Fe dalam STIFIn”.
2. Lengkapi rangkuman kebutuhan yang disepakati dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-personal-18','Mengenal In',1,'Dasar','Istilah In dalam STIFIn','Apa yang perlu diamati ketika relawan berpindah dari meja registrasi ke ruang acara?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang istilah in dalam stifin.
Gunakan profil sebagai bahan diskusi. Periksa cara belajar melalui percobaan langsung.'),
('edukasi-v012-personal-18','Mengenal In',2,'Dasar','Posisi In dalam kerangka STIFIn','Bagaimana posisi in dalam kerangka stifin membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat relawan berpindah dari meja registrasi ke ruang acara.
2. Jelaskan kaitan antara “Istilah In dalam STIFIn” dan “Posisi In dalam kerangka STIFIn”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-personal-18','Mengenal In',3,'Pendalaman','Pertanyaan tentang hasil In','Menguji asumsi tentang pertanyaan tentang hasil in

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika relawan berpindah dari meja registrasi ke ruang acara.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-personal-18','Mengenal In',4,'Praktik','Observasi belajar terkait In','Latihan kasus saat relawan berpindah dari meja registrasi ke ruang acara

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Observasi belajar terkait In”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa catatan transisi tugas dan informasi yang terlewat.'),
('edukasi-v012-personal-18','Mengenal In',5,'Praktik','Komunikasi dan refleksi In','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali catatan transisi tugas dan informasi yang terlewat.
2. Ajukan satu pertanyaan tentang “Komunikasi dan refleksi In” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-personal-18','Mengenal In',6,'Penerapan','Eksplorasi aktivitas dan pekerjaan In','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksplorasi aktivitas dan pekerjaan In” dapat diterapkan ketika relawan berpindah dari meja registrasi ke ruang acara.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-personal-18','Mengenal In',7,'Evaluasi','Rencana pengembangan dan batas interpretasi In','Hasil akhir berupa catatan transisi tugas dan informasi yang terlewat

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Istilah In dalam STIFIn”.
2. Lengkapi catatan transisi tugas dan informasi yang terlewat dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',1,'Dasar','Observasi anak','Apa yang perlu diamati ketika anak betah menyusun balok tetapi cepat berhenti saat menggambar?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang observasi anak.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',2,'Dasar','Minat sehari-hari','Bagaimana minat sehari-hari membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat anak betah menyusun balok tetapi cepat berhenti saat menggambar.
2. Jelaskan kaitan antara “Observasi anak” dan “Minat sehari-hari”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',3,'Pendalaman','Kekuatan dan kebutuhan','Menguji asumsi tentang kekuatan dan kebutuhan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika anak betah menyusun balok tetapi cepat berhenti saat menggambar.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',4,'Praktik','Lingkungan belajar','Latihan kasus saat anak betah menyusun balok tetapi cepat berhenti saat menggambar

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Lingkungan belajar”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa jurnal aktivitas pilihan anak selama sepekan.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',5,'Praktik','Percakapan dengan anak','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali jurnal aktivitas pilihan anak selama sepekan.
2. Ajukan satu pertanyaan tentang “Percakapan dengan anak” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',6,'Penerapan','Eksperimen aktivitas','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Eksperimen aktivitas” dapat diterapkan ketika anak betah menyusun balok tetapi cepat berhenti saat menggambar.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-parenting-19','Mengenal Potensi Anak',7,'Evaluasi','Evaluasi bersama','Hasil akhir berupa jurnal aktivitas pilihan anak selama sepekan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Observasi anak”.
2. Lengkapi jurnal aktivitas pilihan anak selama sepekan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',1,'Dasar','Pemetaan hambatan','Apa yang perlu diamati ketika anak lancar membaca tetapi kesulitan menceritakan isi bacaan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang pemetaan hambatan.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',2,'Dasar','Tujuan belajar','Bagaimana tujuan belajar membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat anak lancar membaca tetapi kesulitan menceritakan isi bacaan.
2. Jelaskan kaitan antara “Pemetaan hambatan” dan “Tujuan belajar”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',3,'Pendalaman','Latihan mengingat','Menguji asumsi tentang latihan mengingat

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika anak lancar membaca tetapi kesulitan menceritakan isi bacaan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',4,'Praktik','Latihan memahami','Latihan kasus saat anak lancar membaca tetapi kesulitan menceritakan isi bacaan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Latihan memahami”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa perbandingan latihan membaca ulang dan bercerita.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',5,'Praktik','Jadwal dan jeda','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali perbandingan latihan membaca ulang dan bercerita.
2. Ajukan satu pertanyaan tentang “Jadwal dan jeda” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',6,'Penerapan','Umpan balik','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Umpan balik” dapat diterapkan ketika anak lancar membaca tetapi kesulitan menceritakan isi bacaan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-parenting-20','Strategi Belajar Anak',7,'Evaluasi','Evaluasi strategi','Hasil akhir berupa perbandingan latihan membaca ulang dan bercerita

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Pemetaan hambatan”.
2. Lengkapi perbandingan latihan membaca ulang dan bercerita dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',1,'Dasar','Mendengar anak','Apa yang perlu diamati ketika anak menunda pekerjaan rumah sepulang sekolah?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang mendengar anak.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',2,'Dasar','Pertanyaan terbuka','Bagaimana pertanyaan terbuka membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat anak menunda pekerjaan rumah sepulang sekolah.
2. Jelaskan kaitan antara “Mendengar anak” dan “Pertanyaan terbuka”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',3,'Pendalaman','Validasi perasaan','Menguji asumsi tentang validasi perasaan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika anak menunda pekerjaan rumah sepulang sekolah.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',4,'Praktik','Instruksi jelas','Latihan kasus saat anak menunda pekerjaan rumah sepulang sekolah

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Instruksi jelas”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa contoh dialog yang berakhir dengan kesepakatan.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',5,'Praktik','Batas yang konsisten','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali contoh dialog yang berakhir dengan kesepakatan.
2. Ajukan satu pertanyaan tentang “Batas yang konsisten” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',6,'Penerapan','Percakapan sulit','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Percakapan sulit” dapat diterapkan ketika anak menunda pekerjaan rumah sepulang sekolah.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-parenting-21','Komunikasi Orang Tua dan Anak',7,'Evaluasi','Evaluasi komunikasi','Hasil akhir berupa contoh dialog yang berakhir dengan kesepakatan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Mendengar anak”.
2. Lengkapi contoh dialog yang berakhir dengan kesepakatan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',1,'Dasar','Memilih kebiasaan','Apa yang perlu diamati ketika tas sekolah sering belum siap pada pagi hari?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang memilih kebiasaan.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',2,'Dasar','Pemicu kegiatan','Bagaimana pemicu kegiatan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat tas sekolah sering belum siap pada pagi hari.
2. Jelaskan kaitan antara “Memilih kebiasaan” dan “Pemicu kegiatan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',3,'Pendalaman','Target kecil','Menguji asumsi tentang target kecil

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika tas sekolah sering belum siap pada pagi hari.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',4,'Praktik','Lingkungan pendukung','Latihan kasus saat tas sekolah sering belum siap pada pagi hari

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Lingkungan pendukung”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa kartu rutinitas menyiapkan tas setelah makan malam.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',5,'Praktik','Teladan orang tua','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali kartu rutinitas menyiapkan tas setelah makan malam.
2. Ajukan satu pertanyaan tentang “Teladan orang tua” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',6,'Penerapan','Pemantauan','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Pemantauan” dapat diterapkan ketika tas sekolah sering belum siap pada pagi hari.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-parenting-22','Membangun Kebiasaan Anak',7,'Evaluasi','Evaluasi pekanan','Hasil akhir berupa kartu rutinitas menyiapkan tas setelah makan malam

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Memilih kebiasaan”.
2. Lengkapi kartu rutinitas menyiapkan tas setelah makan malam dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',1,'Dasar','Target hafalan','Apa yang perlu diamati ketika anak hafal ayat baru tetapi sering lupa bagian sebelumnya?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang target hafalan.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',2,'Dasar','Tahsin sebelum hafalan','Bagaimana tahsin sebelum hafalan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat anak hafal ayat baru tetapi sering lupa bagian sebelumnya.
2. Jelaskan kaitan antara “Target hafalan” dan “Tahsin sebelum hafalan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',3,'Pendalaman','Pembagian ayat','Menguji asumsi tentang pembagian ayat

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika anak hafal ayat baru tetapi sering lupa bagian sebelumnya.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',4,'Praktik','Pengulangan','Latihan kasus saat anak hafal ayat baru tetapi sering lupa bagian sebelumnya

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Pengulangan”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa jadwal setoran dan murajaah bersama pengajar.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',5,'Praktik','Murajaah','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali jadwal setoran dan murajaah bersama pengajar.
2. Ajukan satu pertanyaan tentang “Murajaah” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',6,'Penerapan','Pendampingan tanpa tekanan','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Pendampingan tanpa tekanan” dapat diterapkan ketika anak hafal ayat baru tetapi sering lupa bagian sebelumnya.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-parenting-23','Mendampingi Anak Menghafal Al-Qur’an',7,'Evaluasi','Evaluasi hafalan','Hasil akhir berupa jadwal setoran dan murajaah bersama pengajar

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Target hafalan”.
2. Lengkapi jadwal setoran dan murajaah bersama pengajar dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',1,'Dasar','Peta minat','Apa yang perlu diamati ketika anak berganti kegiatan dari musik ke olahraga?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang peta minat.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',2,'Dasar','Observasi keterampilan','Bagaimana observasi keterampilan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat anak berganti kegiatan dari musik ke olahraga.
2. Jelaskan kaitan antara “Peta minat” dan “Observasi keterampilan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',3,'Pendalaman','Eksplorasi kegiatan','Menguji asumsi tentang eksplorasi kegiatan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika anak berganti kegiatan dari musik ke olahraga.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',4,'Praktik','Catatan pengalaman','Latihan kasus saat anak berganti kegiatan dari musik ke olahraga

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Catatan pengalaman”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa portofolio dua percobaan yang dipilih anak.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',5,'Praktik','Umpan balik','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali portofolio dua percobaan yang dipilih anak.
2. Ajukan satu pertanyaan tentang “Umpan balik” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',6,'Penerapan','Pilihan eksperimen','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Pilihan eksperimen” dapat diterapkan ketika anak berganti kegiatan dari musik ke olahraga.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-parenting-24','Eksplorasi Minat dan Bakat',7,'Evaluasi','Evaluasi minat','Hasil akhir berupa portofolio dua percobaan yang dipilih anak

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Peta minat”.
2. Lengkapi portofolio dua percobaan yang dipilih anak dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',1,'Dasar','Mengenal kebiasaan pasangan','Apa yang perlu diamati ketika satu pasangan ingin berbincang sepulang kerja sementara yang lain perlu jeda?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang mengenal kebiasaan pasangan.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',2,'Dasar','Harapan masing-masing','Bagaimana harapan masing-masing membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat satu pasangan ingin berbincang sepulang kerja sementara yang lain perlu jeda.
2. Jelaskan kaitan antara “Mengenal kebiasaan pasangan” dan “Harapan masing-masing”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',3,'Pendalaman','Perbedaan kebutuhan','Menguji asumsi tentang perbedaan kebutuhan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika satu pasangan ingin berbincang sepulang kerja sementara yang lain perlu jeda.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',4,'Praktik','Pembagian peran','Latihan kasus saat satu pasangan ingin berbincang sepulang kerja sementara yang lain perlu jeda

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Pembagian peran”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa kesepakatan waktu istirahat dan berbincang.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',5,'Praktik','Percakapan terbuka','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali kesepakatan waktu istirahat dan berbincang.
2. Ajukan satu pertanyaan tentang “Percakapan terbuka” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',6,'Penerapan','Kesepakatan','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Kesepakatan” dapat diterapkan ketika satu pasangan ingin berbincang sepulang kerja sementara yang lain perlu jeda.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-couple-25','Mengenal Karakter Pasangan',7,'Evaluasi','Refleksi','Hasil akhir berupa kesepakatan waktu istirahat dan berbincang

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Mengenal kebiasaan pasangan”.
2. Lengkapi kesepakatan waktu istirahat dan berbincang dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',1,'Dasar','Mendengar aktif','Apa yang perlu diamati ketika pembagian pekerjaan rumah terasa tidak seimbang?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang mendengar aktif.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',2,'Dasar','Menyampaikan kebutuhan','Bagaimana menyampaikan kebutuhan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pembagian pekerjaan rumah terasa tidak seimbang.
2. Jelaskan kaitan antara “Mendengar aktif” dan “Menyampaikan kebutuhan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',3,'Pendalaman','Memilih waktu','Menguji asumsi tentang memilih waktu

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pembagian pekerjaan rumah terasa tidak seimbang.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',4,'Praktik','Menghindari tuduhan','Latihan kasus saat pembagian pekerjaan rumah terasa tidak seimbang

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Menghindari tuduhan”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa dialog dengan permintaan yang spesifik.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',5,'Praktik','Menyusun kesepakatan','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali dialog dengan permintaan yang spesifik.
2. Ajukan satu pertanyaan tentang “Menyusun kesepakatan” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',6,'Penerapan','Latihan dialog','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Latihan dialog” dapat diterapkan ketika pembagian pekerjaan rumah terasa tidak seimbang.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-couple-26','Komunikasi Suami Istri',7,'Evaluasi','Evaluasi','Hasil akhir berupa dialog dengan permintaan yang spesifik

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Mendengar aktif”.
2. Lengkapi dialog dengan permintaan yang spesifik dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',1,'Dasar','Mengenali pemicu','Apa yang perlu diamati ketika perbedaan rencana akhir pekan memicu percakapan yang memanas?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang mengenali pemicu.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',2,'Dasar','Menjaga keamanan','Bagaimana menjaga keamanan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat perbedaan rencana akhir pekan memicu percakapan yang memanas.
2. Jelaskan kaitan antara “Mengenali pemicu” dan “Menjaga keamanan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.
Jika muncul ancaman atau kekerasan, utamakan keselamatan dan cari bantuan tepercaya.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',3,'Pendalaman','Jeda konflik','Menguji asumsi tentang jeda konflik

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika perbedaan rencana akhir pekan memicu percakapan yang memanas.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',4,'Praktik','Memisahkan fakta dan tafsir','Latihan kasus saat perbedaan rencana akhir pekan memicu percakapan yang memanas

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Memisahkan fakta dan tafsir”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa rencana jeda dan syarat aman untuk melanjutkan.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',5,'Praktik','Mencari solusi','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali rencana jeda dan syarat aman untuk melanjutkan.
2. Ajukan satu pertanyaan tentang “Mencari solusi” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',6,'Penerapan','Bantuan profesional','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Bantuan profesional” dapat diterapkan ketika perbedaan rencana akhir pekan memicu percakapan yang memanas.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-couple-27','Mengelola Konflik Rumah Tangga',7,'Evaluasi','Evaluasi kesepakatan','Hasil akhir berupa rencana jeda dan syarat aman untuk melanjutkan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Mengenali pemicu”.
2. Lengkapi rencana jeda dan syarat aman untuk melanjutkan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',1,'Dasar','Tujuan keluarga','Apa yang perlu diamati ketika jadwal sekolah dan pekerjaan orang tua sering bertabrakan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang tujuan keluarga.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',2,'Dasar','Pembagian tanggung jawab','Bagaimana pembagian tanggung jawab membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat jadwal sekolah dan pekerjaan orang tua sering bertabrakan.
2. Jelaskan kaitan antara “Tujuan keluarga” dan “Pembagian tanggung jawab”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',3,'Pendalaman','Anggaran','Menguji asumsi tentang anggaran

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika jadwal sekolah dan pekerjaan orang tua sering bertabrakan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',4,'Praktik','Jadwal bersama','Latihan kasus saat jadwal sekolah dan pekerjaan orang tua sering bertabrakan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Jadwal bersama”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa kalender keluarga dengan penanggung jawab cadangan.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',5,'Praktik','Dukungan belajar','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali kalender keluarga dengan penanggung jawab cadangan.
2. Ajukan satu pertanyaan tentang “Dukungan belajar” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',6,'Penerapan','Rapat keluarga','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Rapat keluarga” dapat diterapkan ketika jadwal sekolah dan pekerjaan orang tua sering bertabrakan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-couple-28','Membangun Keluarga Produktif',7,'Evaluasi','Evaluasi','Hasil akhir berupa kalender keluarga dengan penanggung jawab cadangan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Tujuan keluarga”.
2. Lengkapi kalender keluarga dengan penanggung jawab cadangan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',1,'Dasar','Peta keterampilan','Apa yang perlu diamati ketika lulusan mempertimbangkan bidang desain dan analisis data?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang peta keterampilan.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',2,'Dasar','Nilai kerja','Bagaimana nilai kerja membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat lulusan mempertimbangkan bidang desain dan analisis data.
2. Jelaskan kaitan antara “Peta keterampilan” dan “Nilai kerja”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',3,'Pendalaman','Riset profesi','Menguji asumsi tentang riset profesi

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika lulusan mempertimbangkan bidang desain dan analisis data.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',4,'Praktik','Kesenjangan kompetensi','Latihan kasus saat lulusan mempertimbangkan bidang desain dan analisis data

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Kesenjangan kompetensi”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa perbandingan dua tugas percobaan dan kebutuhan keterampilan.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',5,'Praktik','Eksperimen karier','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali perbandingan dua tugas percobaan dan kebutuhan keterampilan.
2. Ajukan satu pertanyaan tentang “Eksperimen karier” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',6,'Penerapan','Portofolio','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Portofolio” dapat diterapkan ketika lulusan mempertimbangkan bidang desain dan analisis data.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-career-29','Eksplorasi Pilihan Karier',7,'Evaluasi','Rencana tindakan untuk menguji pilihan karier','Hasil akhir berupa perbandingan dua tugas percobaan dan kebutuhan keterampilan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Peta keterampilan”.
2. Lengkapi perbandingan dua tugas percobaan dan kebutuhan keterampilan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-career-30','Produktivitas Personal',1,'Dasar','Audit waktu','Apa yang perlu diamati ketika pesan masuk membuat laporan utama terus tertunda?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang audit waktu.'),
('edukasi-v012-career-30','Produktivitas Personal',2,'Dasar','Prioritas','Bagaimana prioritas membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pesan masuk membuat laporan utama terus tertunda.
2. Jelaskan kaitan antara “Audit waktu” dan “Prioritas”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-career-30','Produktivitas Personal',3,'Pendalaman','Target harian','Menguji asumsi tentang target harian

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pesan masuk membuat laporan utama terus tertunda.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-career-30','Produktivitas Personal',4,'Praktik','Fokus kerja','Latihan kasus saat pesan masuk membuat laporan utama terus tertunda

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Fokus kerja”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa catatan waktu fokus dan pekerjaan selesai.'),
('edukasi-v012-career-30','Produktivitas Personal',5,'Praktik','Istirahat','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali catatan waktu fokus dan pekerjaan selesai.
2. Ajukan satu pertanyaan tentang “Istirahat” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-career-30','Produktivitas Personal',6,'Penerapan','Delegasi','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Delegasi” dapat diterapkan ketika pesan masuk membuat laporan utama terus tertunda.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-career-30','Produktivitas Personal',7,'Evaluasi','Evaluasi pekanan','Hasil akhir berupa catatan waktu fokus dan pekerjaan selesai

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Audit waktu”.
2. Lengkapi catatan waktu fokus dan pekerjaan selesai dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-career-31','Personal Branding',1,'Dasar','Identitas profesional','Apa yang perlu diamati ketika pelamar memiliki banyak sertifikat tetapi sedikit bukti praktik?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang identitas profesional.'),
('edukasi-v012-career-31','Personal Branding',2,'Dasar','Audiens','Bagaimana audiens membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pelamar memiliki banyak sertifikat tetapi sedikit bukti praktik.
2. Jelaskan kaitan antara “Identitas profesional” dan “Audiens”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-career-31','Personal Branding',3,'Pendalaman','Bukti kompetensi','Menguji asumsi tentang bukti kompetensi

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pelamar memiliki banyak sertifikat tetapi sedikit bukti praktik.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-career-31','Personal Branding',4,'Praktik','Pesan utama','Latihan kasus saat pelamar memiliki banyak sertifikat tetapi sedikit bukti praktik

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Pesan utama”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa profil singkat yang menautkan satu contoh karya.'),
('edukasi-v012-career-31','Personal Branding',5,'Praktik','Kanal publikasi','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali profil singkat yang menautkan satu contoh karya.
2. Ajukan satu pertanyaan tentang “Kanal publikasi” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-career-31','Personal Branding',6,'Penerapan','Portofolio','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Portofolio” dapat diterapkan ketika pelamar memiliki banyak sertifikat tetapi sedikit bukti praktik.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-career-31','Personal Branding',7,'Evaluasi','Evaluasi reputasi','Hasil akhir berupa profil singkat yang menautkan satu contoh karya

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Identitas profesional”.
2. Lengkapi profil singkat yang menautkan satu contoh karya dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',1,'Dasar','Peta keterampilan','Apa yang perlu diamati ketika pemilik usaha ingin menawarkan jasa baru kepada pelanggan lama?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang peta keterampilan.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',2,'Dasar','Masalah pelanggan','Bagaimana masalah pelanggan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pemilik usaha ingin menawarkan jasa baru kepada pelanggan lama.
2. Jelaskan kaitan antara “Peta keterampilan” dan “Masalah pelanggan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',3,'Pendalaman','Validasi kebutuhan','Menguji asumsi tentang validasi kebutuhan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pemilik usaha ingin menawarkan jasa baru kepada pelanggan lama.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',4,'Praktik','Penawaran','Latihan kasus saat pemilik usaha ingin menawarkan jasa baru kepada pelanggan lama

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Penawaran”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa rancangan uji penawaran dengan batas biaya.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',5,'Praktik','Perhitungan biaya','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali rancangan uji penawaran dengan batas biaya.
2. Ajukan satu pertanyaan tentang “Perhitungan biaya” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',6,'Penerapan','Uji pasar','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Uji pasar” dapat diterapkan ketika pemilik usaha ingin menawarkan jasa baru kepada pelanggan lama.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-business-32','Mengenal Potensi dalam Bisnis',7,'Evaluasi','Evaluasi','Hasil akhir berupa rancangan uji penawaran dengan batas biaya

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Peta keterampilan”.
2. Lengkapi rancangan uji penawaran dengan batas biaya dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-business-33','Membangun Tim',1,'Dasar','Tujuan tim','Apa yang perlu diamati ketika dua anggota tim mengerjakan tugas yang sama sementara tugas lain terlewat?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang tujuan tim.'),
('edukasi-v012-business-33','Membangun Tim',2,'Dasar','Peta kompetensi','Bagaimana peta kompetensi membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat dua anggota tim mengerjakan tugas yang sama sementara tugas lain terlewat.
2. Jelaskan kaitan antara “Tujuan tim” dan “Peta kompetensi”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-business-33','Membangun Tim',3,'Pendalaman','Pembagian peran','Menguji asumsi tentang pembagian peran

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika dua anggota tim mengerjakan tugas yang sama sementara tugas lain terlewat.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-business-33','Membangun Tim',4,'Praktik','Komunikasi','Latihan kasus saat dua anggota tim mengerjakan tugas yang sama sementara tugas lain terlewat

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Komunikasi”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa peta peran dan alur serah terima.'),
('edukasi-v012-business-33','Membangun Tim',5,'Praktik','Koordinasi','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali peta peran dan alur serah terima.
2. Ajukan satu pertanyaan tentang “Koordinasi” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-business-33','Membangun Tim',6,'Penerapan','Umpan balik','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Umpan balik” dapat diterapkan ketika dua anggota tim mengerjakan tugas yang sama sementara tugas lain terlewat.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-business-33','Membangun Tim',7,'Evaluasi','Evaluasi tim','Hasil akhir berupa peta peran dan alur serah terima

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Tujuan tim”.
2. Lengkapi peta peran dan alur serah terima dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-business-34','Leadership',1,'Dasar','Tanggung jawab pemimpin','Apa yang perlu diamati ketika pemimpin perlu mengubah target saat kapasitas tim berkurang?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang tanggung jawab pemimpin.'),
('edukasi-v012-business-34','Leadership',2,'Dasar','Tujuan bersama','Bagaimana tujuan bersama membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pemimpin perlu mengubah target saat kapasitas tim berkurang.
2. Jelaskan kaitan antara “Tanggung jawab pemimpin” dan “Tujuan bersama”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-business-34','Leadership',3,'Pendalaman','Pengambilan keputusan','Menguji asumsi tentang pengambilan keputusan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pemimpin perlu mengubah target saat kapasitas tim berkurang.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-business-34','Leadership',4,'Praktik','Delegasi','Latihan kasus saat pemimpin perlu mengubah target saat kapasitas tim berkurang

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Delegasi”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa catatan keputusan dan waktu peninjauan.'),
('edukasi-v012-business-34','Leadership',5,'Praktik','Coaching','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali catatan keputusan dan waktu peninjauan.
2. Ajukan satu pertanyaan tentang “Coaching” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-business-34','Leadership',6,'Penerapan','Etika','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Etika” dapat diterapkan ketika pemimpin perlu mengubah target saat kapasitas tim berkurang.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-business-34','Leadership',7,'Evaluasi','Evaluasi kepemimpinan','Hasil akhir berupa catatan keputusan dan waktu peninjauan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Tanggung jawab pemimpin”.
2. Lengkapi catatan keputusan dan waktu peninjauan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',1,'Dasar','Kebutuhan pelanggan','Apa yang perlu diamati ketika pelanggan menanyakan harga sebelum menjelaskan kebutuhannya?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang kebutuhan pelanggan.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',2,'Dasar','Pertanyaan penjualan','Bagaimana pertanyaan penjualan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat pelanggan menanyakan harga sebelum menjelaskan kebutuhannya.
2. Jelaskan kaitan antara “Kebutuhan pelanggan” dan “Pertanyaan penjualan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',3,'Pendalaman','Penawaran','Menguji asumsi tentang penawaran

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika pelanggan menanyakan harga sebelum menjelaskan kebutuhannya.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',4,'Praktik','Keberatan','Latihan kasus saat pelanggan menanyakan harga sebelum menjelaskan kebutuhannya

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Keberatan”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa naskah percakapan yang menghormati keputusan pelanggan.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',5,'Praktik','Komunikasi etis','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali naskah percakapan yang menghormati keputusan pelanggan.
2. Ajukan satu pertanyaan tentang “Komunikasi etis” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',6,'Penerapan','Tindak lanjut','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Tindak lanjut” dapat diterapkan ketika pelanggan menanyakan harga sebelum menjelaskan kebutuhannya.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-business-35','Strategi Komunikasi Penjualan',7,'Evaluasi','Evaluasi','Hasil akhir berupa naskah percakapan yang menghormati keputusan pelanggan

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Kebutuhan pelanggan”.
2. Lengkapi naskah percakapan yang menghormati keputusan pelanggan dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',1,'Dasar','Peran promotor','Apa yang perlu diamati ketika calon promotor menerima informasi biaya yang berbeda dari dua pihak?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang peran promotor.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',2,'Dasar','Persyaratan resmi','Bagaimana persyaratan resmi membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat calon promotor menerima informasi biaya yang berbeda dari dua pihak.
2. Jelaskan kaitan antara “Peran promotor” dan “Persyaratan resmi”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',3,'Pendalaman','Etika layanan','Menguji asumsi tentang etika layanan

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika calon promotor menerima informasi biaya yang berbeda dari dua pihak.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',4,'Praktik','Alur tes','Latihan kasus saat calon promotor menerima informasi biaya yang berbeda dari dua pihak

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Alur tes”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa daftar persyaratan untuk dikonfirmasi ke penyelenggara.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',5,'Praktik','Pelatihan','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali daftar persyaratan untuk dikonfirmasi ke penyelenggara.
2. Ajukan satu pertanyaan tentang “Pelatihan” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',6,'Penerapan','Peralatan','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Peralatan” dapat diterapkan ketika calon promotor menerima informasi biaya yang berbeda dari dua pihak.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-promotor-36','Persiapan Menjadi Promotor',7,'Evaluasi','Rencana aktivasi','Hasil akhir berupa daftar persyaratan untuk dikonfirmasi ke penyelenggara

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Peran promotor”.
2. Lengkapi daftar persyaratan untuk dikonfirmasi ke penyelenggara dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',1,'Dasar','Memahami layanan tes','Apa yang perlu diamati ketika seorang kenalan bertanya tentang proses tes dan batas manfaatnya?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang memahami layanan tes.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',2,'Dasar','Target calon klien','Bagaimana target calon klien membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat seorang kenalan bertanya tentang proses tes dan batas manfaatnya.
2. Jelaskan kaitan antara “Memahami layanan tes” dan “Target calon klien”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',3,'Pendalaman','Database prospek','Menguji asumsi tentang database prospek

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika seorang kenalan bertanya tentang proses tes dan batas manfaatnya.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',4,'Praktik','Penawaran','Latihan kasus saat seorang kenalan bertanya tentang proses tes dan batas manfaatnya

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Penawaran”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa contoh penjelasan layanan dan pilihan tindak lanjut.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',5,'Praktik','Komunikasi awal','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali contoh penjelasan layanan dan pilihan tindak lanjut.
2. Ajukan satu pertanyaan tentang “Komunikasi awal” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',6,'Penerapan','Follow-up dan closing','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Follow-up dan closing” dapat diterapkan ketika seorang kenalan bertanya tentang proses tes dan batas manfaatnya.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-promotor-37','Mendapatkan Klien Pertama',7,'Evaluasi','Evaluasi penjualan','Hasil akhir berupa contoh penjelasan layanan dan pilihan tindak lanjut

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Memahami layanan tes”.
2. Lengkapi contoh penjelasan layanan dan pilihan tindak lanjut dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',1,'Dasar','Audiens','Apa yang perlu diamati ketika dua unggahan mendapat banyak tayangan tetapi sedikit pertanyaan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang audiens.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',2,'Dasar','Pesan promosi','Bagaimana pesan promosi membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat dua unggahan mendapat banyak tayangan tetapi sedikit pertanyaan.
2. Jelaskan kaitan antara “Audiens” dan “Pesan promosi”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',3,'Pendalaman','Konten edukasi','Menguji asumsi tentang konten edukasi

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika dua unggahan mendapat banyak tayangan tetapi sedikit pertanyaan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',4,'Praktik','Kanal digital','Latihan kasus saat dua unggahan mendapat banyak tayangan tetapi sedikit pertanyaan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Kanal digital”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa rekap tayangan, pertanyaan dan pendaftaran.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',5,'Praktik','Referral','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali rekap tayangan, pertanyaan dan pendaftaran.
2. Ajukan satu pertanyaan tentang “Referral” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',6,'Penerapan','Pengukuran kampanye','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Pengukuran kampanye” dapat diterapkan ketika dua unggahan mendapat banyak tayangan tetapi sedikit pertanyaan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-promotor-38','Digital Marketing Promotor',7,'Evaluasi','Evaluasi','Hasil akhir berupa rekap tayangan, pertanyaan dan pendaftaran

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Audiens”.
2. Lengkapi rekap tayangan, pertanyaan dan pendaftaran dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',1,'Dasar','Pencatatan prospek','Apa yang perlu diamati ketika calon klien meminta waktu sebelum memutuskan?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang pencatatan prospek.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',2,'Dasar','Izin komunikasi','Bagaimana izin komunikasi membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat calon klien meminta waktu sebelum memutuskan.
2. Jelaskan kaitan antara “Pencatatan prospek” dan “Izin komunikasi”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',3,'Pendalaman','Jadwal follow-up','Menguji asumsi tentang jadwal follow-up

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika calon klien meminta waktu sebelum memutuskan.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',4,'Praktik','Pertanyaan kebutuhan','Latihan kasus saat calon klien meminta waktu sebelum memutuskan

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Pertanyaan kebutuhan”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa catatan izin, jadwal dan kondisi berhenti menghubungi.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',5,'Praktik','Menjawab keberatan','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali catatan izin, jadwal dan kondisi berhenti menghubungi.
2. Ajukan satu pertanyaan tentang “Menjawab keberatan” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',6,'Penerapan','Penutupan etis','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Penutupan etis” dapat diterapkan ketika calon klien meminta waktu sebelum memutuskan.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-promotor-39','Teknik Follow-up Calon Klien',7,'Evaluasi','Evaluasi','Hasil akhir berupa catatan izin, jadwal dan kondisi berhenti menghubungi

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Pencatatan prospek”.
2. Lengkapi catatan izin, jadwal dan kondisi berhenti menghubungi dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',1,'Dasar','Model bisnis','Apa yang perlu diamati ketika jumlah pemesanan bertambah tetapi kas usaha menipis?

Outline sesi
1. Gambarkan situasi awal dengan kata-kata sendiri.
2. Tandai dua fakta yang bisa diperiksa dan satu dugaan.
3. Rumuskan satu pertanyaan tentang model bisnis.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',2,'Dasar','Target layanan','Bagaimana target layanan membantu memahami kasus ini?

Outline sesi
1. Baca kembali kasus saat jumlah pemesanan bertambah tetapi kas usaha menipis.
2. Jelaskan kaitan antara “Model bisnis” dan “Target layanan”.
3. Tuliskan satu contoh dan satu keadaan ketika penjelasan itu kurang sesuai.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',3,'Pendalaman','Biaya operasional','Menguji asumsi tentang biaya operasional

Outline sesi
1. Pilih satu pernyataan yang perlu diperiksa ketika jumlah pemesanan bertambah tetapi kas usaha menipis.
2. Cari contoh yang mendukung dan contoh yang bertentangan.
3. Catat sumber atau pihak yang dapat mengklarifikasi perbedaan itu.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',4,'Praktik','Akuisisi klien','Latihan kasus saat jumlah pemesanan bertambah tetapi kas usaha menipis

Outline sesi
1. Tentukan bagian kasus yang berkaitan dengan “Akuisisi klien”.
2. Susun dua pilihan tindakan dan konsekuensi masing-masing.
3. Buat draf awal berupa rekap pendapatan, biaya dan arus kas sederhana.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',5,'Praktik','Kemitraan','Meninjau pilihan dari sudut pandang lain

Outline sesi
1. Gunakan kembali rekap pendapatan, biaya dan arus kas sederhana.
2. Ajukan satu pertanyaan tentang “Kemitraan” kepada teman diskusi.
3. Bandingkan jawabannya dengan dugaan awal dan catat satu revisi.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',6,'Penerapan','Pencatatan pendapatan','Dari pembahasan ke percobaan kecil

Outline sesi
1. Jelaskan bagaimana “Pencatatan pendapatan” dapat diterapkan ketika jumlah pemesanan bertambah tetapi kas usaha menipis.
2. Pilih satu tindakan yang aman dan sepakati waktu percobaan.
3. Tentukan tanda keberhasilan serta alasan untuk menghentikan percobaan.'),
('edukasi-v012-promotor-40','Membangun Bisnis STIFIn',7,'Evaluasi','Evaluasi usaha','Hasil akhir berupa rekap pendapatan, biaya dan arus kas sederhana

Outline sesi
1. Bandingkan hasil percobaan dengan pertanyaan pada sesi “Model bisnis”.
2. Lengkapi rekap pendapatan, biaya dan arus kas sederhana dengan bukti dan keterbatasannya.
3. Tentukan satu hal yang dipertahankan dan satu perubahan untuk pekan berikutnya.');
CREATE TEMP TABLE outline_workshop(k text,mod text,title text,oldbody text,intro text) ON COMMIT DROP;
INSERT INTO outline_workshop VALUES ('wsl1','WSL 1','STIFIn sebagai Jalan Sukses Mulia','Dalam workshop ini, peserta akan diajak memahami konsep dasar STIFIn dan bagaimana potensi genetik serta lingkungan membentuk diri kita:
Faktor Utama Harus Ikut WSL 1 → alasan pentingnya mengikuti kelas ini sebagai langkah awal pengembangan diri.
Sukses Mulia is My Lifestyle dengan 4TA → mengenal prinsip hidup sukses dan bermanfaat.
Berbuat Mulia Lebih Mudah Saat Sukses → membangun keseimbangan antara pencapaian dan kontribusi.
Sudahkah Hidup Anda “Gue Banget”? → mengevaluasi keselarasan hidup dengan jati diri.
Ciri Hidup “Gue Banget” vs Tidak Gue Banget → membedakan tanda-tanda hidup sesuai potensi alami.
Hukum Mendel & The Law of the Vital View → memahami pengaruh Genetik 20% + Lingkungan 80% terhadap Fenotip dan pusat pengendali diri.
Strata Genetik Manusia → mengenali hirarki genetik yang memengaruhi kepribadian dan keputusan.
Kenali Pusat Pengendali Diri → memahami cara genetika mengarahkan perilaku.
Sejarah Konsep STIFIn → asal-usul dan perkembangan teori STIFIn.
STIFIn sebagai Penyempurna Teori Terdahulu → keunggulan metode STIFIn dibanding teori lain.
Mengapa Harus STIFIn → alasan memilih STIFIn sebagai panduan pengembangan diri.
STIFIn Tes vs Tes Kecerdasan Lain → perbedaan mendasar dalam mengukur potensi.
Teori STIFIn: Simple – Akurat – Aplikatif
Simple: mudah dipahami.
Akurat: hasil tes bisa diandalkan.
Aplikatif: langsung diterapkan dalam kehidupan sehari-hari.
Syukuri Kelebihan dengan Memaksimalkan Potensi → membangun mindset positif untuk pengembangan diri.
Fitrah Setiap Anak Istimewa → menghargai keunikan tiap individu.
Fokus pada Kekuatan = Bersyukur → mengoptimalkan kekuatan bawaan, bukan terjebak kelemahan.
Pahami Jenisnya, Sesuaikan Lingkungannya → menciptakan lingkungan yang mendukung perkembangan sesuai potensi alami.','Menentukan tujuan pribadi dan indikator keberhasilan

Outline sesi
'),
('wsl1','WSL 1','Konsep Dasar 5 Mesin Kecerdasan','Di workshop ini, peserta akan diajak memahami cara kerja otak dan pola kepribadian secara mendalam untuk menemukan jati diri dan memaksimalkan potensi:
Gambar Otak: Kanan – Kiri – Tengah – Atas – Bawah → mengenali fungsi setiap area otak dan pengaruhnya terhadap cara berpikir dan bertindak.
Sensing, Thinking, Intuiting, Feeling, Insting → memahami lima mekanisme kecerdasan dan karakter bawaan.
Intisari 5 MK → ringkasan mekanisme kunci yang membentuk kepribadian.
Persamaan & Perbedaan MK → membandingkan kecenderungan tiap mekanisme untuk mempermudah pengenalan diri.
Inhibisi dan Eksitasi Secara Keseluruhan → belajar bagaimana otak merespons rangsangan dan mengelola energi.
Respon Golongan Darah → mengenali karakteristik yang dipengaruhi oleh faktor biologis tertentu.
Sukses Perlu MENTOR-COACH dan GURU. Siapa yang Tepat? → menentukan pendamping yang sesuai untuk mendukung pertumbuhan diri.
Kemistri Pola Hubungan → memahami dinamika interpersonal berdasarkan tipe kepribadian.
Fokus 1 Hebat = Sukses → mempelajari pentingnya fokus pada kekuatan utama untuk meraih keberhasilan.
Indikator Sukses Sesuai Kemistri → mengenali tanda-tanda sukses yang sejalan dengan bakat alami.
Penemuan Jati Diri → langkah akhir untuk memahami diri secara utuh dan menetapkan arah hidup yang tepat.','Membedakan lima kategori dalam kerangka STIFIn

Outline sesi
'),
('wsl1','WSL 1','Konsep Dasar 9 Personaliti Genetik','Dalam workshop ini, peserta akan belajar bagaimana genetika dan kecerdasan memengaruhi pengambilan keputusan, perilaku, dan arah karier:
Strata Genetik Manusia sebagai Pengambilan Keputusan → memahami bagaimana bawaan genetik memengaruhi pilihan dan tindakan.
Sama MK-nya, Beda Sifatnya → membedakan karakter meski mekanisme kecerdasan sama.
Perbedaan Istilah Introvert-Ekstrovert di STIFIn dan Umumnya → klarifikasi istilah dalam konteks STIFIn.
Perbedaan Introvert dan Ekstrovert → mengenali ciri-ciri dasar kepribadian.
Sifat & Perilaku Khas PG → memahami keunggulan setiap personality genetik.
Sosok Inspiratif Berdasarkan PG → contoh figur yang sesuai dengan tipe genetik.
PG untuk Apa? → aplikasi personality genetik dalam kehidupan dan karier.
Menentukan Profesi → memilih pekerjaan sesuai bakat alami.
Fokus 1 Hebat → prinsip mengoptimalkan satu keunggulan utama.
Contoh Kartu Individual Role → alat visual untuk memahami peran dan potensi diri.
Quotient = Kesesuaian STIFIn dengan MI → mengukur kesesuaian potensi dengan kecerdasan majemuk.
Kelebihan Sesuai PG → memaksimalkan kekuatan bawaan.
Peran Sesuai PG → memahami posisi terbaik dalam pekerjaan atau tim.
Cara Belajar Sesuai PG → strategi belajar yang sesuai tipe genetik.
Kunci Keberhasilan Sesuai PG → pola tindakan untuk meraih sukses maksimal.
Arah Merek Sesuai PG → penyesuaian tujuan hidup atau karier.
Menjadi Orang Terbaik di Bidangnya → mencapai performa optimal dengan fokus pada keunggulan.
Matra Kecerdasan Manusia → mengenali tingkatan kecerdasan dan potensinya.
Manusia Terbaik adalah yang Naik Matra Kecerdasannya → prinsip pengembangan diri berkelanjutan.','Membaca kode personaliti melalui contoh

Outline sesi
'),
('wsl1','WSL 1','STIFIn Golden Rules','Workshop ini membekali peserta untuk memahami prinsip dasar STIFIn yang menjadi pedoman dalam pengembangan diri, serta langkah praktis penerapannya:
Menuliskan 5 Ciri MK dan PG → mengenali karakteristik utama mekanisme kecerdasan (MK) dan personality genetik (PG).
STIFIn Golden Rule ada 3 → prinsip dasar yang menjadi pedoman dalam menerapkan STIFIn.
Golden Rule 1 – Kelemahan Tidak Menjadi Pembenaran
Isi GR 1 → memahami bahwa setiap kelemahan bukan alasan untuk berhenti atau menyerah, melainkan bagian dari proses belajar dan pengembangan diri.
Golden Rule 2 – Tujuan STIFIn untuk Memudahkan & Menumbuhkan
Isi GR 2 → STIFIn dirancang untuk mempermudah pemahaman diri dan menumbuhkan potensi terbaik, bukan untuk menilai atau membatasi.
STIFIn Bukan Ramalan, tapi Peluang → menekankan bahwa STIFIn membantu melihat peluang, bukan meramalkan masa depan.
Golden Rule 3 – Label Positif
Isi GR 3 → setiap individu diberikan label positif sesuai potensi, untuk memotivasi pengembangan diri dan membangun rasa percaya diri.
Langkah Aplikasi STIFIn → panduan praktis bagaimana menggunakan hasil tes dan prinsip Golden Rules dalam kehidupan sehari-hari, karier, dan pendidikan.','Menguji penerapan prinsip dalam situasi sehari-hari

Outline sesi
'),
('wsl2','WSL 2','Review Mesin Kecerdasan dan Personaliti Genetik','Dalam workshop ini, peserta akan diajak mendalami konsep Mesin Kecerdasan (MK) dan Personality Genetik (PG) serta bagaimana keduanya berperan dalam membentuk perilaku, potensi, hingga arah kehidupan:
Jumlah 5 MK dan 9 PG → memahami struktur dasar STIFIn yang terdiri dari 5 Mesin Kecerdasan dan 9 Personality Genetik.
Perwakilan dengan 10 Jari → ilustrasi sederhana untuk memudahkan memahami MK dan PG.
Mengapa MK dan PG Genetik → menjelaskan dasar biologis dan keterkaitan dengan DNA.
Aligning Otak – Organ – DNA – sesuai MK → memahami keterhubungan tubuh dengan kecerdasan genetik.
Peradaban Negara sesuai Bentang Alam → melihat pengaruh lingkungan besar terhadap karakter kolektif.
Apakah MK dan PG bisa berubah? → menegaskan sifat genetik yang kekal serta perbedaan genetik herediter & unherediter.
Labeling, Sugesti & Alam Bawah Sadar → menempatkan pengaruh luar dibandingkan potensi genetik asli.
Apa itu Drive? → mengenal dorongan alami yang menggerakkan perilaku manusia.
Mengapa perlu pengkotak-kotakan → memahami fungsi klasifikasi dalam mengenali kecerdasan.
Konsep Aligning, Syukur & Daya Jalar → cara mengoptimalkan kekuatan bawaan agar berkembang maksimal.
Konsep Optimalisasi & Individual Roles → menemukan peran unik setiap individu dalam kehidupan.
Contoh Tokoh & Artis → inspirasi nyata dari laki-laki maupun perempuan sesuai PG.
Sebanyak Mungkin Myelin → pentingnya penguatan jalur saraf untuk kinerja otak optimal.
Workshop ini membantu peserta memahami fondasi biologis dan genetik dari STIFIn, sehingga mampu melihat keunikan diri maupun orang lain secara lebih ilmiah, terstruktur, dan aplikatif.','Menyamakan pemahaman istilah sebelum pendalaman

Outline sesi
'),
('wsl2','WSL 2','Review Hubungan Segi Lima','Dalam workshop ini, peserta akan diajak memahami dinamika hubungan sosial dan peran kecerdasan genetik dalam membangun peradaban serta interaksi sehari-hari:
Persamaan & Per-saling-an → mengenali pola saling melengkapi antar individu, disertai contoh tokoh nyata.
Mentor, Pendaki, Coach, Lokomotif, Sparring → memahami berbagai peran pendamping dalam kehidupan, dilengkapi contoh artis sebagai ilustrasi.
Kestabilan Hubungan Sosial → menelaah konsep hubungan segilima berdasarkan Hadis Penciptaan Alam Semesta.
Memperkuat Ikatan & Aliran Energi → bagaimana relasi sosial dapat mempercepat tumbuhnya potensi diri.
Makna Tangan dalam Relasi → simbol tangan kanan, ringan tangan, cium tangan, angkat tangan, hingga jabat tangan sebagai bentuk ikatan segilima, disertai contoh.
Konsep Sial dalam Hubungan → bawa sial, setengah sial, anti sial, bebas sial, hingga buang sial, serta penerapannya dalam relasi segilima.
Dinamika Kebersamaan → memahami kejamaahan dan kekeluargaan, termasuk fenomena protagonis dan antagonis dalam satu lingkungan (misalnya adik-kakak dengan MK sama).
Kesyukuran & Kesabaran Sosial → belajar dari contoh lembaga seperti LAZNAS dalam mengelola harmoni sosial.
Peradaban yang Dipergilirkan → menelusuri konsep pergiliran peradaban pada masa Sahabat dan dalam sejarah negara-negara.
Sumber Daya dalam Kehidupan → memahami peran rizki, ilmu, dan energi sebagai modal utama membangun peradaban.
Workshop ini menuntun peserta untuk melihat bagaimana STIFIn bukan hanya tentang individu, tetapi juga tentang harmoni sosial dan peradaban, sehingga melahirkan kehidupan bersama yang lebih stabil, produktif, dan bermakna.','Menelaah pola relasi dalam model segi lima

Outline sesi
'),
('wsl2','WSL 2','Review Jenis Score','Dalam workshop ini, peserta akan mempelajari beragam skor dalam STIFIn yang menjadi panduan penting untuk memahami hubungan, peran, hingga kesehatan:
Score of Love → tabel dan keterangan skor cinta untuk memahami dinamika kasih sayang.
Score of Spouse → tabel dan penjelasan mengenai pasangan ideal dalam pernikahan.
Score of Friendship → tabel skor pertemanan untuk mengenali kecocokan relasi sosial.
Score of Sex → tabel skor hubungan seksual, dilengkapi contoh tabel postur pasangan.
Score of Leadership → tabel skor kepemimpinan untuk menilai kualitas seorang pemimpin.
Score of Managerialship → keterangan skor manajer dalam mengelola tim dan pekerjaan.
Score of Wellness → tabel aliran energi kesehatan dan cara menjaganya.
Score of Sickness → tabel aliran energi sakit untuk memahami potensi kerentanan tubuh.
Score of Service → keterangan skor pelayanan sebagai ukuran pengabdian kepada orang lain.
Workshop ini membantu peserta memahami peta skor kehidupan yang aplikatif, mulai dari cinta, pasangan, kepemimpinan, hingga kesehatan, sehingga dapat dijadikan panduan praktis untuk meningkatkan kualitas diri dan hubungan dengan orang lain.','Membaca jenis skor dan batas penafsirannya

Outline sesi
'),
('wsl2','WSL 2','Review FAQ, Matra & Frekuensi','Dalam workshop ini, peserta akan diajak memperluas wawasan tentang ilmu, genetik, dan energi kehidupan dalam perspektif STIFIn:
Apakah STIFIn Pseudoscience? → meninjau penelitian STIFIn untuk memahami landasan ilmiahnya.
Cakrawala Ilmu → mempelajari tabel mazhab sebagai peta perkembangan ilmu pengetahuan.
Watak, Karakter, Personality & Perilaku → mengenal perbedaan keempat aspek ini melalui tabel traits dan contoh tokoh nyata.
Strata Genetik Manusia → memahami bagan strata genetik sebagai tingkatan dasar potensi manusia.
Matra Diri Menuju Level Terbaik → bagan proses naik level sebagai arah pengembangan diri.
Frekuensi Manusia → penjelasan dengan gambar gelombang tentang energi dan resonansi dalam diri manusia.
Nature vs Nurture → membandingkan peran genetik (nature) dan lingkungan (nurture) dalam membentuk manusia.
Pengulangan vs Potensi → memahami perbedaan pola kebiasaan dengan kekuatan genetik alami.
Energi dan Waktu → mengelola daya hidup dan waktu sebagai sumber daya utama manusia.
Keberkahan → memaknai keberkahan sebagai puncak tujuan pengembangan diri.
Workshop ini memperkaya pemahaman peserta bahwa STIFIn tidak hanya berbicara tentang tes atau tipologi, tetapi juga tentang ilmu, energi, dan perjalanan manusia menuju keberkahan hidup.','Menyusun pertanyaan klarifikasi untuk fasilitator

Outline sesi
'),
('wsl2','WSL 2','Struktur Otak dan Tipologi Sebagai Dasar Identifikasi Kecerdasan dan Kepribadian Manusia','Dalam workshop ini, peserta akan diajak memahami keterhubungan antara DNA, otak, tubuh, dan faktor biologis lain yang menjadi fondasi teori STIFIn:
Hipotesa DNA/RNA → penjelasan dasar genetika disertai gambar untaian DNA dan RNA.
Bagian-Bagian Otak Manusia → mengenal fungsi otak untuk tipe Insting, Reptilian brain (CMPMCS), Mamalian brain (GiVGangPutAm HiThaHiHi), dan Neocortex brain (FrOxParTem), termasuk pemetaan EEG oleh Dario Nardi yang diframing dengan STIFIn.
Kapasitas Hardware → ilustrasi kapasitas otak manusia melalui contoh chess Grandmaster.
Sistem Operasi Otak → memahami ridge counting serta perbedaan psikometrik dan biometrik.
Sistem Organ Dominan → mempelajari tabel organ dominan yang terkait dengan kecerdasan.
Tipologi Badan → penjelasan dengan gambar tipologi bentuk tubuh.
Tipologi Wajah → contoh visual tipologi wajah untuk mengenali kecenderungan kepribadian.
Peran Golongan Darah → pemahaman diet dan pola hidup sesuai tabel golongan darah.
Psikologi Warna → bagan warna STIFIn untuk memahami pengaruh warna terhadap perilaku.
Workshop ini membuka wawasan peserta bahwa STIFIn berakar pada aspek biologis dan ilmiah, mulai dari DNA, otak, organ, hingga ekspresi tubuh, sehingga hasilnya bersifat aplikatif dan mudah dihubungkan dengan kehidupan sehari-hari.','Menelaah klaim biologis dan bukti yang diperlukan

Outline sesi
'),
('wsl2','WSL 2','Kompilasi Teori Besar','Dalam workshop ini, peserta akan diajak menelusuri berbagai teori klasik hingga modern yang kemudian disintesiskan dalam kerangka STIFIn:
Triune Al-Ghazali → memahami konsep tiga bagian utama dalam diri menurut Al-Ghazali.
Lima Belahan Otak Al-Ghazali → pembagian kepala berdasarkan pemikiran Al-Ghazali.
Cuaca Tubuh & Angina → pemahaman keseimbangan tubuh dalam perspektif klasik.
Peran Alami menurut Al-Ghazali → bagaimana fitrah manusia diarahkan sesuai perannya.
Teori Cairan Hippocrates → empat cairan tubuh sebagai dasar tipologi kepribadian.
Teori DISC (John Geier) → mengenali Dominance, Influence, Steadiness, dan Compliance.
Teori Hexagonal (John Holland) → pemetaan kuadran berdasarkan STIFIn untuk pilihan karier.
Teori MBTI → perbandingan tipologi MBTI dengan STIFIn.
Konsekuensi Kedalaman STIFIn → implikasi teori STIFIn yang lebih sederhana namun mendalam.
Teori Masa Depan → hasil sintesa berbagai teori besar yang diperkaya dengan kerangka STIFIn.
Workshop ini membantu peserta melihat bahwa STIFIn bukanlah teori yang berdiri sendiri, melainkan penyempurnaan dan sintesa dari teori-teori besar sebelumnya, sehingga lebih mudah, akurat, dan aplikatif.','Membandingkan asumsi beberapa kerangka teori

Outline sesi
'),
('wsl2','WSL 2','Social Roles','Dalam workshop ini, peserta akan diajak memahami konsep Sosial Role (SR) dan aplikasinya dalam perjalanan hidup dan karier:
Tinggalkan Sosial Role → mengenali peran lama yang tidak lagi relevan untuk pertumbuhan diri.
Menuju Sosial Role → memetakan perjalanan menuju peran sosial yang optimal melalui bagan geraham indikator/Jalan Sukses STIFIn.
Gigit Kuat-Kuat hingga Mati → memahami jalan capaian dan momen hidayah dalam pengembangan diri.
Contoh SR per PG → ilustrasi sosial role berdasarkan Personality Genetik.
Selaraskan Keseluruhan → menyinkronkan berbagai aspek hidup agar peran sosial berjalan harmonis.
Investasi Masa Depan → membedakan angan-angan dengan cita-cita, serta menyiapkan peran jangka panjang.
Terus Bahagia dengan Kesibukan → bagan pemetaan kuadran STIFIn untuk menyeimbangkan aktivitas dan kebahagiaan.
Membeli Surge dengan SR → memanfaatkan peran sosial untuk memperoleh energi dan peluang positif.
SR yang Berubah → memahami dinamika perubahan sosial role sesuai perkembangan diri.
Jalan Kembali → cara menyesuaikan kembali peran sosial saat menghadapi perubahan atau tantangan.
Workshop ini menuntun peserta untuk memahami Sosial Role sebagai peta hidup, sehingga dapat mengoptimalkan potensi, membangun hubungan, dan meraih kesuksesan berkelanjutan.','Memahami peran melalui situasi sosial

Outline sesi
'),
('wsl2','WSL 2','KKM (Kesungguhan dan Kebiasaan Sesuai Makaanat)','Dalam workshop ini, peserta akan diajak memahami Konsep KKM (Kekuatan Kecerdasan Minimal) dan aplikasinya dalam kehidupan pribadi, keluarga, dan bisnis:
Prosentase Dunia Menurut Assulami → menelaah hadis kesungguhan sebagai dasar memahami pengaruh usaha dan potensi.
Pilihan KKM → mengenali contoh KKM untuk berbagai aspek hidup.
KKM yang Cerdas → konsep 3K dan KKM terdesain untuk memaksimalkan hasil dengan cara efektif.
Hubungan KKM dengan Matra → penerapan KKM di personality, mentality, dan spirituality untuk keseimbangan diri.
Pilihan KKM Bisnis → memahami esensi bisnis serta perbedaan antara investor dan pengelola bisnis.
Myelin KKM → membiasakan KKM kecil agar terbentuk jalur saraf kuat; KKM besar memerlukan fokus lebih.
Buka Jalan by KKM → contoh berkat doa ulama sebagai manifestasi penerapan KKM.
KKM Keluarga → menerapkan KKM dalam family time dan keharmonisan keluarga.
Tarikan ke Kontra KKM → mengenali modus negatif setan, serta pentingnya rutin membaca Qur’an dengan pendampingan malaikat.
Istiqomah KKM → menekankan pentingnya konsistensi; istiqomah lebih bernilai daripada karomah.
Workshop ini menuntun peserta untuk memahami dan menerapkan KKM sebagai alat pengembangan diri, membangun keluarga, dan mengoptimalkan bisnis, sekaligus menjaga keseimbangan spiritual dan kehidupan sehari-hari.','Merancang kebiasaan yang bisa dipantau

Outline sesi
'),
('wsl2','WSL 2','Misi Suci Sesi Privat','Dalam workshop ini, peserta akan diajak memahami strategi komunikasi dan pendampingan klien STIFIn secara efektif:
Persiapan Konten STIFIn → menyiapkan materi presentasi dan contoh yang relevan sebelum sesi bersama klien.
Mengenali Klien dengan Baik → memahami PG dan hasil tes 9PG; mempelajari lampiran hasil tes serta kata kunci penting untuk setiap klien.
Presentasi Pancingan → teknik membuka percakapan untuk menarik perhatian dan minat klien, disertai contoh.
Bangun Interaksi → cara menciptakan komunikasi dua arah yang hangat dan interaktif.
Jawab Sesuai Takaran → menjawab pertanyaan klien dengan tepat, jelas, dan proporsional.
Selesaikan Secara Terukur → menutup sesi secara sistematis dan sesuai tujuan.
Ikat di Soalan Penting → menekankan poin-poin kunci agar klien memahami inti materi.
Pelihara Keingintahuan Klien → menjaga rasa ingin tahu klien agar tetap tertarik dan terlibat.
Buat Nyaman dan Dekat → membangun kedekatan emosional untuk meningkatkan kepercayaan.
Pamitan yang Ditangisi → teknik menutup sesi agar klien merasa puas, dengan tips lanjutan dan contoh evaluasi feedback dari roleplay penjelasan hasil.
Workshop ini membantu peserta menguasai cara mendampingi klien secara profesional, hangat, dan efektif, sehingga hasil tes STIFIn dapat tersampaikan dengan maksimal dan klien merasa terlayani dengan baik.','Menentukan tujuan dan batas privasi dalam percakapan

Outline sesi
'),
('wsl2','WSL 2','Pra Solving','Dalam workshop ini, peserta akan diajak memahami proses observasi, analisis, dan penyelesaian masalah klien secara sistematis:
Fakta Hasil Observasi → melakukan profiling klien dengan contoh penerapan di klinik solver.
Data Riwayat Klien → mengumpulkan dan memahami latar belakang serta sejarah klien.
Presentasi Ringkas → menyampaikan informasi dengan efektif, termasuk contoh cara duduk saat presentasi.
Masalah Versi Klien → memahami masalah dari perspektif klien, disertai contoh kasus.
Gali Sudut Masalah Lapis Kedua & Ketiga → pendalaman masalah untuk menemukan akar penyebab, dengan contoh praktis.
Rumusan Masalah Versi Promotor → menyusun ringkasan masalah secara profesional, disertai contoh.
Solving Awal → strategi awal penyelesaian masalah; membedakan sesi privat dan sesi awal.
Solving Substansial → langkah penyelesaian inti dengan contoh kasus nyata.
Solving Gimmick & Pamungkas → teknik kreatif dan final untuk memastikan masalah terselesaikan, disertai contoh.
Rawatan Tersolving → sikap dan langkah praktis untuk memastikan klien menerima solusi secara optimal.
Workshop ini menuntun peserta untuk menguasai metode solving klien secara terstruktur, mulai dari observasi hingga penyelesaian akhir, sehingga klien merasa didengar, dipahami, dan dibantu secara maksimal.','Mengklarifikasi masalah sebelum memilih solusi

Outline sesi
'),
('wsl2','WSL 2','Membangun Loyalitas Klien','Dalam workshop ini, peserta akan diajak memahami strategi membangun hubungan jangka panjang dengan klien melalui pendekatan transformasional:
Menghindari Transaksional → memahami bahaya pola transaksional dan membangun konsultasi seumur hidup.
Investasi Transformasional → menciptakan nilai jangka panjang dalam hubungan dengan klien, disertai contoh nyata.
Giving Terus → prinsip memberi terus-menerus berdasarkan hadis; memahami perbedaan musibah dan keberuntungan.
Atur Jarak Psikologis → menjaga batasan yang sehat dalam interaksi; disertai contoh negatif yang harus dihindari.
Interaksi Terus-Menerus → rutin memberikan info, update, dan memperhatikan keadaan klien.
Bikin Penasaran dengan STIFIn → belajar cara menjaga ketertarikan tanpa manipulasi.
Dampingi Kekhawatiran → membantu klien menghadapi masalah dan naik level potensi.
Bersahabatlah → mendengarkan dengan empati untuk membangun kedekatan.
Ajak Bisnis STIFIn → contoh bagaimana mengintegrasikan peluang bisnis dengan prinsip Sukses Mulia.
Terus di Sukses Mulia → memastikan klien tetap berada di jalur pengembangan diri dan kontribusi positif.
Workshop ini menuntun peserta untuk mengubah hubungan dengan klien menjadi kemitraan transformasional, sehingga tidak hanya berdampak pada keberhasilan klien, tetapi juga memperkuat reputasi dan keberlanjutan layanan STIFIn.','Mendampingi klien tanpa tekanan

Outline sesi
'),
('wsl2','WSL 2','Investasi Masa Depan','Dalam workshop ini, peserta akan diajak memahami langkah-langkah menjadi Promotor STIFIn berlisensi sekaligus mengembangkan karier dan bisnis:
Promotor Berlisensi → memahami persyaratan dan keuntungan menjadi promotor resmi STIFIn.
Sesi Privat Termahal → strategi menyelenggarakan sesi privat premium yang bernilai tinggi.
Pilihan STIFIn Tematik → memanfaatkan tema khusus untuk meningkatkan daya tarik layanan.
Wajib Solver → pentingnya menguasai teknik solving untuk mendampingi klien secara efektif.
Buka Klinik Solver → membangun pusat layanan STIFIn sebagai pusat konsultasi profesional.
Ikut WSL 4 Menjadi Konsultan → jalur lanjutan untuk memperoleh sertifikasi konsultan STIFIn.
Punya Kantor Konsultan → menyiapkan infrastruktur untuk layanan profesional dan bisnis.
Jalur Shortcut → strategi percepatan karier dan bisnis STIFIn.
Membangun Personal Brand → mengembangkan reputasi dan citra diri sebagai promotor/konsultan.
Bisnis Produk dan Jasa STIFIn → peluang monetisasi melalui produk edukasi dan jasa konsultasi STIFIn.
Workshop ini membantu peserta untuk menggabungkan keahlian STIFIn dengan strategi bisnis dan personal branding, sehingga mampu menjadi promotor berlisensi yang profesional dan sukses secara berkelanjutan.','Menyusun rencana pengembangan pascaworkshop

Outline sesi
'),
('wst','WST Health','Peserta memahami konsep sehat & sakit','Dalam sesi ini peserta akan mempelajari:
Sehat vs Sakit
Respons Positif vs Respons Negatif
Bagaimana tubuh merespons stres & stimulasi
Mengapa kita bisa sakit (faktor internal & eksternal)
Peran pikiran & emosi terhadap kesehatan
Peserta diajak membangun kesadaran bahwa kesehatan bukan sekadar kondisi fisik, tetapi hasil interaksi tubuh, pikiran, dan respons kehidupan.','Membedakan bahasa workshop dari penilaian klinis

Outline sesi
Bahas klaim ini secara kritis. Profil STIFIn tidak dapat digunakan untuk menentukan kondisi organ, diagnosis atau risiko penyakit.
'),
('wst','WST Health','Sistem Organ Tubuh Dominan','Konsep belahan otak & STIFIn Intelligence
Organ utama tiap Mesin Kecerdasan (Lambung, Ginjal, Liver, Paru, Jantung)
Karakteristik sistem organ dominan
Potensi gangguan kesehatan sesuai MK
Peserta memahami hubungan antara profil kecerdasan alami dan kecenderungan respons biologis tubuh.','Menguji dasar klaim tentang organ dan tipe

Outline sesi
Bahas klaim ini secara kritis. Profil STIFIn tidak dapat digunakan untuk menentukan kondisi organ, diagnosis atau risiko penyakit.
'),
('wst','WST Health','Wellness & Weakness Energy','Konsep Wellness Energy
Konsep Weakness Energy
Teori Sirkulasi Energi STIFIn
Score of Wellness & Weakness
Dampak energi terhadap daya tahan tubuh
Peserta belajar mengenali energi pendukung & energi pelemah dalam interaksi kehidupan sehari-hari.','Membaca istilah energi secara kritis

Outline sesi
Bahas klaim ini secara kritis. Profil STIFIn tidak dapat digunakan untuk menentukan kondisi organ, diagnosis atau risiko penyakit.
'),
('wst','WST Health','Aplikasi STIFIn Health','Strategi menjaga organ dominan
Harmonisasi & balancing energi
Mengelola stres berbasis MK
Meningkatkan Wellness Energy pribadi
Mencegah pelemahan energi & kesehatan
Peserta dibekali langkah praktis untuk menjaga stabilitas fisik, mental, dan energi kehidupan.','Mengenali batas penggunaan model dalam kesehatan

Outline sesi
Bahas klaim ini secara kritis. Profil STIFIn tidak dapat digunakan untuk menentukan kondisi organ, diagnosis atau risiko penyakit.
'),
('wst','WST Learning','Pentingnya Belajar','Dalam workshop ini, peserta akan diajak memahami pentingnya belajar dan strategi untuk menjadi pembelajar yang efektif:
Mengapa Belajar Itu Penting? → memahami alasan dan manfaat belajar dalam pengembangan diri dan pencapaian tujuan.
Hakikat Belajar → menelaah esensi belajar sebagai proses internal dan eksternal untuk berkembang.
Surga bagi Orang yang Belajar → menyadari nilai spiritual dan keutamaan belajar menurut perspektif agama.
Apa Itu Belajar? → memahami definisi, bentuk, dan dimensi pembelajaran.
Siklus Belajar → mengenali tahapan proses belajar agar lebih sistematis dan efektif.
Adab Pembelajar → menekankan etika, disiplin, dan sikap yang mendukung proses belajar.
Tantangan Saat Belajar → mengidentifikasi hambatan umum dalam belajar dan strategi mengatasinya.
Tantangan Belajar Sesuai MK → memahami hambatan yang muncul berdasarkan tipe Mesin Kecerdasan peserta.
Belajar di Era Digital → strategi belajar efektif dan adaptif di zaman teknologi dan informasi.
Workshop ini menuntun peserta untuk menjadi pembelajar yang sadar, adaptif, dan mampu mengoptimalkan potensi diri secara maksimal, sehingga proses belajar berjalan efektif, terstruktur, dan berdampak positif dalam kehidupan maupun karier.','Menetapkan tujuan belajar yang terukur

Outline sesi
'),
('wst','WST Learning','Tahapan Konsep STIFIn Learning','Dalam workshop ini, peserta akan diajak memahami konsep dan penerapan STIFIn Learning untuk proses belajar yang efektif:
Definisi STIFIn Learning → memahami makna, tujuan, dan prinsip dasar metode belajar berbasis STIFIn.
Alur Belajar Asyik → mempelajari tahapan belajar yang menyenangkan dan menyeluruh agar peserta tetap termotivasi.
Tahapan Belajar → mengenali langkah-langkah sistematis dalam proses belajar berbasis STIFIn.
Tahap 1 – Persiapan → membangun fondasi awal belajar untuk hasil maksimal.
Persiapan Internal Sesuai MK → menyesuaikan kesiapan mental, fokus, dan strategi belajar dengan tipe Mesin Kecerdasan peserta.
Persiapan Eksternal (Item Pendukung MK) → menyiapkan alat, materi, atau media belajar yang sesuai dengan MK.
Persiapan Eksternal (Lingkungan Pendukung MK) → menciptakan lingkungan belajar yang kondusif bagi tipe kecerdasan peserta.
Tabel Kuis Persiapan Belajar → praktik evaluasi awal untuk memastikan kesiapan belajar peserta.
Workshop ini membekali peserta untuk menjadi pembelajar yang terstruktur dan adaptif, mampu mengoptimalkan potensi diri, serta menjalani proses belajar yang efektif, aplikatif, dan menyenangkan.','Memetakan tahapan belajar dalam model

Outline sesi
'),
('wst','WST Learning','Tahap ke 2 dalam mengaplikasikan STIFIn Learning','Dalam workshop ini, peserta akan diajak memahami tahap pelaksanaan STIFIn Learning untuk belajar yang efektif dan terstruktur:
Tahap ke-2 – Pelaksanaan → menerapkan strategi belajar secara praktis sesuai metode STIFIn.
Tabel Pelaksanaan STIFIn Learning → panduan langkah-langkah belajar yang sistematis untuk semua peserta.
Tabel Pelaksanaan Sesuai PG → menyesuaikan proses belajar dengan Personality Genetik peserta.
Tabel Aktivasi Cara Belajar → teknik mengaktifkan pembelajaran agar lebih optimal dan sesuai tipe kecerdasan.
Penerapan Secara Rinci Proses Learning Sesuai PG → langkah-langkah konkret untuk memaksimalkan hasil belajar tiap tipe PG.
Praktik → latihan langsung untuk menginternalisasi metode dan strategi belajar berbasis STIFIn.
Workshop ini membekali peserta untuk menjadi pembelajar yang terampil dan adaptif, mampu menerapkan metode STIFIn Learning secara praktis, efektif, dan sesuai dengan karakter serta potensi masing-masing individu.','Mencoba strategi dan mencatat kesulitan

Outline sesi
'),
('wst','WST Learning','Tahap Akhir (Tahap Ke 3) Penutup STIFIn Learning','Dalam workshop ini, peserta akan diajak memahami tahap evaluasi dalam STIFIn Learning untuk memastikan efektivitas proses belajar:
Tahap ke-3 – Evaluasi → meninjau kembali proses belajar untuk mengidentifikasi kemajuan dan hambatan.
Cara On Saat Belajar – Kalibrasi → memastikan fokus, energi, dan strategi belajar peserta selaras dengan metode STIFIn.
Evaluasi – Pahami Hambatan/Penyakit Saat Belajar → mengenali faktor yang menghambat proses belajar, baik internal maupun eksternal.
Cara Menghadapi “Penyakit” Belajar → strategi mengatasi tantangan dan memulihkan efektivitas belajar.
Diskusi – Taksonomi Bloom Sebagai Tolak Ukur / Review → menggunakan kerangka taksonomi Bloom untuk menilai sejauh mana pembelajaran telah tercapai.
Workshop ini membekali peserta untuk menjadi pembelajar yang reflektif dan adaptif, mampu mengenali hambatan belajar, mengevaluasi progres secara sistematis, dan meningkatkan kualitas belajar secara berkesinambungan.','Menilai kemajuan melalui tugas ulang

Outline sesi
'),
('wst','WST Tahfizh','Pentingnya Peran Pengajar/Guru','Dalam workshop ini, peserta akan diajak memahami keutamaan Al-Qur’an dan strategi menjadi penghafal yang istikamah melalui pendekatan dalil naqli dan aqli:
Dalil Naqli Keutamaan Al-Qur’an → memahami keutamaan Al-Qur’an sebagai kalamullah yang menjadi petunjuk dan rahmat bagi umat.
Dalil Naqli Membaca Al-Qur’an → mengenali pahala, keberkahan, dan keutamaan yang Allah janjikan bagi pembaca Al-Qur’an.
Dalil Naqli Menjadi Penghafal Al-Qur’an → mempelajari kedudukan istimewa huffaz di sisi Allah dan keutamaan yang diberikan di akhirat.
Dalil Aqli tentang Al-Qur’an sebagai Perisai Akhir Zaman → menelaah peran Al-Qur’an sebagai pelindung dan pedoman dalam menghadapi fitnah dunia.
Surga dan Neraka bagi Orang yang Hafal Qur’an → memahami balasan spiritual dan konsekuensi moral bagi penghafal Al-Qur’an yang menjaga atau melalaikannya.
Hukum Menghafal Al-Qur’an → mengetahui kedudukan hukum tahfidz Al-Qur’an dalam syariat Islam.
Penentu Keberhasilan Menghafal Al-Qur’an → mengidentifikasi faktor-faktor utama yang menentukan keberhasilan seorang hafidz dalam menjaga dan memperkuat hafalannya.
Workshop ini menuntun peserta untuk menjadi penghafal Al-Qur’an yang berilmu, berakhlak, dan berkomitmen menjadikan Al-Qur’an sebagai pedoman hidup, sehingga mampu menjaga diri, keluarga, dan masyarakat dengan cahaya Al-Qur’an.','Mengidentifikasi kebutuhan penghafal bersama guru

Outline sesi
'),
('wst','WST Tahfizh','Tahapan Konsep STIFIn Tahfizh','Dalam workshop ini, peserta akan diajak memahami adab, metode, dan persiapan penting dalam proses menghafal Al-Qur’an, sekaligus mempraktikkannya dengan pendekatan STIFIn:
Adab Menghafal Al-Qur’an (7 adab utama) → mempelajari tata krama ruhiyah, akhlak, dan sikap yang harus dijaga seorang penghafal Qur’an.
Jadikan Al-Qur’an sebagai Pedoman Hidup → menanamkan kesadaran bahwa Al-Qur’an bukan sekadar dihafal, tetapi diamalkan dalam keseharian.
Keunggulan Metode Menghafal berbasis STIFIn (4 poin utama) → memahami kelebihan pendekatan STIFIn yang menyesuaikan gaya menghafal dengan mesin kecerdasan (MK) masing-masing.
Persiapan Umum Menghafal Al-Qur’an → mengetahui langkah-langkah awal sebelum memulai hafalan, termasuk kesiapan niat, waktu, dan lingkungan.
Latihan Menghafal 3 Surat Pilihan → praktik awal untuk membiasakan diri dengan hafalan melalui surat-surat pendek.
Pemanasan → melatih fokus, artikulasi, dan kesiapan mental sebelum masuk ke hafalan utama.
Aktivitas Latihan Persiapan Menjadi Hafidz sesuai MK → menyesuaikan pola belajar dan strategi hafalan berdasarkan kecerdasan dominan.
Persiapan Tools yang Dibutuhkan Saat Menghafal Al-Qur’an → mengenali dan menyiapkan sarana yang mendukung proses tahfidz (mushaf, audio, catatan, dsb).
Workshop ini membekali peserta dengan pemahaman adab, metode, serta praktik langsung untuk menjadi penghafal Al-Qur’an yang terarah, aplikatif, dan sesuai fitrah kecerdasan, sehingga lebih mudah menjaga hafalan sekaligus mengamalkannya dalam kehidupan sehari-hari.','Menyusun urutan latihan dan target hafalan

Outline sesi
'),
('wst','WST Tahfizh','Tahapan Metode STIFIn Tahfizh','Dalam workshop ini, peserta akan diajak mendalami metode menghafal Al-Qur’an berbasis STIFIn, memahami konsepnya, serta mempraktikkannya sesuai dengan Mesin Kecerdasan (MK):
Metode Menghafal Sesuai MK (Versi 1 & 2) → mengenali dua pendekatan berbeda dalam menghafal yang disesuaikan dengan karakter masing-masing MK.
Pengertian dari Metode Tahfidz STIFIn → memahami konsep dasar metode ini, yang menyesuaikan cara kerja otak dan gaya belajar dengan fitrah kecerdasan.
Praktik Menghafal 10x Pertama → membiasakan diri dengan pola pengulangan hafalan tahap awal untuk memperkuat ingatan.
Praktik Menghafal 10x Kedua → melanjutkan pengulangan hafalan untuk memperdalam keterikatan dengan ayat yang dihafal.
Praktik Menghafal 10x Ketiga Sesuai MK → mengoptimalkan hafalan melalui strategi yang berbeda sesuai dengan tipe kecerdasan dominan peserta.
Workshop ini membimbing peserta untuk memahami dan mempraktikkan tahapan menghafal Al-Qur’an secara bertahap, sistematis, dan sesuai gaya kecerdasan, sehingga proses hafalan lebih cepat, kuat, dan mudah dijaga dalam jangka panjang.','Melatih bacaan, setoran dan pengulangan

Outline sesi
'),
('wst','WST Tahfizh','Tahap akhir (tahap ke 3) penerapan STIFIn Tahfizh','Dalam workshop ini, peserta akan mempelajari lanjutan praktik menghafal Al-Qur’an dengan pendekatan bertahap:
Tahap 10x Keempat → memperkuat hafalan melalui pengulangan intensif pada tahap lanjutan, sehingga hafalan lebih melekat di memori jangka panjang.
Praktik Menghafal → mempraktikkan hafalan secara langsung dengan teknik khusus berbasis STIFIn, disesuaikan dengan karakter Mesin Kecerdasan (MK) masing-masing peserta.
Workshop ini membimbing peserta untuk melatih konsistensi, memperkokoh hafalan, serta menumbuhkan kebiasaan mengulang yang terstruktur, sehingga setiap ayat yang dihafal benar-benar terjaga dan siap dibawa ke tahap berikutnya.','Meninjau ketepatan bacaan bersama pengajar

Outline sesi
');
CREATE TEMP TABLE outline_bundle(slug text,product text,body text,items text[]) ON COMMIT DROP;
INSERT INTO outline_bundle VALUES ('akses-v012-01','Akses Basic — Mengenal STIFIn','Memulai dari istilah dasar dan lima kategori

Outline paket
• Mengenal Konsep STIFIn
• Mengenal 5 Mesin Kecerdasan',ARRAY['edukasi-v012-fundamental-01','edukasi-v012-fundamental-02']),
('akses-v012-02','Akses Personal Development','Membaca laporan dan mencoba strategi pengembangan diri

Outline paket
• Mengenal Konsep STIFIn
• Mengenal 5 Mesin Kecerdasan
• Mengenal 9 Personal Genetic
• Memahami Hasil Tes STIFIn
• Mengenal Sensing
• Mengenal Thinking
• Mengenal Intuiting
• Mengenal Feeling
• Mengenal Insting
• Mengenal Si
• Mengenal Se
• Mengenal Ti
• Mengenal Te
• Mengenal Ii
• Mengenal Ie
• Mengenal Fi
• Mengenal Fe
• Mengenal In',ARRAY['edukasi-v012-fundamental-01','edukasi-v012-fundamental-02','edukasi-v012-fundamental-03','edukasi-v012-fundamental-04','edukasi-v012-personal-05','edukasi-v012-personal-06','edukasi-v012-personal-07','edukasi-v012-personal-08','edukasi-v012-personal-09','edukasi-v012-personal-10','edukasi-v012-personal-11','edukasi-v012-personal-12','edukasi-v012-personal-13','edukasi-v012-personal-14','edukasi-v012-personal-15','edukasi-v012-personal-16','edukasi-v012-personal-17','edukasi-v012-personal-18']),
('akses-v012-03','Akses Parenting','Dari pengamatan anak ke rutinitas belajar

Outline paket
• Mengenal Potensi Anak
• Strategi Belajar Anak
• Komunikasi Orang Tua dan Anak
• Membangun Kebiasaan Anak
• Mendampingi Anak Menghafal Al-Qur’an
• Eksplorasi Minat dan Bakat',ARRAY['edukasi-v012-parenting-19','edukasi-v012-parenting-20','edukasi-v012-parenting-21','edukasi-v012-parenting-22','edukasi-v012-parenting-23','edukasi-v012-parenting-24']),
('akses-v012-04','Akses Couple','Menyusun kesepakatan sehari-hari bersama pasangan

Outline paket
• Mengenal Karakter Pasangan
• Komunikasi Suami Istri
• Mengelola Konflik Rumah Tangga
• Membangun Keluarga Produktif',ARRAY['edukasi-v012-couple-25','edukasi-v012-couple-26','edukasi-v012-couple-27','edukasi-v012-couple-28']),
('akses-v012-05','Akses Business & Career','Menghubungkan pilihan karier, kerja tim dan pengembangan usaha

Outline paket
• Eksplorasi Pilihan Karier
• Produktivitas Personal
• Personal Branding
• Mengenal Potensi dalam Bisnis
• Membangun Tim
• Leadership
• Strategi Komunikasi Penjualan',ARRAY['edukasi-v012-career-29','edukasi-v012-career-30','edukasi-v012-career-31','edukasi-v012-business-32','edukasi-v012-business-33','edukasi-v012-business-34','edukasi-v012-business-35']);
CREATE TEMP TABLE outline_report(kind text,id bigint) ON COMMIT DROP;
WITH todo AS (
 SELECT p.id,s.*,coalesce((select max(position) from learning_lessons where product_id=p.id),0) base
 FROM learning_products p JOIN outline_seed s ON p.slug=s.slug AND p.title=s.product
 WHERE p.kind='course' AND p.source_product_key IS NULL AND p.state IN ('draft','published')
 AND NOT EXISTS(SELECT FROM learning_lessons l WHERE l.product_id=p.id AND lower(trim(l.title))=lower(trim(s.title)))
), added AS (
 INSERT INTO learning_lessons(product_id,module,title,body,kind,state,required,preview,position)
 SELECT id,mod,title,body,'text','draft',false,false,base+n FROM todo ORDER BY id,n RETURNING product_id
) INSERT INTO outline_report SELECT 'sesi baru',product_id FROM added;
WITH changed AS (
 UPDATE learning_lessons l SET body=w.intro||l.body FROM learning_products p,outline_workshop w
 WHERE p.id=l.product_id AND p.source_product_key=w.k AND p.state<>'archived'
 AND l.module=w.mod AND l.title=w.title AND l.body=w.oldbody AND l.kind='text' AND l.state='draft' AND NOT l.preview
 RETURNING l.product_id
) INSERT INTO outline_report SELECT 'subjudul workshop',product_id FROM changed;
WITH changed AS (
 UPDATE learning_products p SET description=b.body,updated_at=now() FROM outline_bundle b
 WHERE p.slug=b.slug AND p.title=b.product AND p.kind='bundle' AND p.state='draft' AND p.source_product_key IS NULL
 AND p.description='Rancangan paket akses; cakupan kelas dan masa akses belum ditetapkan. Jangan dipublikasikan sebelum mekanisme paket tersedia.'
 AND (SELECT array_agg(c.slug ORDER BY c.slug) FROM learning_bundle_items i JOIN learning_products c ON c.id=i.course_id WHERE i.bundle_id=p.id)=(SELECT array_agg(v ORDER BY v) FROM unnest(b.items) v)
 RETURNING p.id
) INSERT INTO outline_report SELECT 'deskripsi paket',id FROM changed;
COMMIT;
