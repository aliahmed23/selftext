-- Links: Unreviewed / Reviewing / Banger / Hall of Fame. Adds the archive for links and thoughts.
begin;

alter table captures drop constraint if exists captures_review_status_check;
update captures set review_status = 'reviewing' where review_status = 'eh_fine';
update captures set review_status = 'hall_of_fame' where review_status = 'wall_of_fame';
alter table captures add constraint captures_review_status_check
  check (review_status in ('unreviewed', 'reviewing', 'banger', 'hall_of_fame'));

-- Empty means not archived.
alter table captures add column if not exists archived_at timestamptz;
alter table thoughts add column if not exists archived_at timestamptz;

commit;
