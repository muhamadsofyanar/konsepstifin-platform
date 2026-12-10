BEGIN;
ALTER TABLE learning_grants DROP CONSTRAINT IF EXISTS learning_grants_purchase_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS learning_grants_purchase_product_uidx ON learning_grants(purchase_id,product_id);
COMMIT;
