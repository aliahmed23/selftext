create table if not exists thoughts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  created_at timestamptz not null default now(),
  text text,
  voice_memo text,
  category text,
  status text not null default 'unreviewed'
    check (status in ('unreviewed', 'processed', 'bangers')),
  check (text is not null or voice_memo is not null)
);

create index if not exists thoughts_created_at_idx on thoughts(created_at);

-- The app uses the service role key, which bypasses this. It blocks everyone else.
alter table thoughts enable row level security;
