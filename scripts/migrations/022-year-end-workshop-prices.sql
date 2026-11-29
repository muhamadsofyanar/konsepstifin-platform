BEGIN;
WITH revision AS (
  INSERT INTO public_product_migrations (revision)
  VALUES ('year-end-workshop-prices-022')
  ON CONFLICT DO NOTHING
  RETURNING revision
)
UPDATE platform_promotion_settings
SET config = jsonb_set(
      config,
      '{workshopPrices}',
      COALESCE(config->'workshopPrices', '{}'::jsonb)
        || '{"wsl1":750000,"wsl2":4500000,"idDanAlat":4500000,"paketPromotor":8500000}'::jsonb
    ),
    updated_at = now()
WHERE id = 1 AND EXISTS (SELECT 1 FROM revision);
COMMIT;
