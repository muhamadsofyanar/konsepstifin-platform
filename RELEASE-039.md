# Release candidate 039
Includes source 038 and an explicit batch migration command. Membership and paid education drafts remain unpublished pending review and integration testing. No production deployment performed.

Before rollout: back up PostgreSQL and storage, verify migrations through 033 are installed, build candidate in staging. Run from candidate environment with postgres dependency installed:

    IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-release-038.mjs

DATABASE_URL must point to intended database. Command stops on first failure; each migration has its own transaction. Do not run blindly on databases with unknown migration history. Then verify free enrollment, paid direct/later checkout, service requests, existing member access, worker health and Moota callback. Keep previous deployment available for rollback; database rollback requires separate review.

Local Node tests: 165 passed on base 038. Production build and PostgreSQL/Moota integration not verified.
