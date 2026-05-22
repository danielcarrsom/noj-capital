-- Admin profile photos in the public `avatars` bucket under admin/{user_id}/avatar.{ext}
-- Run after phase16_founder_avatar.sql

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
    or (
      split_part(name, '/', 1) = 'admin'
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
    or (
      split_part(name, '/', 1) = 'admin'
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
    or (
      split_part(name, '/', 1) = 'admin'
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
    or (
      split_part(name, '/', 1) = 'admin'
      and split_part(name, '/', 2) = auth.uid()::text
    )
  )
);
