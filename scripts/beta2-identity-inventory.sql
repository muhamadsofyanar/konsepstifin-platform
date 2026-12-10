-- Read-only diagnostic; run with an authorized database account.
BEGIN READ ONLY;
SELECT current_database(), current_schema();
SELECT conrelid::regclass AS table_name, conname, pg_get_constraintdef(oid) AS definition
FROM pg_constraint WHERE confrelid = to_regclass('platform_users') OR conrelid IN (to_regclass('platform_user_roles'),to_regclass('platform_branches')) ORDER BY 1,2;
SELECT table_schema, table_name, column_name, data_type FROM information_schema.columns
WHERE table_schema=current_schema() AND (column_name ~ '(^|_)user_id$' OR column_name IN ('branch_code','promoter_code','manager_code')) ORDER BY 1,2,3;
SELECT role, count(*) AS accounts FROM platform_user_roles GROUP BY role ORDER BY role;
SELECT count(*) AS branches FROM platform_branches;
ROLLBACK;
