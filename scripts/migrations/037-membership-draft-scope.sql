BEGIN;
-- Draft scope only; no sales or access grants are enabled by this migration.
CREATE TABLE IF NOT EXISTS learning_bundle_items (
 bundle_id bigint NOT NULL REFERENCES learning_products(id) ON DELETE CASCADE,
 course_id bigint NOT NULL REFERENCES learning_products(id) ON DELETE RESTRICT,
 PRIMARY KEY(bundle_id,course_id), CHECK(bundle_id<>course_id)
);
WITH scopes(bundle_slug,pattern) AS (VALUES
 ('akses-v012-01','edukasi-v012-fundamental-0[12]'),
 ('akses-v012-02','edukasi-v012-(fundamental|personal)-[0-9]+'),
 ('akses-v012-03','edukasi-v012-parenting-[0-9]+'),
 ('akses-v012-04','edukasi-v012-couple-[0-9]+'),
 ('akses-v012-05','edukasi-v012-(business|career)-[0-9]+')
)
INSERT INTO learning_bundle_items(bundle_id,course_id)
SELECT b.id,c.id FROM scopes s JOIN learning_products b ON b.slug=s.bundle_slug
JOIN learning_products c ON c.slug ~ ('^'||s.pattern||'$')
WHERE b.kind='bundle' AND b.state='draft' AND c.kind='course' AND c.source_product_key IS NULL
AND NOT EXISTS (SELECT 1 FROM learning_bundle_items i WHERE i.bundle_id=b.id)
ON CONFLICT DO NOTHING;
COMMIT;
