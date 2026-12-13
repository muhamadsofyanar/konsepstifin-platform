BEGIN;
-- Fill only missing visible lessons. Preserve existing lessons, grants and progress.
LOCK TABLE learning_products IN SHARE MODE;
LOCK TABLE learning_lessons IN SHARE ROW EXCLUSIVE MODE;
UPDATE learning_lessons SET url='https://www.youtube.com/watch?v=n8PLMLUIfi0'
WHERE url='https://www.youtube.com/watch?v=wp97rjNjuNg&list=PL3E3fJXNQt8MK_j1jevMcAVAL-lfk-DOv' AND kind='video'
AND (body LIKE 'Video sementara%' OR body LIKE 'Materi latihan sementara%');
WITH targets AS (
 SELECT p.id,p.title,p.state,
 (SELECT count(*) FROM learning_lessons l WHERE l.product_id=p.id AND (l.state='published' OR (p.state='draft' AND l.state='draft'))) AS n,
 coalesce((SELECT max(l.position) FROM learning_lessons l WHERE l.product_id=p.id),0) AS base
 FROM learning_products p WHERE p.state IN ('draft','published') AND p.kind IN ('course','bundle') AND p.source_product_key IS NULL
), topics(slot,module,title,body) AS (VALUES
 (1,'Orientasi','Tujuan pembelajaran','Tentukan kebutuhan Anda, tuliskan satu tujuan terukur dan kondisi awal.'),
 (2,'Orientasi','Peta kebutuhan','Daftar tiga pertanyaan tentang topik kelas. Pisahkan fakta, asumsi dan informasi yang perlu diperiksa.'),
 (3,'Refleksi','Studi kasus','Pilih situasi nyata yang relevan. Catat konteks, pilihan tindakan dan konsekuensinya.'),
 (4,'Praktik','Latihan penerapan','Pilih satu tindakan kecil yang aman, tentukan ukuran hasil dan bandingkan dengan kondisi awal.'),
 (5,'Praktik','Diskusi pendamping','Susun pertanyaan untuk pendamping tentang kesulitan Anda. Jangan bagikan data pribadi orang lain tanpa izin.'),
 (6,'Praktik','Rencana tujuh hari','Jadwalkan latihan harian singkat, catat hasil dan sesuaikan langkah jika diperlukan.'),
 (7,'Evaluasi','Evaluasi pembelajaran','Bandingkan hasil dengan tujuan awal. Catat keberhasilan, kendala dan langkah berikutnya.')
), candidates AS (
 SELECT t.*,s.slot,s.module,s.title AS topic,s.body,row_number() OVER (PARTITION BY t.id ORDER BY s.slot) AS rn
 FROM targets t CROSS JOIN topics s WHERE t.n<7 AND NOT EXISTS (SELECT 1 FROM learning_lessons l WHERE l.product_id=t.id AND l.title='Latihan tambahan '||s.slot||' — '||s.title||' — '||t.title AND (l.state='published' OR (t.state='draft' AND l.state='draft')))
)
INSERT INTO learning_lessons(product_id,module,title,kind,body,url,position,state,required)
SELECT id,module,'Latihan tambahan '||slot||' — '||topic||' — '||title,'video', 'Materi latihan sementara untuk '||title||'. Video hanya untuk uji tampilan, bukan materi resmi. '||body,'https://www.youtube.com/watch?v=n8PLMLUIfi0',base+rn, state,false FROM candidates WHERE rn<=7-n;
COMMIT;
