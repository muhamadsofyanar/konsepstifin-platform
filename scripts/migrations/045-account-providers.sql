BEGIN;
CREATE TABLE IF NOT EXISTS platform_login_providers (
 provider text NOT NULL CHECK(provider IN ('wa','google')),
 subject_hash text NOT NULL CHECK(length(subject_hash)=64),
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 linked_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(provider,subject_hash), UNIQUE(user_id,provider)
);
CREATE TABLE IF NOT EXISTS platform_login_challenges (
 key_hash text PRIMARY KEY,
 provider text NOT NULL CHECK(provider IN ('wa','google')),
 intent text NOT NULL CHECK(intent IN ('login','register','link')),
 actor uuid REFERENCES platform_users(id) ON DELETE CASCADE,
 destination text NOT NULL, subject_hash text, email text, proof text NOT NULL,
 attempts integer NOT NULL DEFAULT 0,
 expires_at timestamptz NOT NULL DEFAULT now()+interval '5 minutes',
 CHECK((intent='link')=(actor IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS platform_wa_pending ON platform_login_challenges(subject_hash) WHERE provider='wa';
CREATE INDEX IF NOT EXISTS platform_login_challenge_expiry ON platform_login_challenges(expires_at);
COMMIT;
