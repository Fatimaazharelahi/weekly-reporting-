-- Weekly Progress Reporter schema.
-- Run this once in the Supabase SQL editor for your project.

create extension if not exists pgcrypto;

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  author text not null,
  answers jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (week_start, author)
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  week_start date not null unique,
  generated_md text,
  edited_md text,
  generated_at timestamptz
);

-- Keep updated_at current on every write.
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists submissions_set_updated_at on submissions;
create trigger submissions_set_updated_at
  before update on submissions
  for each row
  execute function set_updated_at();

-- Row-level security: no client-side key (anon/authenticated) can read or
-- write these tables. All access goes through the server-side service role
-- key, which bypasses RLS entirely, so no policy needs to grant it access.
alter table submissions enable row level security;
alter table reports enable row level security;
