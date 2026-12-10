BEGIN;
ALTER TABLE platform_user_roles DROP CONSTRAINT platform_user_roles_role_check;
ALTER TABLE platform_user_roles ADD CONSTRAINT platform_user_roles_role_check CHECK (role IN ('super_admin','admin','promoter','member','affiliate','instructor','branch_manager'));
CREATE TABLE platform_branch_manager_assignments (
 user_id UUID NOT NULL REFERENCES platform_users(id),
 branch_code TEXT NOT NULL REFERENCES platform_branches(code),
 active BOOLEAN NOT NULL DEFAULT true,
 PRIMARY KEY(user_id,branch_code)
);
-- Request ledger only: no automatic transfer of ownership or money.
CREATE TABLE platform_account_merge_requests (
 id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 source_user_id UUID NOT NULL REFERENCES platform_users(id),
 target_user_id UUID NOT NULL REFERENCES platform_users(id),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','rejected','cancelled')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(source_user_id <> target_user_id)
);
CREATE UNIQUE INDEX platform_merge_pending_source ON platform_account_merge_requests(source_user_id) WHERE status='pending';
COMMIT;
