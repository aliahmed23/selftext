create table users (
  id uuid primary key default gen_random_uuid(),
  phone_number text not null unique,
  created_at timestamptz not null default now()
);

create table captures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  created_at timestamptz not null default now(),
  original_message text not null,
  url text,
  title text,
  domain text,
  summary text,
  category text,
  tags text[],
  user_notes text,
  generated_action text,
  status text not null default 'pending',
  processed_at timestamptz,
  board_column text not null default 'review', -- legacy, replaced by review_status
  review_status text not null default 'unreviewed'
    check (review_status in ('unreviewed', 'reviewing', 'banger', 'hall_of_fame')),
  thumbnail text,
  transcript text,
  archived_at timestamptz, -- empty means not archived
  seen_at timestamptz -- empty means new
);

create index captures_status_idx on captures(status);
create index captures_board_column_idx on captures(board_column);
create index captures_review_status_idx on captures(review_status);

create table if not exists thoughts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  created_at timestamptz not null default now(),
  text text,
  voice_memo text,
  category text,
  status text not null default 'unreviewed'
    check (status in ('unreviewed', 'processed', 'bangers')),
  archived_at timestamptz, -- empty means not archived
  seen_at timestamptz, -- empty means new
  check (text is not null or voice_memo is not null)
);

create index if not exists thoughts_created_at_idx on thoughts(created_at);

-- The app uses the service role key, which bypasses this. It blocks everyone else.
alter table thoughts enable row level security;
