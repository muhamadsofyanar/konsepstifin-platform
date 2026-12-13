BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE public_interest_leads
 ADD COLUMN IF NOT EXISTS contact_result text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS sales_result text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS meeting_result text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS first_contact_at timestamptz,
 ADD COLUMN IF NOT EXISTS follow_up_at timestamptz;
COMMIT;
