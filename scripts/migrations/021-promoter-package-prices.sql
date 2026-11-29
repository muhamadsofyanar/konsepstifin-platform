BEGIN;
WITH revision AS (
  INSERT INTO public_product_migrations (revision)
  VALUES ('promoter-package-prices-021')
  ON CONFLICT DO NOTHING
  RETURNING revision
),
prices(product_key, display_price, amount) AS (
  VALUES ('wsl1', 'Rp750.000', 750000),
         ('wsl2', 'Rp4.500.000', 4500000),
         ('idDanAlat', 'Rp4.500.000', 4500000),
         ('paketPromotor', 'Rp8.500.000', 8500000)
),
updated_catalog AS (
  UPDATE public_products AS product
  SET price = prices.display_price, updated_at = now()
  FROM prices
  WHERE product.product_key = prices.product_key
    AND EXISTS (SELECT 1 FROM revision)
  RETURNING product.product_key, prices.amount
)
UPDATE learning_products AS product
SET price = updated_catalog.amount
FROM updated_catalog
WHERE product.source_product_key = updated_catalog.product_key;
COMMIT;
