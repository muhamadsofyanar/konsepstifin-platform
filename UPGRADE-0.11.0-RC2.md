# 0.11.0 RC2
Baseline: RC1 deployed successfully per operator log (commit 29c44cf2bd8ea1c3394b33bdd3b5d97a3be9bdf3). This package is a candidate, not a production-certified release.

- Admin overview: actionable CRM counts for new and overdue prospects and promoter candidates, plus unpaid orders. Missing data is not represented as zero.
- Admin navigation search includes parent destinations.
- Premium Portal model discovery: 30s timeout, deduplication, validation of empty model list.
- Article creation, update, deletion and AI generation now use existing canonical-origin admin mutation guard. PLATFORM_ORIGIN must exactly match the public origin (e.g. https://konsepstifin.com, no trailing slash). Existing AI settings and database schema unchanged.

Validation: 46 existing access/session/rate-limit tests passed using Node 22 native type stripping. Full dependency install failed offline (uncached packages); production Docker build, database and browser tests not run. No background AI job or full roadmap implementation in this candidate.

Before rollout: back up database and storage; build with existing Dockerfile in staging; verify login, article create/edit/delete (test draft only), AI revision and model discovery, dashboard counts and menu search. Verify PLATFORM_ORIGIN before testing. If regression occurs, roll back to previous image/commit; no schema changes introduced by this package. Keep production API keys in admin settings.
