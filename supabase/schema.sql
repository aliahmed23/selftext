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
  board_column text not null default 'review'
);

create index captures_status_idx on captures(status);
create index captures_board_column_idx on captures(board_column);
