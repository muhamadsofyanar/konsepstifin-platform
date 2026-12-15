BEGIN;
ALTER TABLE platform_contact_profiles
 ADD COLUMN IF NOT EXISTS district text NOT NULL DEFAULT '' CHECK(length(district)<=100),
 ADD COLUMN IF NOT EXISTS reading_type text NOT NULL DEFAULT '' CHECK(reading_type IN ('','untested','tested','Si','Se','Ti','Te','Ii','Ie','Fi','Fe','In'));
COMMIT;
