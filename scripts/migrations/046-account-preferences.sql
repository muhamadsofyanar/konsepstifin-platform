BEGIN;
ALTER TABLE platform_login_challenges DROP CONSTRAINT IF EXISTS platform_login_challenges_intent_check;
ALTER TABLE platform_login_challenges ADD CONSTRAINT platform_login_challenges_intent_check
 CHECK(intent IN ('login','register','link') OR (intent='reset' AND provider='wa'));
ALTER TABLE platform_contact_profiles
 ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '' CHECK(length(bio)<=300),
 ADD COLUMN IF NOT EXISTS avatar text CHECK(length(avatar)<=150000),
 ADD COLUMN IF NOT EXISTS referral_target integer CHECK(referral_target BETWEEN 1 AND 1000000);
CREATE TABLE IF NOT EXISTS platform_learning_alerts(
 user_id uuid PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 phone text NOT NULL CHECK(phone ~ '^628[0-9]{8,11}$'),
 subject_hash text NOT NULL,
 since timestamptz NOT NULL DEFAULT now()
);
CREATE OR REPLACE FUNCTION ks_queue_learning_alerts() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO notification_outbox(event_type,recipient_phone,message,dedupe_key,created_by,expires_at)
 SELECT 'ks_learning_'||event.kind,a.phone,event.body,
 'ks8:'||g.id||':'||event.kind||':'||coalesce(extract(epoch from g.expires_at)::text,'open'),
 'ks8',least(now()+interval '24 hours',g.expires_at)
 FROM platform_learning_alerts a
 JOIN platform_login_providers v ON v.user_id=a.user_id AND v.provider='wa' AND v.subject_hash=a.subject_hash
 JOIN platform_users u ON u.id=a.user_id AND u.active
 JOIN learning_grants g ON g.user_id=a.user_id AND g.status='active'
 CROSS JOIN LATERAL (VALUES
 ('active','Akses belajar Anda sudah aktif. Buka menu Akses saya di Konsep STIFIn.',g.started_at>=a.since AND g.started_at>now()-interval '24 hours'),
 ('expiry','Masa akses belajar Anda tersisa paling lama tiga hari. Periksa Akses saya di Konsep STIFIn.',g.expires_at<=now()+interval '3 days' AND g.expires_at-g.started_at>interval '3 days')
 ) event(kind,body,ready)
 WHERE event.ready AND g.started_at<=now() AND (g.expires_at IS NULL OR g.expires_at>now())
 ON CONFLICT(dedupe_key) DO NOTHING;
END $$;
CREATE OR REPLACE FUNCTION ks_alert_allowed(job notification_outbox) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT 1 FROM platform_learning_alerts a
 JOIN platform_users u ON u.id=a.user_id AND u.active
 JOIN platform_login_providers v ON v.user_id=a.user_id AND v.provider='wa' AND v.subject_hash=a.subject_hash
 LEFT JOIN learning_grants g ON g.user_id=a.user_id AND g.id::text=split_part(job.dedupe_key,':',2)
 WHERE a.phone=job.recipient_phone AND a.since<=job.created_at AND
 ((job.event_type='ks_registration' AND job.dedupe_key='ks8:welcome:'||a.user_id)
 OR (g.status='active' AND g.started_at<=now() AND (g.expires_at IS NULL OR g.expires_at>now())
 AND split_part(job.dedupe_key,':',4)=coalesce(extract(epoch from g.expires_at)::text,'open'))))
$$;
COMMIT;
