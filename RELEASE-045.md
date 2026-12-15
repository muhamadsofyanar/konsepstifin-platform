# 045 — Preview LMS
Adds seven optional video/text lessons per 45 seeded products, preserving prior lessons and grants. Published products receive published lessons; draft products remain draft. Video is a placeholder, not verified course content. Existing bundle grants are unchanged; new bundle purchases still grant component courses, not bundle orientation. Run after prior migrations, backup first:

`IDENTITY_ADMIN_CONFIRM=yes node scripts/apply-migration.mjs 040-preview-seven-lessons.sql`

Do not run 039 after this migration expecting automatic publication: 039 requires exactly three lessons. Review and publish via admin. SQL not executed against PostgreSQL.
