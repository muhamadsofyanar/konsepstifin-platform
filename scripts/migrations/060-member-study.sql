BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE IF NOT EXISTS ks_study_marks (
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('favorite','read','page','note','step','daily','goal')),
 target text NOT NULL CHECK(length(target) BETWEEN 1 AND 16),
 value text NOT NULL CHECK(length(value) BETWEEN 1 AND 2000),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,kind,target)
);
COMMIT;
