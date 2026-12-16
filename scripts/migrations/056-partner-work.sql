CREATE TABLE IF NOT EXISTS ks_partner_work (
 user_id uuid NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 work_day date NOT NULL,
 task text NOT NULL CHECK(task IN ('tes-personal','calon-promotor','ebook-pg','customer')),
 PRIMARY KEY(user_id,work_day,task)
);
