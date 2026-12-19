create table if not exists llm_usage (
  day date primary key,
  calls integer not null default 0
);
-- Only the server's secret key may touch this table.
alter table llm_usage enable row level security;