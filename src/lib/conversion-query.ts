// One lead per cohort; ledger aggregated per order before counting the linked lead.
// Current issued real orders only. No name, phone or email, nor visitor tracking.
export const campaignConversionQuery=`
WITH leads AS (
 SELECT id,lead_type,status,first_contact_at,consent_to_contact,
 left(coalesce(nullif(trim(utm_source),''),'(tidak diketahui)'),80) AS source,
 left(coalesce(nullif(trim(utm_campaign),''),'(tanpa kampanye)'),100) AS campaign
 FROM public_interest_leads
 WHERE lead_type IN ('test_service','promoter_candidate')
 AND created_at BETWEEN (((now() AT TIME ZONE 'Asia/Jakarta')::date-($1::int-1))::timestamp AT TIME ZONE 'Asia/Jakarta') AND now()
), order_balances AS (
 SELECT o.id,o.lead_id,o.total,coalesce(sum(l.amount),0) AS net,
 count(l.id) FILTER(WHERE l.kind='refund') AS refunds
 FROM commerce_orders o JOIN leads e ON e.id=o.lead_id
 LEFT JOIN commerce_ledger l ON l.order_id=o.id
 WHERE o.state='issued' AND NOT o.is_simulation AND o.total>0
 GROUP BY o.id,o.lead_id,o.total
), orders AS (
 SELECT lead_id,count(*)::int AS order_count,count(*) FILTER(WHERE net>=total AND refunds=0)::int AS paid_count,
 sum(net) AS net_receipts FROM order_balances GROUP BY lead_id
)
SELECT lead_type,source,campaign,grouping(source)::int AS summary,
 count(*)::int AS requests,count(*) FILTER(WHERE consent_to_contact)::int AS consented,
 count(*) FILTER(WHERE first_contact_at IS NOT NULL)::int AS contacted,
 count(*) FILTER(WHERE lead_type='test_service' AND status IN ('dijadwalkan','selesai'))::int AS scheduled_or_finished,
 count(*) FILTER(WHERE status='selesai')::int AS finished,
 count(*) FILTER(WHERE coalesce(o.order_count,0)>0)::int AS ordered_leads,
 count(*) FILTER(WHERE coalesce(o.paid_count,0)>0)::int AS paid_leads,
 coalesce(sum(o.net_receipts),0) AS net_receipts
FROM leads l LEFT JOIN orders o ON o.lead_id=l.id
GROUP BY GROUPING SETS ((lead_type),(lead_type,source,campaign))
ORDER BY summary DESC,requests DESC,lead_type,source,campaign LIMIT 32
`;
// Requests belong to a signed-in account only via immutable creation-history ownership.
export const candidateRequestsQuery=`
SELECT l.id,l.lead_type,l.product_key,l.status,to_char(l.created_at AT TIME ZONE 'Asia/Jakarta','DD/MM/YYYY') AS date_wib
FROM public_interest_leads l
WHERE l.lead_type IN ('test_service','promoter_candidate')
AND EXISTS(SELECT 1 FROM lead_status_history h WHERE h.lead_id=l.id AND h.event_type='created' AND h.details->>'requestOwner'=$1::text)
ORDER BY l.created_at DESC,l.id DESC LIMIT 50
`;
export const candidateAccessQuery=`
SELECT DISTINCT p.source_product_key AS product
FROM learning_grants g JOIN learning_products p ON p.id=g.product_id
LEFT JOIN learning_purchases buy ON buy.id=g.purchase_id AND buy.user_id=g.user_id
LEFT JOIN commerce_orders o ON o.id=buy.order_id
WHERE g.user_id=$1::uuid AND p.source_product_key IN ('previewPromotor','wsl1','wsl2','wst','idDanAlat','paketPromotor')
AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())
AND (buy.order_id IS NULL OR (o.state='issued' AND NOT o.is_simulation AND o.total<=coalesce((SELECT sum(l.amount) FROM commerce_ledger l WHERE l.order_id=o.id),0)
 AND NOT EXISTS(SELECT 1 FROM commerce_ledger l WHERE l.order_id=o.id AND l.kind='refund')))
`;
export const candidateActivationQuery=`
SELECT EXISTS(SELECT 1 FROM platform_users u JOIN platform_promoter_accounts a ON a.user_id=u.id
 JOIN platform_user_roles r ON r.user_id=u.id AND r.role='promoter'
 WHERE u.active AND u.id=$1::uuid) AS active
`;

// Registration cohort. Only the account owner link counts, never match on phone/email.
export const memberConversionQuery = `
WITH cohort AS (
 SELECT id, verified_at, acquisition, active, roles, access_kind
 FROM ks_member_index
 WHERE created_at BETWEEN (((now() AT TIME ZONE 'Asia/Jakarta')::date-($1::int-1))::timestamp AT TIME ZONE 'Asia/Jakarta') AND now()
 AND NOT (roles && ARRAY['admin','super_admin']::text[])
), candidates AS (
 SELECT DISTINCT h.details->>'requestOwner' AS owner
 FROM lead_status_history h JOIN public_interest_leads l ON l.id=h.lead_id
 WHERE h.event_type='created' AND l.lead_type='promoter_candidate'
), activity AS (
 SELECT m.user_id,
 bool_or(m.kind IN ('read','page','daily','step') AND m.updated_at BETWEEN now()-interval '168 hours' AND now()) AS learning,
 bool_or(m.kind='favorite' AND m.updated_at BETWEEN now()-interval '168 hours' AND now()) AS saved,
 bool_or(m.kind='goal' AND m.target='primary' AND m.value='Promotor') AS wants
 FROM ks_study_marks m JOIN cohort c ON c.id=m.user_id
 WHERE m.kind IN ('read','page','daily','step','favorite','goal') GROUP BY m.user_id
), signals AS (
 SELECT c.*,m.saved,m.wants,coalesce(m.learning,false) OR EXISTS(
 SELECT 1 FROM learning_progress p WHERE p.user_id=c.id AND p.completed_at BETWEEN now()-interval '168 hours' AND now()) AS studying
 FROM cohort c LEFT JOIN activity m ON c.id=m.user_id
)
SELECT count(DISTINCT c.id) AS registered,
 count(DISTINCT c.id) FILTER (WHERE c.studying) AS engaged,
 count(DISTINCT c.id) FILTER (WHERE NOT c.studying) AS quiet,
 count(DISTINCT c.id) FILTER (WHERE c.active AND c.studying AND c.saved AND c.access_kind<>'paid') AS exploring,
 count(DISTINCT c.id) FILTER (WHERE c.active AND (c.wants OR q.owner IS NOT NULL) AND NOT ('promoter'=ANY(c.roles) AND a.user_id IS NOT NULL)) AS potential,
 count(DISTINCT c.id) FILTER (WHERE c.verified_at IS NOT NULL) AS verified,
 count(DISTINCT c.id) FILTER (WHERE c.acquisition->>'utm_source'='member' AND c.acquisition->>'utm_campaign'='baca_gratis') AS invited,
 count(DISTINCT c.id) FILTER (WHERE c.access_kind<>'none') AS access,
 count(DISTINCT c.id) FILTER (WHERE c.access_kind='paid') AS paid,
 count(DISTINCT c.id) FILTER (WHERE q.owner IS NOT NULL) AS interested,
 count(DISTINCT c.id) FILTER (WHERE c.active AND 'promoter'=ANY(c.roles) AND a.user_id IS NOT NULL) AS promoted
FROM signals c LEFT JOIN candidates q ON q.owner=c.id::text
LEFT JOIN platform_promoter_accounts a ON a.user_id=c.id
`;
