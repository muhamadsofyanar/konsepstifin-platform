BEGIN;
-- Additive preview lessons; preserve existing content, prices, grants and product states.
LOCK TABLE learning_lessons IN SHARE ROW EXCLUSIVE MODE;
WITH seed(slug,module,title,body,slot) AS (VALUES
('edukasi-v012-fundamental-01','Orientasi','Tujuan belajar — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-fundamental-01','Orientasi','Peta konsep — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya.',2),
('edukasi-v012-fundamental-01','Refleksi','Contoh kasus — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-fundamental-01','Praktik','Latihan terarah — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-fundamental-01','Praktik','Komunikasi dan diskusi — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-fundamental-01','Praktik','Rencana tujuh hari — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-fundamental-01','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Konsep STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-fundamental-02','Orientasi','Tujuan belajar — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-fundamental-02','Orientasi','Peta konsep — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya.',2),
('edukasi-v012-fundamental-02','Refleksi','Contoh kasus — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-fundamental-02','Praktik','Latihan terarah — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-fundamental-02','Praktik','Komunikasi dan diskusi — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-fundamental-02','Praktik','Rencana tujuh hari — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-fundamental-02','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal 5 Mesin Kecerdasan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-fundamental-03','Orientasi','Tujuan belajar — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-fundamental-03','Orientasi','Peta konsep — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya.',2),
('edukasi-v012-fundamental-03','Refleksi','Contoh kasus — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-fundamental-03','Praktik','Latihan terarah — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-fundamental-03','Praktik','Komunikasi dan diskusi — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-fundamental-03','Praktik','Rencana tujuh hari — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-fundamental-03','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal 9 Personal Genetic','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-fundamental-04','Orientasi','Tujuan belajar — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-fundamental-04','Orientasi','Peta konsep — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya.',2),
('edukasi-v012-fundamental-04','Refleksi','Contoh kasus — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-fundamental-04','Praktik','Latihan terarah — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan istilah model dengan pengalaman nyata dan tanyakan dasar interpretasinya. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-fundamental-04','Praktik','Komunikasi dan diskusi — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-fundamental-04','Praktik','Rencana tujuh hari — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-fundamental-04','Evaluasi','Evaluasi dan langkah berikutnya — Memahami Hasil Tes STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-05','Orientasi','Tujuan belajar — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-05','Orientasi','Peta konsep — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-05','Refleksi','Contoh kasus — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-05','Praktik','Latihan terarah — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-05','Praktik','Komunikasi dan diskusi — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-05','Praktik','Rencana tujuh hari — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-05','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Sensing','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-06','Orientasi','Tujuan belajar — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-06','Orientasi','Peta konsep — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-06','Refleksi','Contoh kasus — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-06','Praktik','Latihan terarah — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-06','Praktik','Komunikasi dan diskusi — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-06','Praktik','Rencana tujuh hari — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-06','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Thinking','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-07','Orientasi','Tujuan belajar — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-07','Orientasi','Peta konsep — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-07','Refleksi','Contoh kasus — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-07','Praktik','Latihan terarah — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-07','Praktik','Komunikasi dan diskusi — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-07','Praktik','Rencana tujuh hari — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-07','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Intuiting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-08','Orientasi','Tujuan belajar — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-08','Orientasi','Peta konsep — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-08','Refleksi','Contoh kasus — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-08','Praktik','Latihan terarah — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-08','Praktik','Komunikasi dan diskusi — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-08','Praktik','Rencana tujuh hari — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-08','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Feeling','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-09','Orientasi','Tujuan belajar — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-09','Orientasi','Peta konsep — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-09','Refleksi','Contoh kasus — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-09','Praktik','Latihan terarah — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-09','Praktik','Komunikasi dan diskusi — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-09','Praktik','Rencana tujuh hari — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-09','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Insting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-10','Orientasi','Tujuan belajar — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-10','Orientasi','Peta konsep — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-10','Refleksi','Contoh kasus — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-10','Praktik','Latihan terarah — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-10','Praktik','Komunikasi dan diskusi — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-10','Praktik','Rencana tujuh hari — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-10','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Si','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-11','Orientasi','Tujuan belajar — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-11','Orientasi','Peta konsep — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-11','Refleksi','Contoh kasus — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-11','Praktik','Latihan terarah — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-11','Praktik','Komunikasi dan diskusi — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-11','Praktik','Rencana tujuh hari — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-11','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Se','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-12','Orientasi','Tujuan belajar — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-12','Orientasi','Peta konsep — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-12','Refleksi','Contoh kasus — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-12','Praktik','Latihan terarah — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-12','Praktik','Komunikasi dan diskusi — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-12','Praktik','Rencana tujuh hari — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-12','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Ti','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-13','Orientasi','Tujuan belajar — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-13','Orientasi','Peta konsep — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-13','Refleksi','Contoh kasus — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-13','Praktik','Latihan terarah — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-13','Praktik','Komunikasi dan diskusi — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-13','Praktik','Rencana tujuh hari — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-13','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Te','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-14','Orientasi','Tujuan belajar — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-14','Orientasi','Peta konsep — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-14','Refleksi','Contoh kasus — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-14','Praktik','Latihan terarah — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-14','Praktik','Komunikasi dan diskusi — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-14','Praktik','Rencana tujuh hari — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-14','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Ii','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-15','Orientasi','Tujuan belajar — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-15','Orientasi','Peta konsep — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-15','Refleksi','Contoh kasus — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-15','Praktik','Latihan terarah — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-15','Praktik','Komunikasi dan diskusi — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-15','Praktik','Rencana tujuh hari — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-15','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Ie','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-16','Orientasi','Tujuan belajar — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-16','Orientasi','Peta konsep — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-16','Refleksi','Contoh kasus — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-16','Praktik','Latihan terarah — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-16','Praktik','Komunikasi dan diskusi — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-16','Praktik','Rencana tujuh hari — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-16','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Fi','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-17','Orientasi','Tujuan belajar — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-17','Orientasi','Peta konsep — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-17','Refleksi','Contoh kasus — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-17','Praktik','Latihan terarah — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-17','Praktik','Komunikasi dan diskusi — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-17','Praktik','Rencana tujuh hari — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-17','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Fe','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-personal-18','Orientasi','Tujuan belajar — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-personal-18','Orientasi','Peta konsep — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan.',2),
('edukasi-v012-personal-18','Refleksi','Contoh kasus — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-personal-18','Praktik','Latihan terarah — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji dua cara mengerjakan tugas yang sama; jangan menganggap label menentukan kemampuan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-personal-18','Praktik','Komunikasi dan diskusi — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-personal-18','Praktik','Rencana tujuh hari — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-personal-18','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal In','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-parenting-19','Orientasi','Tujuan belajar — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-parenting-19','Orientasi','Peta konsep — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain.',2),
('edukasi-v012-parenting-19','Refleksi','Contoh kasus — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-parenting-19','Praktik','Latihan terarah — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-parenting-19','Praktik','Komunikasi dan diskusi — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-parenting-19','Praktik','Rencana tujuh hari — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-parenting-19','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Potensi Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-parenting-20','Orientasi','Tujuan belajar — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-parenting-20','Orientasi','Peta konsep — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain.',2),
('edukasi-v012-parenting-20','Refleksi','Contoh kasus — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-parenting-20','Praktik','Latihan terarah — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-parenting-20','Praktik','Komunikasi dan diskusi — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-parenting-20','Praktik','Rencana tujuh hari — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-parenting-20','Evaluasi','Evaluasi dan langkah berikutnya — Strategi Belajar Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-parenting-21','Orientasi','Tujuan belajar — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-parenting-21','Orientasi','Peta konsep — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain.',2),
('edukasi-v012-parenting-21','Refleksi','Contoh kasus — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-parenting-21','Praktik','Latihan terarah — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-parenting-21','Praktik','Komunikasi dan diskusi — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-parenting-21','Praktik','Rencana tujuh hari — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-parenting-21','Evaluasi','Evaluasi dan langkah berikutnya — Komunikasi Orang Tua dan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-parenting-22','Orientasi','Tujuan belajar — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-parenting-22','Orientasi','Peta konsep — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain.',2),
('edukasi-v012-parenting-22','Refleksi','Contoh kasus — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-parenting-22','Praktik','Latihan terarah — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-parenting-22','Praktik','Komunikasi dan diskusi — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-parenting-22','Praktik','Rencana tujuh hari — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-parenting-22','Evaluasi','Evaluasi dan langkah berikutnya — Membangun Kebiasaan Anak','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-parenting-23','Orientasi','Tujuan belajar — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-parenting-23','Orientasi','Peta konsep — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain.',2),
('edukasi-v012-parenting-23','Refleksi','Contoh kasus — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-parenting-23','Praktik','Latihan terarah — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-parenting-23','Praktik','Komunikasi dan diskusi — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-parenting-23','Praktik','Rencana tujuh hari — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-parenting-23','Evaluasi','Evaluasi dan langkah berikutnya — Mendampingi Anak Menghafal Al-Qur’an','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-parenting-24','Orientasi','Tujuan belajar — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-parenting-24','Orientasi','Peta konsep — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain.',2),
('edukasi-v012-parenting-24','Refleksi','Contoh kasus — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-parenting-24','Praktik','Latihan terarah — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Amati respons anak terhadap satu perubahan rutinitas tanpa membandingkan dengan anak lain. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-parenting-24','Praktik','Komunikasi dan diskusi — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-parenting-24','Praktik','Rencana tujuh hari — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-parenting-24','Evaluasi','Evaluasi dan langkah berikutnya — Eksplorasi Minat dan Bakat','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-couple-25','Orientasi','Tujuan belajar — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-couple-25','Orientasi','Peta konsep — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama.',2),
('edukasi-v012-couple-25','Refleksi','Contoh kasus — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-couple-25','Praktik','Latihan terarah — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-couple-25','Praktik','Komunikasi dan diskusi — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-couple-25','Praktik','Rencana tujuh hari — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-couple-25','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Karakter Pasangan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-couple-26','Orientasi','Tujuan belajar — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-couple-26','Orientasi','Peta konsep — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama.',2),
('edukasi-v012-couple-26','Refleksi','Contoh kasus — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-couple-26','Praktik','Latihan terarah — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-couple-26','Praktik','Komunikasi dan diskusi — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-couple-26','Praktik','Rencana tujuh hari — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-couple-26','Evaluasi','Evaluasi dan langkah berikutnya — Komunikasi Suami Istri','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-couple-27','Orientasi','Tujuan belajar — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-couple-27','Orientasi','Peta konsep — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama.',2),
('edukasi-v012-couple-27','Refleksi','Contoh kasus — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-couple-27','Praktik','Latihan terarah — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-couple-27','Praktik','Komunikasi dan diskusi — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-couple-27','Praktik','Rencana tujuh hari — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-couple-27','Evaluasi','Evaluasi dan langkah berikutnya — Mengelola Konflik Rumah Tangga','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-couple-28','Orientasi','Tujuan belajar — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-couple-28','Orientasi','Peta konsep — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama.',2),
('edukasi-v012-couple-28','Refleksi','Contoh kasus — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-couple-28','Praktik','Latihan terarah — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Sepakati waktu diskusi, dengarkan kebutuhan pasangan dan rumuskan kesepakatan bersama. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-couple-28','Praktik','Komunikasi dan diskusi — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-couple-28','Praktik','Rencana tujuh hari — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-couple-28','Evaluasi','Evaluasi dan langkah berikutnya — Membangun Keluarga Produktif','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-career-29','Orientasi','Tujuan belajar — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-career-29','Orientasi','Peta konsep — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan keterampilan, minat, peluang dan bukti hasil kerja sebelum memilih langkah karier.',2),
('edukasi-v012-career-29','Refleksi','Contoh kasus — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-career-29','Praktik','Latihan terarah — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan keterampilan, minat, peluang dan bukti hasil kerja sebelum memilih langkah karier. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-career-29','Praktik','Komunikasi dan diskusi — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-career-29','Praktik','Rencana tujuh hari — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-career-29','Evaluasi','Evaluasi dan langkah berikutnya — Eksplorasi Pilihan Karier','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-career-30','Orientasi','Tujuan belajar — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-career-30','Orientasi','Peta konsep — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan keterampilan, minat, peluang dan bukti hasil kerja sebelum memilih langkah karier.',2),
('edukasi-v012-career-30','Refleksi','Contoh kasus — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-career-30','Praktik','Latihan terarah — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan keterampilan, minat, peluang dan bukti hasil kerja sebelum memilih langkah karier. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-career-30','Praktik','Komunikasi dan diskusi — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-career-30','Praktik','Rencana tujuh hari — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-career-30','Evaluasi','Evaluasi dan langkah berikutnya — Produktivitas Personal','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-career-31','Orientasi','Tujuan belajar — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-career-31','Orientasi','Peta konsep — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan keterampilan, minat, peluang dan bukti hasil kerja sebelum memilih langkah karier.',2),
('edukasi-v012-career-31','Refleksi','Contoh kasus — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-career-31','Praktik','Latihan terarah — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan keterampilan, minat, peluang dan bukti hasil kerja sebelum memilih langkah karier. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-career-31','Praktik','Komunikasi dan diskusi — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-career-31','Praktik','Rencana tujuh hari — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-career-31','Evaluasi','Evaluasi dan langkah berikutnya — Personal Branding','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-business-32','Orientasi','Tujuan belajar — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-business-32','Orientasi','Peta konsep — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis.',2),
('edukasi-v012-business-32','Refleksi','Contoh kasus — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-business-32','Praktik','Latihan terarah — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-business-32','Praktik','Komunikasi dan diskusi — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-business-32','Praktik','Rencana tujuh hari — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-business-32','Evaluasi','Evaluasi dan langkah berikutnya — Mengenal Potensi dalam Bisnis','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-business-33','Orientasi','Tujuan belajar — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-business-33','Orientasi','Peta konsep — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis.',2),
('edukasi-v012-business-33','Refleksi','Contoh kasus — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-business-33','Praktik','Latihan terarah — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-business-33','Praktik','Komunikasi dan diskusi — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-business-33','Praktik','Rencana tujuh hari — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-business-33','Evaluasi','Evaluasi dan langkah berikutnya — Membangun Tim','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-business-34','Orientasi','Tujuan belajar — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-business-34','Orientasi','Peta konsep — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis.',2),
('edukasi-v012-business-34','Refleksi','Contoh kasus — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-business-34','Praktik','Latihan terarah — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-business-34','Praktik','Komunikasi dan diskusi — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-business-34','Praktik','Rencana tujuh hari — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-business-34','Evaluasi','Evaluasi dan langkah berikutnya — Leadership','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-business-35','Orientasi','Tujuan belajar — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-business-35','Orientasi','Peta konsep — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis.',2),
('edukasi-v012-business-35','Refleksi','Contoh kasus — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-business-35','Praktik','Latihan terarah — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Uji kebutuhan pelanggan, biaya dan hasil sebelum memperbesar kegiatan bisnis. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-business-35','Praktik','Komunikasi dan diskusi — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-business-35','Praktik','Rencana tujuh hari — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-business-35','Evaluasi','Evaluasi dan langkah berikutnya — Strategi Komunikasi Penjualan','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-promotor-36','Orientasi','Tujuan belajar — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-promotor-36','Orientasi','Peta konsep — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan.',2),
('edukasi-v012-promotor-36','Refleksi','Contoh kasus — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-promotor-36','Praktik','Latihan terarah — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-promotor-36','Praktik','Komunikasi dan diskusi — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-promotor-36','Praktik','Rencana tujuh hari — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-promotor-36','Evaluasi','Evaluasi dan langkah berikutnya — Persiapan Menjadi Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-promotor-37','Orientasi','Tujuan belajar — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-promotor-37','Orientasi','Peta konsep — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan.',2),
('edukasi-v012-promotor-37','Refleksi','Contoh kasus — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-promotor-37','Praktik','Latihan terarah — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-promotor-37','Praktik','Komunikasi dan diskusi — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-promotor-37','Praktik','Rencana tujuh hari — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-promotor-37','Evaluasi','Evaluasi dan langkah berikutnya — Mendapatkan Klien Pertama','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-promotor-38','Orientasi','Tujuan belajar — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-promotor-38','Orientasi','Peta konsep — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan.',2),
('edukasi-v012-promotor-38','Refleksi','Contoh kasus — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-promotor-38','Praktik','Latihan terarah — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-promotor-38','Praktik','Komunikasi dan diskusi — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-promotor-38','Praktik','Rencana tujuh hari — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-promotor-38','Evaluasi','Evaluasi dan langkah berikutnya — Digital Marketing Promotor','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-promotor-39','Orientasi','Tujuan belajar — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-promotor-39','Orientasi','Peta konsep — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan.',2),
('edukasi-v012-promotor-39','Refleksi','Contoh kasus — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-promotor-39','Praktik','Latihan terarah — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-promotor-39','Praktik','Komunikasi dan diskusi — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-promotor-39','Praktik','Rencana tujuh hari — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-promotor-39','Evaluasi','Evaluasi dan langkah berikutnya — Teknik Follow-up Calon Klien','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('edukasi-v012-promotor-40','Orientasi','Tujuan belajar — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('edukasi-v012-promotor-40','Orientasi','Peta konsep — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan.',2),
('edukasi-v012-promotor-40','Refleksi','Contoh kasus — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('edukasi-v012-promotor-40','Praktik','Latihan terarah — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Gunakan tautan referral resmi, minta izin sebelum follow-up dan catat hasil tanpa menjanjikan pendapatan. Catat kondisi awal dan hasil percobaan.',4),
('edukasi-v012-promotor-40','Praktik','Komunikasi dan diskusi — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('edukasi-v012-promotor-40','Praktik','Rencana tujuh hari — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('edukasi-v012-promotor-40','Evaluasi','Evaluasi dan langkah berikutnya — Membangun Bisnis STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('akses-v012-01','Orientasi','Tujuan belajar — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('akses-v012-01','Orientasi','Peta konsep — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia.',2),
('akses-v012-01','Refleksi','Contoh kasus — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('akses-v012-01','Praktik','Latihan terarah — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia. Catat kondisi awal dan hasil percobaan.',4),
('akses-v012-01','Praktik','Komunikasi dan diskusi — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('akses-v012-01','Praktik','Rencana tujuh hari — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('akses-v012-01','Evaluasi','Evaluasi dan langkah berikutnya — Akses Basic — Mengenal STIFIn','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('akses-v012-02','Orientasi','Tujuan belajar — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('akses-v012-02','Orientasi','Peta konsep — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia.',2),
('akses-v012-02','Refleksi','Contoh kasus — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('akses-v012-02','Praktik','Latihan terarah — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia. Catat kondisi awal dan hasil percobaan.',4),
('akses-v012-02','Praktik','Komunikasi dan diskusi — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('akses-v012-02','Praktik','Rencana tujuh hari — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('akses-v012-02','Evaluasi','Evaluasi dan langkah berikutnya — Akses Personal Development','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('akses-v012-03','Orientasi','Tujuan belajar — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('akses-v012-03','Orientasi','Peta konsep — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia.',2),
('akses-v012-03','Refleksi','Contoh kasus — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('akses-v012-03','Praktik','Latihan terarah — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia. Catat kondisi awal dan hasil percobaan.',4),
('akses-v012-03','Praktik','Komunikasi dan diskusi — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('akses-v012-03','Praktik','Rencana tujuh hari — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('akses-v012-03','Evaluasi','Evaluasi dan langkah berikutnya — Akses Parenting','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('akses-v012-04','Orientasi','Tujuan belajar — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('akses-v012-04','Orientasi','Peta konsep — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia.',2),
('akses-v012-04','Refleksi','Contoh kasus — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('akses-v012-04','Praktik','Latihan terarah — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia. Catat kondisi awal dan hasil percobaan.',4),
('akses-v012-04','Praktik','Komunikasi dan diskusi — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('akses-v012-04','Praktik','Rencana tujuh hari — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('akses-v012-04','Evaluasi','Evaluasi dan langkah berikutnya — Akses Couple','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7),
('akses-v012-05','Orientasi','Tujuan belajar — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Tuliskan satu tujuan yang dapat diukur dan alasan memilih kelas ini.',1),
('akses-v012-05','Orientasi','Peta konsep — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia.',2),
('akses-v012-05','Refleksi','Contoh kasus — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu situasi nyata terkait topik ini. Catat konteks, tindakan dan hasil; bedakan fakta dari dugaan.',3),
('akses-v012-05','Praktik','Latihan terarah — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Buka daftar kelas dalam paket, pilih kelas sesuai kebutuhan dan hubungi pengelola bila akses tidak tersedia. Catat kondisi awal dan hasil percobaan.',4),
('akses-v012-05','Praktik','Komunikasi dan diskusi — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Susun tiga pertanyaan untuk pendamping. Jelaskan kebutuhan Anda tanpa membagikan data pribadi pihak lain.',5),
('akses-v012-05','Praktik','Rencana tujuh hari — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Pilih satu tindakan kecil setiap hari, catat durasi dan hasil. Ubah strategi jika tidak membantu.',6),
('akses-v012-05','Evaluasi','Evaluasi dan langkah berikutnya — Akses Business & Career','Video sementara untuk uji tampilan; bukan video khusus materi ini.

Bandingkan hasil dengan tujuan awal. Tulis satu hal yang berhasil, satu kendala dan satu langkah berikutnya.',7)
), missing AS (
 SELECT p.id, s.module,s.title,s.body,s.slot, coalesce((SELECT max(l.position) FROM learning_lessons l WHERE l.product_id=p.id),0) AS base
 FROM seed s JOIN learning_products p ON p.slug=s.slug
 WHERE p.state IN ('draft','published') AND p.source_product_key IS NULL AND p.kind IN ('course','bundle')
 AND NOT EXISTS (SELECT 1 FROM learning_lessons l WHERE l.product_id=p.id AND l.title=s.title)
)
INSERT INTO learning_lessons(product_id,module,title,kind,body,url,position,state,required)
SELECT id,module,title,'video',body,'https://www.youtube.com/watch?v=wp97rjNjuNg&list=PL3E3fJXNQt8MK_j1jevMcAVAL-lfk-DOv',base+slot,CASE WHEN EXISTS (SELECT 1 FROM learning_products p WHERE p.id=missing.id AND p.state='published') THEN 'published' ELSE 'draft' END,false FROM missing;
COMMIT;
