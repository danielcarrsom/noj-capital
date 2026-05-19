-- FINPREP suggestions + user bookmarks (idempotent)
-- Run in Supabase SQL editor after prior phases.

create table if not exists finprep_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  resource_name text not null,
  url text not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create index if not exists finprep_suggestions_created_at_idx on finprep_suggestions (created_at desc);

alter table finprep_suggestions enable row level security;

drop policy if exists "finprep_suggestions_insert" on finprep_suggestions;
create policy "finprep_suggestions_insert" on finprep_suggestions
  for insert
  with check (
    (auth.uid () is null and user_id is null)
    or (auth.uid () is not null and (user_id is null or user_id = auth.uid ()))
  );

drop policy if exists "finprep_suggestions_admin_select" on finprep_suggestions;
create policy "finprep_suggestions_admin_select" on finprep_suggestions
  for select
  using (
    exists (
      select 1
      from profiles
      where profiles.id = auth.uid ()
        and profiles.role = 'admin'
    )
  );

-- ---------------------------------------------------------------------------

create table if not exists user_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  resource_url text not null,
  title text not null,
  category text not null,
  created_at timestamptz not null default now(),
  unique (user_id, resource_url)
);

create index if not exists user_bookmarks_user_id_idx on user_bookmarks (user_id, created_at desc);

alter table user_bookmarks enable row level security;

drop policy if exists "user_bookmarks_select_own" on user_bookmarks;
create policy "user_bookmarks_select_own" on user_bookmarks
  for select
  using (auth.uid () = user_id);

drop policy if exists "user_bookmarks_insert_own" on user_bookmarks;
create policy "user_bookmarks_insert_own" on user_bookmarks
  for insert
  with check (auth.uid () = user_id);

drop policy if exists "user_bookmarks_update_own" on user_bookmarks;
create policy "user_bookmarks_update_own" on user_bookmarks
  for update
  using (auth.uid () = user_id)
  with check (auth.uid () = user_id);

drop policy if exists "user_bookmarks_delete_own" on user_bookmarks;
create policy "user_bookmarks_delete_own" on user_bookmarks
  for delete
  using (auth.uid () = user_id);
