BEGIN;
CREATE TABLE IF NOT EXISTS platform_article_jobs (
 id UUID PRIMARY KEY,
 owner UUID NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 state TEXT NOT NULL CHECK (state IN ('running','done','failed')),
 result JSONB,
 message TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 expires_at TIMESTAMPTZ NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS platform_article_jobs_active_owner ON platform_article_jobs(owner) WHERE state='running';
CREATE INDEX IF NOT EXISTS platform_article_jobs_expiry ON platform_article_jobs(expires_at);
COMMIT;
