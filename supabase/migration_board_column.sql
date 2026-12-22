alter table captures
  add column if not exists board_column text not null default 'review';

create index if not exists captures_board_column_idx on captures(board_column);
