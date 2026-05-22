-- Phase 24: Admin messaging/profile identity (replaces profiles.admin_display_name / admin_avatar_url)

create table if not exists public.admin_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  full_name text,
  title text,
  bio text,
  linkedin_url text,
  avatar_url text
);

alter table public.admin_profiles enable row level security;

drop policy if exists "admin_profiles_admin_only" on public.admin_profiles;
create policy "admin_profiles_admin_only" on public.admin_profiles
  for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Migrate legacy columns on profiles if phase22 added them
insert into public.admin_profiles (user_id, full_name, avatar_url)
select p.id, p.admin_display_name, p.admin_avatar_url
from public.profiles p
where p.role = 'admin'
  and (p.admin_display_name is not null or p.admin_avatar_url is not null)
on conflict (user_id) do update
  set
    full_name = coalesce(excluded.full_name, public.admin_profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.admin_profiles.avatar_url);

alter table public.profiles
  drop column if exists admin_display_name,
  drop column if exists admin_avatar_url;
