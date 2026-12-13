SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
LOCK TABLE learning_products,learning_lessons IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_schema='public' AND table_name='learning_lessons' AND column_name='academy_exam') THEN
 RAISE EXCEPTION 'Skema Dashboard 13 belum ditemukan. Jangan menjalankan aktivasi lama secara otomatis.';
 END IF;
END $$;
CREATE TEMP TABLE draft14 ON COMMIT DROP AS
 SELECT * FROM jsonb_to_recordset('__LESSONS__'::jsonb) AS t(slug text,old text,mod text,digest text,heading text,chapter text,body text,pos int);
CREATE TEMP TABLE offer14 ON COMMIT DROP AS
 SELECT * FROM jsonb_to_recordset('__PRODUCTS__'::jsonb) AS t(slug text,old text,headline text,sub text,previous text,description text);
CREATE TEMP TABLE affected14 ON COMMIT DROP AS
 SELECT l.id,l.product_id,d.* FROM draft14 d JOIN learning_products p USING(slug)
 JOIN learning_lessons l ON l.product_id=p.id AND l.module=d.mod AND l.title=d.old AND md5(l.body)=d.digest
 WHERE p.state='published' AND l.state='published' AND l.kind='text' AND NOT l.preview
 AND NOT EXISTS(SELECT FROM learning_lessons a WHERE a.product_id=p.id AND a.id<>l.id AND a.state<>'archived' AND lower(trim(a.title)) IN(lower(trim(d.heading)),lower(trim(d.old))));
UPDATE learning_lessons l SET module=a.chapter,title=a.heading,body=coalesce(a.body,l.body),position=a.pos
 FROM affected14 a WHERE l.id=a.id;
-- Additional class in the user's deployment. Leave the original media and manual content intact.
UPDATE learning_lessons l SET module=CASE WHEN l.position=2000 THEN 'Bab 3 · Evaluasi akhir' WHEN l.position IN(1001,1002) THEN 'Bab 2 · Praktik' ELSE 'Bab 1 · Persiapan' END,
 title=CASE l.title WHEN 'WSL 1 · Praktik 1' THEN 'Memahami istilah dengan contoh' WHEN 'WSL 1 · Praktik 2' THEN 'Menguji saran karier' WHEN 'Ujian · WSL 1' THEN 'Ujian persiapan WSL 1' ELSE 'Pengantar sebelum workshop' END
 FROM learning_products p WHERE p.id=l.product_id AND lower(trim(p.title))='persiapan wsl 1' AND p.kind='course' AND p.state='published' AND l.state='published'
 AND ((l.module='Modul 1' AND lower(l.title)='pendahuluan') OR (l.module='Lokakarya' AND l.position in (1001,1002) AND l.title IN('WSL 1 · Praktik 1','WSL 1 · Praktik 2')) OR (l.module='Evaluasi akhir' AND l.title='Ujian · WSL 1' AND l.position=2000));
UPDATE learning_products p SET title=o.headline,
 description=CASE WHEN md5(p.description)=o.previous AND o.description<>'' THEN o.description ELSE p.description END,
 access_heading=CASE WHEN trim(p.access_heading)='' THEN o.sub ELSE p.access_heading END,updated_at=now()
 FROM offer14 o WHERE p.slug=o.slug AND p.title=o.old AND p.state='published'
 AND (p.title<>o.headline OR (md5(p.description)=o.previous AND o.description<>'' AND p.description<>o.description) OR trim(p.access_heading)='')
 AND NOT EXISTS(SELECT FROM learning_products b WHERE b.id<>p.id AND lower(trim(b.title))=lower(trim(o.headline)) AND b.state<>'archived');
UPDATE learning_products SET title='Persiapan WSL 1', access_heading=CASE WHEN trim(access_heading)='' THEN 'Persiapan peserta sebelum workshop tingkat pertama' ELSE access_heading END
 WHERE title='persiapan wsl 1' AND kind='course' AND state='published' AND (SELECT count(*) FROM learning_products WHERE lower(trim(title))='persiapan wsl 1' AND state<>'archived')=1;
CREATE TEMP TABLE report14 ON COMMIT DROP AS SELECT
 (SELECT count(*) FROM affected14) AS sesi_diperbarui,
 count(distinct p.id) AS produk_dengan_bab,count(*) AS materi_termasuk_ujian,count(l.academy_exam) AS ujian
 FROM learning_products p JOIN learning_lessons l ON l.product_id=p.id
 WHERE l.module LIKE 'Bab %' AND l.state='published' AND p.state='published';
CREATE TEMP TABLE review14 ON COMMIT DROP AS
 SELECT p.slug,p.title,p.kind,p.state,count(l.id) filter(where l.state='published' and l.module NOT LIKE 'Bab %') AS sesi_khusus
 FROM learning_products p LEFT JOIN learning_lessons l ON l.product_id=p.id
 WHERE p.kind IN('course','bundle','ebook') AND p.state<>'archived'
 GROUP BY p.id HAVING p.state='draft' OR (p.kind<>'ebook' AND (count(l.id) filter(where l.state='published' and l.module NOT LIKE 'Bab %')>0 OR count(l.id)=0));
