BEGIN;
ALTER TABLE platform_contact_profiles
 ADD COLUMN IF NOT EXISTS province text NOT NULL DEFAULT '' CHECK(length(province)<=100),
 ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '' CHECK(length(city)<=100);
COMMIT;
