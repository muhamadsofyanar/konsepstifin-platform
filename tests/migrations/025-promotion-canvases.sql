-- Run after migration 025 in a disposable test database using psql -v ON_ERROR_STOP=1.
BEGIN;
DO $$
DECLARE
  pid bigint;
  first_id bigint;
  second_id bigint;
BEGIN
  INSERT INTO learning_products (slug,title,kind,state,price)
    VALUES ('test-' || txid_current(),'Uji','course','published',0) RETURNING id INTO pid;
  INSERT INTO promotion_canvases (slug,name,kind,product_id,affiliate_visible)
    VALUES ('first-' || txid_current(),'Pertama','product',pid,true) RETURNING id INTO first_id;
  IF EXISTS (SELECT 1 FROM promotion_affiliate_canvases WHERE id=first_id) THEN
    RAISE EXCEPTION 'Draft visible';
  END IF;
  UPDATE promotion_canvases SET state='published' WHERE id=first_id;
  INSERT INTO promotion_canvases (slug,name,kind,product_id,state,affiliate_visible)
    VALUES ('second-' || txid_current(),'Kedua','homepage',pid,'published',true) RETURNING id INTO second_id;
  IF (SELECT count(*) FROM promotion_affiliate_canvases WHERE product_id=pid) <> 2 THEN
    RAISE EXCEPTION 'Expected two canvases for one product';
  END IF;
  INSERT INTO promotion_homepage_selection(canvas_id) VALUES(second_id)
    ON CONFLICT(singleton) DO UPDATE SET canvas_id=excluded.canvas_id;
  IF NOT EXISTS (SELECT 1 FROM promotion_active_homepage WHERE id=second_id) THEN
    RAISE EXCEPTION 'Homepage selection missing';
  END IF;
  UPDATE learning_products SET state='archived' WHERE id=pid;
  IF EXISTS (SELECT 1 FROM promotion_affiliate_canvases WHERE product_id=pid)
     OR EXISTS (SELECT 1 FROM promotion_active_homepage WHERE id=second_id) THEN
    RAISE EXCEPTION 'Archived product visible';
  END IF;
END $$;
ROLLBACK;
