BEGIN;
CREATE TABLE IF NOT EXISTS ks_service_mail (
 event text PRIMARY KEY CHECK(event IN ('member','free','order','paid')),
 enabled boolean NOT NULL DEFAULT false,
 since timestamptz NOT NULL DEFAULT now(),
 delay_minutes integer NOT NULL DEFAULT 0 CHECK(delay_minutes BETWEEN 0 AND 1440),
 letter jsonb, education jsonb,
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO ks_service_mail(event) VALUES('member'),('free'),('order'),('paid') ON CONFLICT DO NOTHING;
CREATE OR REPLACE VIEW ks_service_events AS
 SELECT 'member'::text event,u.id user_id,u.created_at happened,u.id::text ref,NULL::bigint order_id,''::text detail
 FROM platform_users u JOIN platform_user_roles r ON r.user_id=u.id AND r.role='member'
 UNION ALL
 SELECT 'order',p.user_id,p.created_at,p.id::text,o.id,'Pesanan '||o.number
 FROM learning_purchases p JOIN commerce_orders o ON o.id=p.order_id
 WHERE o.state='issued' AND NOT o.is_simulation AND o.total>0
 AND NOT EXISTS(SELECT FROM commerce_ledger l WHERE l.order_id=o.id)
 AND NOT EXISTS(SELECT FROM email_notification_outbox n WHERE n.order_id=o.id AND n.event_type='payment_link_created' AND n.status IN ('pending','sending','sent','unknown'))
 UNION ALL
 SELECT CASE WHEN g.source='free' THEN 'free' ELSE 'paid' END,g.user_id,g.created_at,p.id::text,o.id,
 coalesce('Pesanan '||o.number||' · ','')||left(t.title,140)
 FROM learning_grants g JOIN learning_purchases p ON p.id=g.purchase_id AND p.user_id=g.user_id
 JOIN learning_products t ON t.id=p.product_id LEFT JOIN commerce_orders o ON o.id=p.order_id
 WHERE g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now()) AND
 ((g.source='free' AND p.order_id IS NULL) OR (g.source='payment' AND NOT o.is_simulation AND o.state='issued' AND o.total>0
 AND (SELECT sum(amount) FROM commerce_ledger l WHERE l.order_id=o.id)>=o.total));
CREATE OR REPLACE VIEW ks_service_ready AS
 SELECT e.*,u.email,s.letter,'v32:'||e.event||':'||e.ref AS dedupe
 FROM ks_service_events e JOIN ks_service_mail s ON s.event=e.event AND s.enabled
 JOIN platform_users u ON u.id=e.user_id AND u.active
 WHERE e.happened>=s.since AND e.happened>now()-interval '3 days'
 AND e.happened+s.delay_minutes*interval '1 minute'<=now()
 AND u.email NOT LIKE '%.invalid' AND u.email LIKE '%@%.%';
COMMIT;
