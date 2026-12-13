BEGIN;
CREATE TABLE IF NOT EXISTS practice_rooms (
 token uuid PRIMARY KEY, owner_id text NOT NULL, branch text NOT NULL,
 course text NOT NULL, label text NOT NULL, videos jsonb NOT NULL,
 expires timestamptz NOT NULL DEFAULT now()+interval '7 days', closed boolean NOT NULL DEFAULT false
);
COMMIT;
