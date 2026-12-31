-- Remembers which links and thoughts have been seen, for the "new" counts.
begin;

-- Everything already saved counts as seen. Later cards start empty, meaning new.
alter table captures add column if not exists seen_at timestamptz default now();
alter table captures alter column seen_at drop default;
alter table thoughts add column if not exists seen_at timestamptz default now();
alter table thoughts alter column seen_at drop default;

commit;
