BEGIN;
CREATE TABLE IF NOT EXISTS platform_development_plans (
 user_id UUID PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 goal TEXT NOT NULL CHECK (char_length(goal)<=500),
 journal TEXT NOT NULL CHECK (char_length(journal)<=4000),
 done INTEGER[] NOT NULL CHECK (done <@ ARRAY[0,1,2,3]),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS platform_report_targets (
 user_id UUID NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 days INTEGER NOT NULL CHECK (days IN (7,30,90)),
 amount BIGINT NOT NULL CHECK (amount BETWEEN 1 AND 1000000000000),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,days)
);
COMMIT;
