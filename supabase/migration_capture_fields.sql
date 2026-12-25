alter table captures
  add column if not exists review_status text not null default 'unreviewed'
    check (review_status in ('unreviewed', 'eh_fine', 'banger', 'wall_of_fame')),
  add column if not exists thumbnail text;

create index if not exists captures_review_status_idx on captures(review_status);
