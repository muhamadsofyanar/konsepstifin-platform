BEGIN;
CREATE TABLE IF NOT EXISTS ks_mail_rules(
 event text PRIMARY KEY CHECK(event IN ('member','free','order','paid')),
 list_id bigint NOT NULL DEFAULT 0 CHECK(list_id>=0), label text NOT NULL DEFAULT '',
 fingerprint text NOT NULL DEFAULT '', since timestamptz NOT NULL DEFAULT now());
INSERT INTO ks_mail_rules(event) VALUES ('member'),('free'),('order'),('paid') ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS ks_mail_opt(
 user_id uuid PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 email text NOT NULL, agreed_at timestamptz NOT NULL DEFAULT now(),
 source text NOT NULL DEFAULT 'register-v1', stopped_at timestamptz);
CREATE TABLE IF NOT EXISTS ks_mail_jobs(
 id bigserial PRIMARY KEY, user_id uuid NOT NULL REFERENCES ks_mail_opt(user_id) ON DELETE CASCADE,
 event text NOT NULL REFERENCES ks_mail_rules(event),list_id bigint NOT NULL,fingerprint text NOT NULL,
 status text NOT NULL DEFAULT 'pending',attempts int NOT NULL DEFAULT 0,
 ready timestamptz NOT NULL DEFAULT now(),updated timestamptz NOT NULL DEFAULT now(),
 note text NOT NULL DEFAULT '',UNIQUE(user_id,list_id));
CREATE INDEX IF NOT EXISTS ks_mail_ready ON ks_mail_jobs(status,ready);
CREATE OR REPLACE VIEW ks_mail_events AS
 SELECT c.user_id,c.agreed_at happened,'member'::text event FROM ks_mail_opt c
 UNION ALL
 SELECT p.user_id,p.created_at,'order' FROM learning_purchases p
 JOIN commerce_orders o ON o.id=p.order_id WHERE NOT o.is_simulation AND o.total>0 AND o.state='issued'
 UNION ALL
 SELECT g.user_id,g.created_at,CASE WHEN g.source='free' THEN 'free' ELSE 'paid' END
 FROM learning_grants g JOIN learning_purchases p ON p.id=g.purchase_id AND p.user_id=g.user_id
 LEFT JOIN commerce_orders o ON o.id=p.order_id
 WHERE g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now()) AND
 ((g.source='free' AND p.order_id IS NULL) OR (g.source='payment' AND NOT o.is_simulation AND o.total>0 AND o.state='issued'
 AND (SELECT sum(amount) FROM commerce_ledger l WHERE l.order_id=o.id)>=o.total));
CREATE OR REPLACE VIEW ks_mail_candidates AS
 SELECT DISTINCT e.user_id,r.event,r.list_id,r.fingerprint
 FROM ks_mail_events e JOIN ks_mail_opt c ON c.user_id=e.user_id
 JOIN platform_users u ON u.id=c.user_id AND u.active AND c.email=u.email
 JOIN ks_mail_rules r ON r.event=e.event AND r.list_id>0
 WHERE c.stopped_at IS NULL AND e.happened>=c.agreed_at AND e.happened>=r.since;
COMMIT;
