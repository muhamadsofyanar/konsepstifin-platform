-- NULL preserves all earlier orders. Only paid digital checkouts select Doit.
ALTER TABLE commerce_orders ADD COLUMN IF NOT EXISTS doit JSONB;
CREATE UNIQUE INDEX IF NOT EXISTS commerce_doit_invoice ON commerce_orders ((doit->>'id')) WHERE doit IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS commerce_doit_event ON commerce_orders ((doit->>'event')) WHERE doit IS NOT NULL;
