-- In-app problem reports (a broken control, a bad question) with context, shown
-- to the parent. One-time structural setup; safe to run more than once.
create table if not exists problem_reports (
  id         uuid primary key default gen_random_uuid(),
  child_id   uuid references users(id) on delete set null,
  child_name text,
  path       text,
  kind       text,
  note       text,
  resolved   boolean not null default false,
  created_at timestamptz not null default now()
);
alter table problem_reports enable row level security;
create index if not exists problem_reports_recent on problem_reports(created_at desc);
