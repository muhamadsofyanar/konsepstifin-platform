# RC10 — hardening AI polling
Cumulative from RC9. No new migration; migrations 026 and 027 from earlier releases still required if not applied. API credentials remain in admin settings.
Changes: no-cache submission, invalid job ID handling, existing query preservation, interruptible delay, strict polling deadline, bounded request timeout, backoff with numeric Retry-After, status API 503 on database failure, early oversized JSON rejection, database statement and idle timeouts.
Tests: node --experimental-strip-types --test tests/rc10.test.mjs tests/article-job-client.test.mjs (10 passed on Node 22). No full build, database integration or live provider test performed. No durable AI worker, CRM automation or UI redesign added in this release.
Before production: back up database, verify migrations in staging, run npm ci, npm run typecheck, npm test, npm run build and smoke test. Rollback to previous image if necessary; do not drop additive tables without reviewing data.
