SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
LOCK TABLE learning_products,learning_lessons,learning_grants,learning_certificates IN SHARE ROW EXCLUSIVE MODE;
ALTER TABLE learning_lessons ADD COLUMN IF NOT EXISTS academy_exam jsonb;
CREATE TEMP TABLE roster(promoter_code text primary key,full_name text) ON COMMIT DROP;
INSERT INTO roster VALUES
('BKS-HRA-40', 'Muhamad Sofyan AR'),
('KHU-ABU-01', 'Fauzi Abdul Rohim M.T.'),
('KHU-ABU-02', 'Muhammad Galang Rusdiansyah'),
('KHU-ABU-03', 'Mujahid Ayyasy Alfaqih'),
('KHU-ABU-04', 'Mochamad Rizki Ismail'),
('KHU-ABU-05', 'Gunawan Mansur'),
('KHU-ABU-06', 'Muchamad Luqman'),
('KHU-ABU-07', 'Ridwan Setiawan'),
('KHU-ABU-08', 'Fadlan Ahya Imani'),
('KHU-ABU-09', 'Fitriani'),
('KHU-ABU-10', 'Yeni Sri Yulianti');
CREATE TEMP TABLE cohort ON COMMIT DROP AS
 SELECT a.user_id,r.* FROM roster r JOIN platform_promoter_accounts a USING(promoter_code)
 JOIN platform_users u ON u.id=a.user_id AND u.active
 JOIN platform_user_roles x ON x.user_id=u.id AND x.role='promoter';
DO $$ BEGIN
 IF (SELECT count(*) FROM cohort)<>11 THEN
 RAISE EXCEPTION 'Tidak ada 11 akun aktif berperan promotor. Periksa kode %', (SELECT string_agg(promoter_code,', ') FROM roster WHERE promoter_code NOT IN (SELECT promoter_code FROM cohort));
 END IF;
END $$;
CREATE TEMP TABLE cases ON COMMIT DROP AS
 SELECT * FROM jsonb_to_recordset('__CASES__'::jsonb) AS x(key text,theme text,practice jsonb,exam jsonb);
-- Only archive unreferenced copies whose entire useful syllabus exists on a stronger product.
CREATE TEMP TABLE copies ON COMMIT DROP AS
 WITH ranked AS (
 SELECT p.*,first_value(p.id) OVER(PARTITION BY lower(trim(p.title)),p.price,p.access_days,p.kind
 ORDER BY (p.slug LIKE 'edukasi-v012-%') DESC,
 (SELECT count(*) FROM learning_lessons l WHERE l.product_id=p.id AND l.state<>'archived' AND trim(l.body) !~* '^(Video sementara|Materi latihan sementara)') DESC,
 (p.state='published') DESC,length(p.description) DESC,p.id) keeper
 FROM learning_products p WHERE p.kind='course' AND p.state<>'archived' AND p.source_product_key IS NULL
 ) SELECT r.id FROM ranked r WHERE id<>keeper AND r.slug NOT LIKE 'edukasi-v012-%'
 AND NOT EXISTS(SELECT FROM learning_grants WHERE product_id=r.id)
 AND NOT EXISTS(SELECT FROM learning_purchases WHERE product_id=r.id)
 AND NOT EXISTS(SELECT FROM learning_certificates WHERE product_id=r.id)
 AND NOT EXISTS(SELECT FROM learning_coupons WHERE product_id=r.id)
 AND NOT EXISTS(SELECT FROM promotion_canvases WHERE product_id=r.id)
 AND NOT EXISTS(SELECT FROM learning_bundle_items WHERE course_id=r.id)
 AND NOT EXISTS(SELECT FROM learning_lessons a WHERE a.product_id=r.id AND a.state<>'archived' AND trim(a.body) !~* '^(Video sementara|Materi latihan sementara)' AND NOT EXISTS(
 SELECT FROM learning_lessons b WHERE b.product_id=r.keeper AND b.state<>'archived' AND (a.title,a.module,a.body,a.url,a.file_path,a.kind,a.preview,a.required,a.unlock_days)=(b.title,b.module,b.body,b.url,b.file_path,b.kind,b.preview,b.required,b.unlock_days)));
UPDATE learning_products SET state='archived',updated_at=now() WHERE id IN(SELECT id FROM copies);
CREATE TEMP TABLE scope ON COMMIT DROP AS
 SELECT id,slug,title,kind,source_product_key,CASE
 WHEN source_product_key IS NOT NULL THEN source_product_key
 WHEN slug LIKE 'edukasi-v012-promotor-%' THEN slug
 WHEN slug LIKE 'edukasi-v012-%' THEN split_part(slug,'-',3)
 WHEN slug LIKE 'akses-v012-%' THEN CASE right(slug,2) WHEN '03' THEN 'parenting' WHEN '04' THEN 'couple' WHEN '05' THEN 'business' ELSE 'fundamental' END
 WHEN title ~* 'wsl *1' THEN 'wsl1' WHEN title ~* 'wsl *2' THEN 'wsl2' WHEN title ~* 'bisnis|business|marketing' THEN 'business' ELSE 'fundamental' END AS topic
 FROM learning_products WHERE state<>'archived' AND
 (source_product_key IN ('wsl1','wsl2','wst','idDanAlat') OR (source_product_key IS NULL AND kind IN ('course','bundle')));
CREATE TEMP TABLE targets ON COMMIT DROP AS SELECT * FROM scope WHERE source_product_key IS NOT NULL OR slug ~ '^edukasi-v012-(fundamental|business|career|promotor)-[0-9]{2}$';
DO $$ BEGIN
 IF (SELECT count(*) FROM targets WHERE source_product_key IS NOT NULL)<>4 OR
 (SELECT count(*) FROM targets WHERE slug ~ '^edukasi-v012-promotor-(36|37|38|39|40)$')<>5
 THEN RAISE EXCEPTION 'Kelas inti hilang atau diarsipkan'; END IF;
END $$;
-- Preserve IDs of incomplete lessons and existing file/link destinations.
UPDATE learning_lessons l SET body='Gunakan sesi “'||l.title||'” untuk membahas '||p.title||'. Catat satu contoh nyata, satu pengecualian dan satu tindakan yang dapat diperiksa dalam tujuh hari.'
 FROM scope p WHERE p.id=l.product_id AND l.state<>'archived' AND (btrim(l.body) ~* '^(as(d|a)[asd]*|test|dummy|lorem ipsum)$' OR (trim(l.body)='' AND l.kind='text'));
UPDATE learning_lessons l SET state='archived' FROM scope p WHERE p.id=l.product_id AND l.state<>'archived' AND
 btrim(l.body) ~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )';
-- Only collapse equivalent content with the same visibility, timing and resources.
CREATE TEMP TABLE redundant ON COMMIT DROP AS
 SELECT id,keeper FROM (SELECT l.id,first_value(l.id) OVER(PARTITION BY product_id,lower(trim(module)),lower(trim(l.title)),trim(body),kind,url,file_path,preview,unlock_days
 ORDER BY required DESC,(state='published') DESC,l.id) keeper FROM learning_lessons l
 WHERE product_id IN(SELECT id FROM scope) AND state<>'archived' AND academy_exam IS NULL) t WHERE id<>keeper;
INSERT INTO learning_progress(user_id,lesson_id,completed_at)
 SELECT user_id,keeper,completed_at FROM learning_progress JOIN redundant ON lesson_id=id ON CONFLICT DO NOTHING;
UPDATE learning_lessons SET state='archived' WHERE id IN(SELECT id FROM redundant);
UPDATE learning_grants g SET last_lesson_id=r.keeper FROM redundant r WHERE g.last_lesson_id=r.id;
UPDATE learning_lessons l SET state='published' FROM scope p WHERE l.product_id=p.id AND l.state='draft'
 AND (l.kind='text' OR (l.kind IN ('video','link') AND l.url LIKE 'https://%') OR (l.kind='file' AND file_path<>''));
CREATE TEMP TABLE track ON COMMIT DROP AS
 SELECT p.*,c.theme,c.practice,c.exam FROM scope p JOIN cases c ON c.key=p.topic
;
CREATE TEMP TABLE applied ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset('__APPLIED__'::jsonb) AS x(num text,title text,body text,item jsonb);
UPDATE track t SET exam=jsonb_set(t.exam,'{0}',a.item)
 FROM applied a WHERE t.slug LIKE 'edukasi-v012-%' AND right(t.slug,2)=a.num;
INSERT INTO learning_lessons(product_id,module,title,body,kind,state,position,required)
 SELECT t.id,'Studi kasus','Kasus · '||a.title,a.body,'text','published',900,true FROM track t JOIN applied a ON right(t.slug,2)=a.num
 WHERE t.slug LIKE 'edukasi-v012-%' AND NOT EXISTS(SELECT FROM learning_lessons l WHERE l.product_id=t.id AND l.title='Kasus · '||a.title);
INSERT INTO learning_lessons(product_id,module,title,body,kind,state,position,required)
 SELECT id,'Lokakarya',theme||' · Praktik '||n, 'Fokus sesi — '||title||E'\n\n'||part||E'\n\nHasil yang dikumpulkan untuk refleksi pribadi\nTuliskan keputusan Anda, alasannya, dan satu hal yang masih perlu diperiksa. Gunakan data rekaan.', 'text','published', (1000+n)::int,true
 FROM track t CROSS JOIN LATERAL jsonb_array_elements_text(practice) WITH ORDINALITY a(part,n)
 WHERE NOT EXISTS(SELECT FROM learning_lessons l WHERE l.product_id=t.id AND l.module='Lokakarya' AND l.title=theme||' · Praktik '||n);
INSERT INTO learning_lessons(product_id,module,title,body,kind,state,position,required,academy_exam)
 SELECT id,'Evaluasi akhir','Ujian · '||theme,'Jawab tiga soal berdasarkan latihan. Minimal dua jawaban tepat. Anda dapat mencoba lagi.', 'text','published',2000,true,exam
 FROM track t WHERE NOT EXISTS(SELECT FROM learning_lessons l WHERE l.product_id=t.id AND l.title='Ujian · '||theme);
UPDATE learning_lessons SET required=true WHERE state='published' AND product_id IN(SELECT id FROM scope) AND body LIKE '%Outline sesi%' AND NOT preview;
UPDATE learning_products p SET state='published',updated_at=now() WHERE state='draft' AND id IN(SELECT id FROM scope)
 AND EXISTS(SELECT FROM learning_lessons l WHERE l.product_id=p.id AND l.state='published' AND l.academy_exam IS NULL)
 AND (kind<>'bundle' OR EXISTS(SELECT FROM learning_bundle_items WHERE bundle_id=p.id));
CREATE TEMP TABLE requirements ON COMMIT DROP AS
 SELECT product_id,jsonb_agg(id ORDER BY position,id) ids FROM learning_lessons WHERE state='published' AND required AND product_id IN(SELECT id FROM scope) GROUP BY product_id;
-- Update active snapshots only. Keep previously required non-placeholder archived content.
UPDATE learning_grants g SET required_lessons=(
 SELECT coalesce(jsonb_agg(l.id ORDER BY position,l.id),'[]') FROM learning_lessons l WHERE l.product_id=g.product_id AND
 ((l.state='published' AND l.required) OR (g.required_lessons @> to_jsonb(l.id) AND l.id NOT IN(SELECT id FROM redundant) AND trim(l.body) !~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )')))
 WHERE g.product_id IN(SELECT id FROM scope) AND status='active' AND (expires_at IS NULL OR expires_at>now());
DO $$ BEGIN
 IF EXISTS(SELECT FROM targets t LEFT JOIN requirements r ON r.product_id=t.id WHERE r.ids IS NULL)
 THEN RAISE EXCEPTION 'Materi wajib tidak tersedia'; END IF;
 IF EXISTS(SELECT FROM learning_grants g JOIN cohort a USING(user_id) JOIN targets t ON t.id=g.product_id WHERE g.status<>'active' AND NOT EXISTS(SELECT FROM learning_grants v WHERE v.user_id=g.user_id AND v.product_id=t.id AND v.status='active' AND (v.expires_at IS NULL OR v.expires_at>now())))
 THEN RAISE EXCEPTION 'Akses pernah dicabut atau ditangguhkan. Tinjau hak akses terlebih dahulu'; END IF;
END $$;
INSERT INTO learning_grants(user_id,product_id,source,reason,required_lessons)
 SELECT user_id,id,'admin','P05 · Pengakuan promotor pra-aplikasi',ids FROM cohort CROSS JOIN targets t JOIN requirements r ON r.product_id=t.id
 WHERE NOT EXISTS(SELECT FROM learning_grants g WHERE g.user_id=cohort.user_id AND g.product_id=t.id AND status='active' AND (expires_at IS NULL OR expires_at>now()));
INSERT INTO learning_certificates(code,user_id,product_id,participant_name,program_name)
 SELECT 'KS-RPL-'||gen_random_uuid(),user_id,id,full_name,title FROM cohort CROSS JOIN targets
 WHERE source_product_key IN('wsl1','wsl2','idDanAlat') OR slug='edukasi-v012-promotor-36'
 ON CONFLICT(user_id,product_id) DO NOTHING;
CREATE TEMP TABLE academy_report ON COMMIT DROP AS SELECT count(distinct p.id) products,count(*) lessons,count(academy_exam) exams,
 (SELECT count(*) FROM redundant) duplicates,(SELECT count(*) FROM copies) duplicate_products,(SELECT count(*) FROM targets) per_promoter
 FROM learning_lessons l JOIN scope p ON p.id=l.product_id WHERE l.state='published';
UPDATE learning_products SET access_heading='',access_instructions='' WHERE id IN(SELECT id FROM scope)
 AND lower(trim(access_heading)) ~ '^a[asd]{3,}$' AND lower(trim(access_instructions)) ~ '^a[asd]{3,}$';
UPDATE learning_products p SET description=b.body, updated_at=now() FROM outline_bundle b
 WHERE p.slug=b.slug AND p.kind='bundle' AND p.state='published'
 AND p.description LIKE 'Rancangan paket akses%'
 AND (SELECT array_agg(c.slug ORDER BY c.slug) FROM learning_bundle_items i JOIN learning_products c ON c.id=i.course_id WHERE i.bundle_id=p.id)=(SELECT array_agg(v ORDER BY v) FROM unnest(b.items) v);
