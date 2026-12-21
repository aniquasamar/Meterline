-- Day 5 tables. Run once in the Supabase SQL editor.
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  snapshot jsonb not null,
  baseline numeric not null,
  optimised numeric not null,
  monthly_saving numeric not null,
  annual_saving numeric not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  wants_alerts boolean not null default false,
  created_at timestamptz not null default now(),
  unique (report_id, email)
);

create table if not exists rate_hits (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists rate_hits_key_at on rate_hits (key, at);

-- No policies are added, so only the server's secret key can read or write these tables.
alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_hits enable row level security;