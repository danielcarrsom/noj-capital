-- Public avatars bucket for investor profile photos.
-- Run in Supabase SQL editor after prior migrations.
-- Create bucket in Dashboard → Storage if insert fails (name: avatars, public: true).

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

alter table investor_profiles add column if not exists avatar_url text;
alter table founder_profiles add column if not exists avatar_url text;

drop policy if exists "avatars_select_public" on storage.objects;
create policy "avatars_select_public" on storage.objects
for select using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'avatars'
  and (
    split_part(name, '/', 1) = auth.uid()::text
    or (
      split_part(name, '/', 1) = 'founders'
      and split_part(name, '/', 2) = auth.uid()::text
    )
  )
);

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own" on storage.objects
for update to authenticated
using (
  bucket_id = 'avatars'
  and (
    split_part(name, '/', 1) = auth.uid()::text
    or (
      split_part(name, '/', 1) = 'founders'
      and split_part(name, '/', 2) = auth.uid()::text
    )
  )
)
with check (
  bucket_id = 'avatars'
  and (
    split_part(name, '/', 1) = auth.uid()::text
    or (
      split_part(name, '/', 1) = 'founders'
      and split_part(name, '/', 2) = auth.uid()::text
    )
  )
);

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own" on storage.objects
for delete to authenticated
using (
  bucket_id = 'avatars'
  and (
    split_part(name, '/', 1) = auth.uid()::text
    or (
      split_part(name, '/', 1) = 'founders'
      and split_part(name, '/', 2) = auth.uid()::text
    )
  )
);
