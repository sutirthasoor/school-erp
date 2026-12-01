-- ============================================================
-- Multi-school (single Super Admin) migration — run once in Supabase SQL editor.
-- Safe for existing data: everything existing is moved into "Default School".
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists schools (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  address     text,
  phone       text,
  email       text,
  logo_url    text,
  status      text not null default 'active' check (status in ('active','inactive')),
  created_at  timestamptz not null default now()
);

-- Default school for pre-existing data
insert into schools (name, slug) values ('Default School', 'default-school')
on conflict (slug) do nothing;

-- Add school_id to every tenant table, backfill with Default School, index it
do $$
declare
  t text;
  default_id uuid := (select id from schools where slug = 'default-school');
begin
  foreach t in array array[
    'users','students','teachers','parents','exam_management','exam_results',
    'hostel_management','hostel_room_allocations','facilities','fee_collections',
    'bills','vouchers','ledgers','ledger_transactions','accounts','inventory'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table %I add column if not exists school_id uuid references schools(id) on delete restrict', t);
      if t <> 'users' then
        execute format('update %I set school_id = %L where school_id is null', t, default_id);
      end if;
      execute format('create index if not exists %I on %I (school_id)', t || '_school_id_idx', t);
    end if;
  end loop;

  -- existing non-super users go to Default School; super admin stays platform-level (school_id null)
  update users set school_id = default_id where school_id is null and role <> 'super_admin';
end $$;

-- Exactly ONE super admin: demote extras (keep the oldest), then enforce with a unique index
update users set role = 'admin', school_id = (select id from schools where slug = 'default-school')
where role = 'super_admin'
  and id <> (select id from users where role = 'super_admin' order by created_at asc limit 1);

create unique index if not exists one_super_admin_only on users ((role)) where role = 'super_admin';

-- Super admin must not belong to a school; everyone else must
alter table users drop constraint if exists users_school_rule;
alter table users add constraint users_school_rule
  check ((role = 'super_admin' and school_id is null) or (role <> 'super_admin' and school_id is not null)) not valid;

-- NOTE: if you have GLOBAL unique constraints (e.g. students.student_id, students.roll_no,
-- teachers.employee_id, vouchers.voucher_no) change them to be unique per school, e.g.:
--   alter table students drop constraint students_student_id_key;
--   create unique index students_school_student_id_uq on students (school_id, student_id);
