BEGIN;
ALTER TABLE public_interest_leads ADD COLUMN IF NOT EXISTS lead_type TEXT NOT NULL DEFAULT 'test_service';
CREATE INDEX IF NOT EXISTS branch_leads_period_idx ON public_interest_leads(source_partner_user_id,created_at);
CREATE TABLE IF NOT EXISTS platform_branch_goals (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 branch_code TEXT NOT NULL REFERENCES platform_branches(code),
 period TEXT NOT NULL CHECK (period ~ '^[1-9][0-9]{3}-(0[1-9]|1[0-2])$'),
 tests INTEGER NOT NULL CHECK (tests BETWEEN 1 AND 999999),
 promoters INTEGER NOT NULL CHECK (promoters BETWEEN 1 AND 999999),
 learners INTEGER NOT NULL CHECK (learners BETWEEN 1 AND 999999),
 author UUID NOT NULL REFERENCES platform_users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS platform_branch_goals_lookup ON platform_branch_goals(branch_code,period,id DESC);
COMMIT;
