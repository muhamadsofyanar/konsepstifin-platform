BEGIN;
-- Publish only the two free introductory courses after 028–030.
-- Paid drafts and bundles are deliberately excluded.
CREATE TEMP TABLE ready_intro ON COMMIT DROP AS
SELECT p.id FROM learning_products p
WHERE p.slug IN ('edukasi-v012-fundamental-01','edukasi-v012-fundamental-02')
AND p.state='draft' AND p.kind='course' AND p.price=0 AND p.source_product_key IS NULL
AND p.description LIKE '%Materi edukasi internal untuk ditinjau%'
AND (SELECT count(*) FROM learning_lessons l WHERE l.product_id=p.id)=3
AND (SELECT count(DISTINCT l.position) FROM learning_lessons l WHERE l.product_id=p.id AND l.position BETWEEN 1 AND 3 AND l.kind='text' AND l.state='draft' AND length(trim(l.body))>=40)=3;
UPDATE learning_lessons SET state='published' WHERE product_id IN (SELECT id FROM ready_intro);
UPDATE learning_products SET state='published',description=replace(description,'Materi edukasi internal untuk ditinjau','Kelas pengantar gratis berbasis bacaan dan latihan refleksi') WHERE id IN (SELECT id FROM ready_intro);
COMMIT;
