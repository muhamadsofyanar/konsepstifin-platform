BEGIN;
CREATE TABLE IF NOT EXISTS ks_courses(
 product bigint primary key references learning_products on delete cascade,
 category text not null default 'Umum',topic text not null default 'Pengantar',
 issuer text not null default 'KonsepSTIFIn',signer text not null default '',automatic boolean not null default false);
CREATE TABLE IF NOT EXISTS ks_media(
 lesson bigint primary key references learning_lessons on delete cascade,
 video text not null default 'M7lc1UVf-VE',temporary boolean not null default true,
 books jsonb not null default '[]',objective text not null default '');
CREATE TABLE IF NOT EXISTS ks_exams(
 id serial primary key,product bigint not null references learning_products on delete cascade,
 config jsonb not null, unique(product,id));
CREATE TABLE IF NOT EXISTS ks_attempts(
 id serial primary key,exam int not null references ks_exams,student uuid not null references platform_users,
 snapshot jsonb not null,started timestamptz not null default now(),deadline timestamptz not null,
 submitted timestamptz,answers jsonb,score int check(score between 0 and 100),feedback text,reviewer uuid references platform_users);
CREATE INDEX IF NOT EXISTS ks_history on ks_attempts(student,exam);
CREATE UNIQUE INDEX IF NOT EXISTS ks_open on ks_attempts(student,exam) WHERE submitted is null;
ALTER TABLE learning_certificates ADD COLUMN IF NOT EXISTS ks_template jsonb;
CREATE OR REPLACE FUNCTION ks_ready(u uuid,p bigint) RETURNS boolean LANGUAGE sql AS $$
 SELECT exists(select from learning_grants g where g.user_id=u and g.product_id=p and status='active' and (expires_at is null or expires_at>now())
 and jsonb_array_length(required_lessons)>0 and not exists(select from jsonb_array_elements_text(required_lessons) r where not exists(select from learning_progress where user_id=u and lesson_id=r.value::bigint)))
$$;
CREATE OR REPLACE FUNCTION ks_passed(u uuid,p bigint) RETURNS boolean LANGUAGE sql AS $$
 SELECT ks_ready(u,p) and not exists(select from ks_exams e where e.product=p and e.config @> '{"required":true,"active":true}' and not exists(select from ks_attempts a where a.exam=e.id and student=u and submitted is not null and score >= (snapshot->>'minimum')::int))
$$;
CREATE OR REPLACE FUNCTION ks_check() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS(select from ks_exams where product=new.product_id and config @> '{"required":true,"active":true}') AND NOT ks_passed(new.user_id,new.product_id) THEN RAISE EXCEPTION 'Ujian wajib belum lulus'; END IF;
 SELECT jsonb_build_object('issuer',issuer,'signer',signer) into new.ks_template from ks_courses where product=new.product_id;
 return new;
END $$;
DROP TRIGGER IF EXISTS ks_guard ON learning_certificates;
CREATE TRIGGER ks_guard BEFORE INSERT OR UPDATE OF code ON learning_certificates FOR EACH ROW EXECUTE FUNCTION ks_check();
CREATE OR REPLACE FUNCTION ks_issue(u uuid,p bigint) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 IF exists(select from ks_courses where product=p and automatic) AND exists(select from ks_exams where product=p and config @> '{"required":true,"active":true}') AND ks_passed(u,p) THEN
 INSERT INTO learning_certificates(code,user_id,product_id,participant_name,program_name)
 select 'KS-'||gen_random_uuid(),u,p,btrim(f.display_name),l.title from platform_contact_profiles f join platform_users a on a.id=f.user_id and a.active join learning_products l on l.id=p where f.user_id=u and btrim(f.display_name)<>''
 on conflict(user_id,product_id) do nothing;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION ks_after() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='learning_progress' THEN PERFORM ks_issue(new.user_id,(select product_id from learning_lessons where id=new.lesson_id));
 ELSIF new.score is not null THEN PERFORM ks_issue(new.student,(select product from ks_exams where id=new.exam)); END IF;
 return new;
END $$;
DROP TRIGGER IF EXISTS ks_done ON learning_progress;
CREATE TRIGGER ks_done AFTER INSERT ON learning_progress FOR EACH ROW EXECUTE FUNCTION ks_after();
DROP TRIGGER IF EXISTS ks_mark ON ks_attempts;
CREATE TRIGGER ks_mark AFTER UPDATE OF score ON ks_attempts FOR EACH ROW EXECUTE FUNCTION ks_after();
INSERT INTO ks_media(lesson) select id from learning_lessons on conflict do nothing;
COMMIT;
