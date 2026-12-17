# 0.12.0-alpha.12 — operator database audit

Adds `node scripts/audit-database.mjs` (or `npm run database:audit`). Run inside the Coolify application container. Uses a read-only transaction, reports missing selected tables and education counts, and compares product descriptions against migration 030. Does not verify every column, index, lesson body or migration history. Edited/published content is not overwritten. No automatic migrations or healthcheck changes.

Upload the four patch files to their matching repository paths, commit, deploy, then run the audit. Verify `/api/health` reports 0.12.0-alpha.12. Exit 1 means missing selected tables, missing/old draft descriptions, unexpected parser count or audit failure; review before applying any SQL. Back up database before migrations. Roll back by redeploying the previous commit if necessary.

Validation: Node syntax check only; production database, dependency install, build and integration tests not run in this environment.
