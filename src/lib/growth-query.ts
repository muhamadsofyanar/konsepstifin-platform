/** SQL uses fixed predicates; caller supplies only session user UUID or validated period.
 * Current entitlement and ledger state are deliberately used, not email/name matching.
 */
import {journeyKeys} from './growth-journey.ts';
const factQuery = (scope:string) => `
WITH people AS (${scope}),
active_access AS (
 SELECT DISTINCT g.user_id, g.product_id, g.source, g.last_lesson_id,
  (g.source='free' AND p.id IS NOT NULL AND p.order_id IS NULL) AS free_access,
  (g.source='payment' AND o.state='issued' AND NOT o.is_simulation AND o.total>0
    AND coalesce((SELECT sum(l.amount) FROM commerce_ledger l WHERE l.order_id=o.id),0)>=o.total) AS paid_access
 FROM learning_grants g JOIN people u ON u.id=g.user_id
 LEFT JOIN learning_purchases p ON p.id=g.purchase_id AND p.user_id=g.user_id
 LEFT JOIN commerce_orders o ON o.id=p.order_id
 WHERE g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())
   AND (p.order_id IS NULL OR (o.id IS NOT NULL AND NOT o.is_simulation))
), purchases AS (
 SELECT p.user_id,
   bool_or(o.total>0 AND o.state='issued') AS ordered,
   bool_or(o.total>coalesce((SELECT sum(l.amount) FROM commerce_ledger l WHERE l.order_id=o.id),0)
     AND o.state='issued' AND NOT EXISTS(SELECT 1 FROM commerce_ledger l WHERE l.order_id=o.id AND l.kind='refund')) AS unpaid
 FROM learning_purchases p JOIN people u ON u.id=p.user_id JOIN commerce_orders o ON o.id=p.order_id
 WHERE NOT o.is_simulation AND o.total>0 GROUP BY p.user_id
), requests AS (
 SELECT DISTINCT u.id AS user_id,l.id,l.lead_type,l.status
 FROM people u JOIN lead_status_history h ON h.event_type='created' AND h.details->>'requestOwner'=u.id::text
 JOIN public_interest_leads l ON l.id=h.lead_id
 WHERE l.created_at>=u.created_at
), facts AS (
 SELECT u.id,
 EXISTS(SELECT 1 FROM active_access a WHERE a.user_id=u.id) AS access,
 EXISTS(SELECT 1 FROM active_access a WHERE a.user_id=u.id AND a.free_access) AS free,
 coalesce(p.ordered,false) AS ordered,
 EXISTS(SELECT 1 FROM active_access a WHERE a.user_id=u.id AND a.paid_access) AS paid,
 EXISTS(SELECT 1 FROM active_access a WHERE a.user_id=u.id AND
  (a.last_lesson_id IS NOT NULL OR EXISTS(SELECT 1 FROM learning_progress v JOIN learning_lessons l ON l.id=v.lesson_id
   WHERE v.user_id=u.id AND l.product_id=a.product_id))) AS started,
 coalesce(p.unpaid,false) AS unpaid,
 EXISTS(SELECT 1 FROM requests r WHERE r.user_id=u.id AND r.lead_type='test_service') AS "testRequested",
 EXISTS(SELECT 1 FROM requests r WHERE r.user_id=u.id AND r.lead_type='test_service' AND r.status NOT IN ('selesai','ditutup')) AS "testOpen",
 EXISTS(SELECT 1 FROM requests r WHERE r.user_id=u.id AND r.lead_type='test_service' AND r.status='selesai') AS "testFinished",
 EXISTS(SELECT 1 FROM requests r WHERE r.user_id=u.id AND r.lead_type='promoter_candidate') AS "candidateRequested",
 EXISTS(SELECT 1 FROM requests r WHERE r.user_id=u.id AND r.lead_type='promoter_candidate' AND r.status NOT IN ('selesai','ditutup')) AS "candidateOpen",
 EXISTS(SELECT 1 FROM platform_user_roles r JOIN platform_promoter_accounts a ON a.user_id=r.user_id
  WHERE r.user_id=u.id AND r.role='promoter') AS promoter,
 EXISTS(SELECT 1 FROM ks_partner_work w JOIN platform_user_roles r ON r.user_id=w.user_id AND r.role='promoter'
  JOIN platform_promoter_accounts a ON a.user_id=w.user_id
  WHERE w.user_id=u.id AND w.work_day BETWEEN (now() AT TIME ZONE 'Asia/Jakarta')::date-6 AND (now() AT TIME ZONE 'Asia/Jakarta')::date) AS work,
 EXISTS(SELECT 1 FROM ks_mail_opt c WHERE c.user_id=u.id AND c.stopped_at IS NULL AND c.email=u.email) AS opted,
 EXISTS(SELECT 1 FROM platform_referral_registrations r WHERE r.user_id=u.id) AS referred
 FROM people u LEFT JOIN purchases p ON p.user_id=u.id
)
`;
export const ownJourneyQuery = factQuery('SELECT id,created_at,email FROM platform_users WHERE id=$1::uuid AND active')+' SELECT '+journeyKeys.map(k=>'"'+k+'"').join(',')+' FROM facts';
export const cohortQuery = factQuery(`SELECT u.id,u.created_at,u.email FROM platform_users u
 WHERE u.active AND u.created_at BETWEEN (((now() AT TIME ZONE 'Asia/Jakarta')::date - ($1::int-1))::timestamp AT TIME ZONE 'Asia/Jakarta') AND now()
 AND EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role='member')
 AND NOT EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('admin','super_admin'))`)
 +' SELECT count(*)::int AS members,'+journeyKeys.map(k=>'count(*) FILTER(WHERE "'+k+'")::int AS "'+k+'"').join(',')+' FROM facts';

// Operational snapshot, not click/open statistics. Eligibility follows V31's consent and cutoff.
export const mailHealthQuery = `
SELECT r.event, r.label, r.list_id, s.enabled, s.delay_minutes,
 (SELECT count(*)::int FROM ks_mail_candidates c WHERE c.event=r.event AND c.list_id=r.list_id
   AND c.fingerprint=r.fingerprint AND NOT EXISTS(SELECT 1 FROM ks_mail_jobs j WHERE j.user_id=c.user_id AND j.list_id=c.list_id)) AS eligible,
 (SELECT count(*)::int FROM ks_mail_jobs j WHERE j.event=r.event AND j.list_id=r.list_id AND j.fingerprint=r.fingerprint AND j.status IN ('pending','sending')) AS queued,
 (SELECT count(*)::int FROM ks_mail_jobs j WHERE j.event=r.event AND j.list_id=r.list_id AND j.fingerprint=r.fingerprint AND j.status='done') AS synced,
 (SELECT count(*)::int FROM ks_mail_jobs j WHERE j.event=r.event AND j.list_id=r.list_id AND j.fingerprint=r.fingerprint AND j.status='failed') AS failed,
 (SELECT count(*)::int FROM email_notification_outbox n WHERE n.dedupe_key LIKE ('v32:'||r.event||':%') AND n.status='sent') AS service_sent,
 (SELECT count(*)::int FROM email_notification_outbox n WHERE n.dedupe_key LIKE ('v32:'||r.event||':%') AND n.status IN ('failed','unknown')) AS service_review
FROM ks_mail_rules r LEFT JOIN ks_service_mail s ON s.event=r.event
ORDER BY array_position(ARRAY['member','free','order','paid']::text[],r.event)`;

// Only aggregate queues of consented leads; contact is never initiated by this page.
export const crmGrowthQuery = `
SELECT lead_type,
 count(*) FILTER(WHERE created_at BETWEEN (((now() AT TIME ZONE 'Asia/Jakarta')::date - ($1::int-1))::timestamp AT TIME ZONE 'Asia/Jakarta') AND now()
 AND utm_source='member_dashboard' AND utm_medium='internal' AND utm_campaign='member-growth-v35')::int AS journey_requests,
 count(*) FILTER(WHERE consent_to_contact AND contact_result NOT IN ('Jangan hubungi','Nomor tidak aktif')
  AND sales_result<>'Tidak berminat' AND status NOT IN ('selesai','ditutup') AND first_contact_at IS NULL AND response_due_at<now())::int AS late,
 count(*) FILTER(WHERE consent_to_contact AND contact_result NOT IN ('Jangan hubungi','Nomor tidak aktif')
  AND sales_result<>'Tidak berminat' AND status NOT IN ('selesai','ditutup') AND follow_up_at<=now())::int AS due
FROM public_interest_leads GROUP BY lead_type`;

// UTM is self-reported request metadata, not independent attribution or a unique-user count.
export const campaignGrowthQuery = `
SELECT left(coalesce(nullif(trim(utm_source),''),'(tidak diketahui)'),80) AS source,
 left(coalesce(nullif(trim(utm_campaign),''),'(tanpa kampanye)'),100) AS campaign,
 count(*) FILTER(WHERE lead_type='test_service')::int AS tests,
 count(*) FILTER(WHERE lead_type='promoter_candidate')::int AS candidates,
 count(*) FILTER(WHERE status='selesai')::int AS finished,
 count(*)::int AS total
FROM public_interest_leads
WHERE created_at BETWEEN (((now() AT TIME ZONE 'Asia/Jakarta')::date - ($1::int-1))::timestamp AT TIME ZONE 'Asia/Jakarta') AND now()
GROUP BY 1,2 ORDER BY total DESC,1,2 LIMIT 20`;

// Exclusive planning segments across active members (not a Mailketing export).
export const memberSegmentQuery=factQuery(`SELECT u.id,u.created_at,u.email FROM platform_users u
 WHERE u.active AND EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role='member')
 AND NOT EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('admin','super_admin'))`)+`
, segments AS (
 SELECT opted, CASE
 WHEN promoter THEN 'promoter'
 WHEN "candidateOpen" THEN 'candidate'
 WHEN "testOpen" THEN 'test'
 WHEN unpaid THEN 'payment'
 WHEN paid THEN 'paid'
 WHEN started THEN 'learning'
 WHEN access THEN 'access'
 ELSE 'member' END AS segment
 FROM facts
)
SELECT segment, count(*)::int AS members,count(*) FILTER(WHERE opted)::int AS opted FROM segments GROUP BY segment
`;
