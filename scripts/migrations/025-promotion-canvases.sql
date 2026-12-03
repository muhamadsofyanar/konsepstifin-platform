BEGIN;

CREATE TABLE IF NOT EXISTS promotion_canvases (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (length(slug) BETWEEN 1 AND 100 AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 160),
  kind TEXT NOT NULL CHECK (kind IN ('product', 'lead_magnet', 'standalone', 'redirect', 'rotator', 'homepage')),
  product_id BIGINT REFERENCES learning_products(id),
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published')),
  affiliate_visible BOOLEAN NOT NULL DEFAULT false,
  content JSONB NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(content) = 'object'),
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (kind <> 'product' OR product_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS promotion_canvases_product_idx ON promotion_canvases(product_id);
CREATE TABLE IF NOT EXISTS promotion_canvas_variants (
  rotator_id BIGINT NOT NULL REFERENCES promotion_canvases(id),
  variant_id BIGINT NOT NULL REFERENCES promotion_canvases(id),
  weight INTEGER NOT NULL CHECK (weight BETWEEN 1 AND 10000),
  PRIMARY KEY (rotator_id, variant_id),
  CHECK (rotator_id <> variant_id)
);

-- The application uses its regular homepage whenever this view is empty.
CREATE TABLE IF NOT EXISTS promotion_homepage_selection (
  singleton BOOLEAN PRIMARY KEY DEFAULT true CHECK (singleton),
  canvas_id BIGINT NOT NULL REFERENCES promotion_canvases(id)
);

CREATE OR REPLACE VIEW promotion_active_homepage AS
SELECT c.* FROM promotion_homepage_selection s
JOIN promotion_canvases c ON c.id = s.canvas_id
LEFT JOIN learning_products p ON p.id = c.product_id
WHERE c.kind = 'homepage' AND c.state = 'published'
  AND (c.product_id IS NULL OR p.state = 'published');

CREATE OR REPLACE VIEW promotion_affiliate_canvases AS
SELECT c.* FROM promotion_canvases c
LEFT JOIN learning_products p ON p.id = c.product_id
WHERE c.state = 'published' AND c.affiliate_visible
  AND (c.product_id IS NULL OR p.state = 'published');

COMMIT;
