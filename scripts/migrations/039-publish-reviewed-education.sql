BEGIN;
-- Explicit operator approval required. Review text and prices before executing.
CREATE TEMP TABLE ready_education ON COMMIT DROP AS
SELECT p.id FROM learning_products p WHERE p.slug ~ '^edukasi-v012-(fundamental|personal|parenting|couple|career|business|promotor)-[0-9]{2}$'
AND p.state='draft' AND p.kind='course' AND p.source_product_key IS NULL AND p.price>=0
AND (SELECT count(*) FROM learning_lessons l WHERE l.product_id=p.id)=3
AND (SELECT count(DISTINCT l.position) FROM learning_lessons l WHERE l.product_id=p.id AND l.position BETWEEN 1 AND 3 AND l.kind='text' AND l.state IN ('draft','published') AND length(trim(l.body))>=180)=3;
UPDATE learning_lessons SET state='published' WHERE product_id IN (SELECT id FROM ready_education) AND state='draft';
UPDATE learning_products SET state='published', description=replace(description,'Materi edukasi internal untuk ditinjau','Materi bacaan dan latihan refleksi') WHERE id IN (SELECT id FROM ready_education);
-- Only already configured bundles; never convert a live course or alter existing grants.
UPDATE learning_products b SET state='published' WHERE b.slug ~ '^akses-v012-0[1-5]$' AND b.kind='bundle' AND b.state='draft' AND b.source_product_key IS NULL
AND EXISTS (SELECT 1 FROM learning_bundle_items i WHERE i.bundle_id=b.id)
AND NOT EXISTS (SELECT 1 FROM learning_bundle_items i JOIN learning_products c ON c.id=i.course_id WHERE i.bundle_id=b.id AND (c.kind<>'course' OR c.state<>'published' OR c.source_product_key IS NOT NULL OR NOT EXISTS (SELECT 1 FROM learning_lessons l WHERE l.product_id=c.id AND l.state='published')));
COMMIT;
