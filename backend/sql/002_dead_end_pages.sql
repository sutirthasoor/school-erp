-- Tables for teacher leave / schedule and parent communication pages. Run after 001.
create table if not exists teacher_leaves (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete restrict,
  teacher_id uuid not null references teachers(id) on delete cascade,
  type text not null default 'casual',
  from_date date not null, to_date date not null,
  reason text, status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists teacher_schedules (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete restrict,
  teacher_id uuid not null references teachers(id) on delete cascade,
  day text not null, period int, start_time text, end_time text,
  class text, subject text, room text,
  created_at timestamptz not null default now()
);
create table if not exists parent_communications (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete restrict,
  parent_id uuid not null references parents(id) on delete cascade,
  channel text not null default 'note', subject text, message text not null,
  sent_by uuid, created_at timestamptz not null default now()
);
create index if not exists teacher_leaves_school_idx on teacher_leaves (school_id, teacher_id);
create index if not exists teacher_schedules_school_idx on teacher_schedules (school_id, teacher_id);
create index if not exists parent_comms_school_idx on parent_communications (school_id, parent_id);
