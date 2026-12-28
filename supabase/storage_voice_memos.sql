-- Private bucket for voice memo audio. The app plays files through temporary signed links.
insert into storage.buckets (id, name, public, file_size_limit)
values ('voice-memos', 'voice-memos', false, 26214400)
on conflict (id) do nothing;
