ALTER TABLE learning_products ADD COLUMN IF NOT EXISTS access_heading text NOT NULL DEFAULT '';
ALTER TABLE learning_products ADD COLUMN IF NOT EXISTS access_instructions text NOT NULL DEFAULT '';
