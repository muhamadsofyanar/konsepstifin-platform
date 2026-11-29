BEGIN;
WITH revision AS (
  INSERT INTO public_product_migrations (revision)
  VALUES ('central-test-prices-020')
  ON CONFLICT DO NOTHING
  RETURNING revision
)
UPDATE public_products
SET price = CASE product_key WHEN 'tesPersonal' THEN 'Rp650.000' ELSE 'Rp1.200.000' END,
    updated_at = now()
WHERE product_key IN ('tesPersonal', 'tesPasangan')
  AND EXISTS (SELECT 1 FROM revision);

UPDATE learning_products AS product
SET price = replace(substring(catalog.price FROM 3), '.', '')::bigint
FROM public_products AS catalog
WHERE product.source_product_key = catalog.product_key
  AND catalog.product_key IN ('tesPersonal', 'tesPasangan')
  AND catalog.price IN ('Rp650.000', 'Rp1.200.000')
  AND product.price <> replace(substring(catalog.price FROM 3), '.', '')::bigint;
COMMIT;
