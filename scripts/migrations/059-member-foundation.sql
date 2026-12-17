BEGIN;
SET LOCAL lock_timeout='5s';
DO $$ DECLARE item text; BEGIN
 FOREACH item IN ARRAY ARRAY['platform_users','platform_sessions','platform_contact_profiles','platform_login_providers','platform_referral_registrations','platform_admin_audit','learning_grants','learning_progress','ks_mail_candidates','ks_service_ready','email_notification_outbox'] LOOP
 IF to_regclass(item) IS NULL THEN RAISE EXCEPTION 'Required relation missing: %',item; END IF; END LOOP;
END $$;
ALTER TABLE platform_users ADD COLUMN IF NOT EXISTS verified_at timestamptz, ADD COLUMN IF NOT EXISTS password_ready boolean,
 ADD COLUMN IF NOT EXISTS acquisition jsonb NOT NULL DEFAULT '{}', ADD COLUMN IF NOT EXISTS last_login_at timestamptz;
CREATE TABLE IF NOT EXISTS ks_member_details(user_id uuid primary key references platform_users(id), interests text[] not null default '{}',goal text not null default '',test_state text default null check(test_state in ('unknown','yes','no')), workshops text not null default '',tags text[] not null default '{}');
CREATE TABLE IF NOT EXISTS ks_member_history(id bigserial primary key,user_id uuid not null references platform_users(id),actor uuid references platform_users(id),event text not null,detail text not null default '', happened timestamptz not null default now());
CREATE INDEX IF NOT EXISTS ks_history_user ON ks_member_history(user_id,happened desc);
CREATE TABLE IF NOT EXISTS ks_actions(id uuid primary key default gen_random_uuid(), user_id uuid references platform_users(id) not null, email text not null, purpose text not null check(purpose in ('verify','reset','stop')),created_at timestamptz default now(),expires_at timestamptz not null,used_at timestamptz);
CREATE INDEX IF NOT EXISTS ks_actions_user ON ks_actions(user_id,purpose,created_at desc);
CREATE TABLE IF NOT EXISTS ks_consent_log(id bigserial primary key,user_id uuid not null references platform_users(id),email text not null,allowed boolean not null,source text not null,version text not null default 'rc1-v1',purpose text not null default 'edukasi-promosi-email',happened timestamptz not null default now());
CREATE INDEX IF NOT EXISTS ks_consent_user ON ks_consent_log(user_id,happened desc);
INSERT INTO ks_consent_log(user_id,email,allowed,source,version,happened)
 SELECT user_id,email,stopped_at is null,source,'legacy',coalesce(stopped_at,agreed_at) FROM ks_mail_opt o WHERE NOT EXISTS(SELECT FROM ks_consent_log l WHERE l.user_id=o.user_id);
CREATE TABLE IF NOT EXISTS ks_provider_events(event_key text PRIMARY KEY,user_id uuid not null references platform_users(id),kind text not null,occurred text not null,message_id text not null default '',received_at timestamptz not null default now());
CREATE INDEX IF NOT EXISTS ks_provider_member ON ks_provider_events(user_id,received_at desc);
CREATE TABLE IF NOT EXISTS ks_suppression(email text primary key,reason text not null,created_at timestamptz default now(),resolved_at timestamptz,confirmed_at timestamptz);
INSERT INTO ks_suppression(email,reason) SELECT email,'unsubscribe' FROM ks_mail_opt WHERE stopped_at IS NOT NULL ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS ks_mail_control(id boolean primary key default true check(id),paused boolean not null default true,heartbeat timestamptz,installed_at timestamptz not null default now(),problem text);
INSERT INTO ks_mail_control DEFAULT VALUES ON CONFLICT DO NOTHING;
ALTER TABLE email_notification_outbox ADD COLUMN IF NOT EXISTS outcome text;
CREATE INDEX IF NOT EXISTS ks_mail_recipient ON email_notification_outbox(recipient_email,created_at desc);
CREATE INDEX IF NOT EXISTS ks_created_member ON platform_users(created_at desc,id);
CREATE OR REPLACE FUNCTION ks_issue_action(uid uuid,kind text) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE u platform_users; aid uuid; BEGIN
 SELECT * INTO u FROM platform_users WHERE id=uid AND active FOR UPDATE;
 IF NOT FOUND OR (kind='verify' AND u.verified_at IS NOT NULL) OR (kind='reset' AND u.verified_at IS NULL)
 OR EXISTS(SELECT FROM platform_user_roles WHERE user_id=uid AND role IN ('admin','super_admin'))
 OR EXISTS(SELECT FROM ks_actions WHERE user_id=uid AND purpose=kind AND created_at>now()-interval '2 minutes') THEN RETURN NULL; END IF;
 UPDATE ks_actions SET used_at=now() WHERE user_id=uid AND purpose=kind AND used_at IS NULL;
 INSERT INTO ks_actions(user_id,email,purpose,expires_at) VALUES(uid,u.email,kind,now()+case kind when 'reset' then interval '30 minutes' when 'verify' then interval '24 hours' else interval '365 days' end) RETURNING id INTO aid;
 IF kind<>'stop' THEN
 INSERT INTO email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by,expires_at)
 SELECT kind,email,case kind when 'reset' then 'Atur ulang kata sandi KonsepSTIFIn' else 'Verifikasi email KonsepSTIFIn' end,'Tautan sekali pakai','action:'||aid,'rc1',expires_at FROM ks_actions WHERE id=aid;
 END IF; RETURN aid;
END $$;
CREATE OR REPLACE FUNCTION ks_opt_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO ks_consent_log(user_id,email,allowed,source) VALUES(new.user_id,new.email,new.stopped_at IS NULL,new.source);
 IF new.stopped_at IS NOT NULL THEN
 INSERT INTO ks_suppression(email,reason) VALUES(new.email,'unsubscribe') ON CONFLICT(email) DO UPDATE SET resolved_at=null,confirmed_at=null,created_at=now();
 UPDATE ks_mail_jobs SET status='cancelled',updated=now(),note='Izin dicabut' WHERE user_id=new.user_id AND status IN ('pending','failed','sending');
 END IF; RETURN new;
END $$;
CREATE OR REPLACE TRIGGER ks_consent_history AFTER INSERT OR UPDATE ON ks_mail_opt FOR EACH ROW EXECUTE FUNCTION ks_opt_change();
CREATE OR REPLACE FUNCTION ks_account_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='platform_sessions' THEN
 UPDATE platform_users SET last_login_at=now() WHERE id=new.user_id;
 INSERT INTO ks_member_history(user_id,event) VALUES(new.user_id,'Masuk');
 ELSIF TG_TABLE_NAME='platform_user_roles' THEN
 IF new.role='member' THEN UPDATE platform_users SET password_ready=true WHERE id=new.user_id AND password_ready IS NULL;
 PERFORM ks_issue_action(new.user_id,'verify'); END IF;
 ELSIF TG_TABLE_NAME='platform_login_providers' THEN
 IF EXISTS(SELECT FROM platform_users WHERE id=new.user_id AND created_at=now()) THEN
 UPDATE platform_users SET password_ready=false,verified_at=case when new.provider='google' then now() else verified_at end WHERE id=new.user_id;
 END IF;
 ELSE
 IF old.email<>new.email THEN
 new.verified_at=null;
 UPDATE ks_mail_opt SET stopped_at=now(),source='email-changed' WHERE user_id=new.id AND stopped_at IS NULL;
 UPDATE ks_actions SET used_at=now() WHERE user_id=new.id AND used_at IS NULL;
 END IF;
 IF old.password_hash<>new.password_hash OR NOT new.active THEN
 UPDATE ks_actions SET used_at=now() WHERE user_id=new.id AND purpose='reset' AND used_at IS NULL;
 UPDATE platform_sessions SET revoked_at=now() WHERE user_id=new.id AND revoked_at IS NULL;
 IF old.password_hash<>new.password_hash THEN new.password_ready=true; END IF;
 IF old.verified_at IS NOT NULL AND new.email=old.email THEN
 INSERT INTO email_notification_outbox(event_type,recipient_email,subject,content,dedupe_key,created_by)
 VALUES('security',new.email,'Pembaruan keamanan akun','Kata sandi atau status akun Anda berubah. Jika Anda tidak melakukan perubahan ini, segera hubungi bantuan KonsepSTIFIn.',gen_random_uuid()::text,'rc1');
 END IF;
 END IF;
 END IF; RETURN new;
END $$;
CREATE OR REPLACE TRIGGER ks_login AFTER INSERT ON platform_sessions FOR EACH ROW EXECUTE FUNCTION ks_account_event();
CREATE OR REPLACE TRIGGER ks_signup AFTER INSERT ON platform_user_roles FOR EACH ROW EXECUTE FUNCTION ks_account_event();
CREATE OR REPLACE TRIGGER ks_method AFTER INSERT ON platform_login_providers FOR EACH ROW EXECUTE FUNCTION ks_account_event();
CREATE OR REPLACE TRIGGER ks_security BEFORE UPDATE OF email,password_hash,active ON platform_users FOR EACH ROW EXECUTE FUNCTION ks_account_event();
CREATE TABLE IF NOT EXISTS ks_contact_links(lead_id bigint primary key references public_interest_leads(id),user_id uuid not null references platform_users(id),confirmed_by uuid not null references platform_users(id),confirmed_at timestamptz not null default now());
CREATE INDEX IF NOT EXISTS ks_contact_user ON ks_contact_links(user_id);
CREATE OR REPLACE VIEW ks_mail_candidates AS
 SELECT DISTINCT e.user_id,r.event,r.list_id,r.fingerprint FROM ks_mail_events e
 JOIN ks_mail_opt c ON c.user_id=e.user_id JOIN platform_users u ON u.id=c.user_id AND u.active AND c.email=u.email AND u.verified_at IS NOT NULL
 JOIN ks_mail_rules r ON r.event=e.event AND r.list_id>0
 WHERE c.stopped_at IS NULL AND e.happened>=c.agreed_at AND e.happened>=r.since
 AND NOT EXISTS(SELECT FROM ks_suppression s WHERE s.email=u.email AND s.resolved_at IS NULL);
CREATE OR REPLACE FUNCTION ks_profile_status() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE val text:=coalesce(to_jsonb(new)->>'reading_type',''); BEGIN
 IF (TG_OP='INSERT' AND val<>'') OR (TG_OP='UPDATE' AND (to_jsonb(old)->>'reading_type') IS DISTINCT FROM (to_jsonb(new)->>'reading_type')) THEN
 INSERT INTO ks_member_details(user_id,test_state) VALUES(new.user_id,CASE val WHEN 'untested' THEN 'no' WHEN '' THEN 'unknown' ELSE 'yes' END)
 ON CONFLICT(user_id) DO UPDATE SET test_state=excluded.test_state; END IF; RETURN new;
END $$;
CREATE OR REPLACE TRIGGER ks_test_status AFTER INSERT OR UPDATE ON platform_contact_profiles FOR EACH ROW EXECUTE FUNCTION ks_profile_status();
CREATE OR REPLACE VIEW ks_member_index AS
SELECT u.id,u.email,u.active,u.created_at,u.verified_at,u.password_ready,u.last_login_at,u.acquisition,
 c.display_name,c.whatsapp_phone,c.province,c.city,d.goal,d.interests,d.tags,d.workshops,coalesce(d.test_state,case coalesce(to_jsonb(c)->>'reading_type','') when '' then 'unknown' when 'untested' then 'no' else 'yes' end) test_state,r.alias,
 ARRAY(SELECT provider FROM platform_login_providers WHERE user_id=u.id) methods,
 ARRAY(SELECT role FROM platform_user_roles WHERE user_id=u.id) roles,
 CASE WHEN o.stopped_at IS NOT NULL THEN 'stopped' WHEN o.email=u.email AND u.verified_at IS NOT NULL AND u.active AND NOT EXISTS(SELECT FROM ks_suppression WHERE email=u.email AND resolved_at IS NULL) THEN 'allowed' WHEN o.email=u.email THEN 'waiting' ELSE 'none' END marketing,
 CASE WHEN g.paid THEN 'paid' WHEN g.free THEN 'free' WHEN g.other THEN 'manual' ELSE 'none' END access_kind
FROM platform_users u LEFT JOIN platform_contact_profiles c ON c.user_id=u.id LEFT JOIN ks_member_details d ON d.user_id=u.id
LEFT JOIN platform_referral_registrations r ON r.user_id=u.id LEFT JOIN ks_mail_opt o ON o.user_id=u.id
LEFT JOIN LATERAL (SELECT bool_or(source='payment') paid,bool_or(source='free') free,count(*)>0 other FROM learning_grants WHERE user_id=u.id AND status='active' AND (expires_at IS NULL OR expires_at>now())) g ON true
WHERE EXISTS(SELECT FROM platform_user_roles WHERE user_id=u.id AND role='member');
COMMIT;
