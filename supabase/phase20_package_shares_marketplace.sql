-- Phase 20: founder marketplace package shares (email + platform)
-- Safe to re-run.

alter table public.package_shares
  add column if not exists share_type text default 'platform',
  add column if not exists recipient_name text,
  add column if not exists personal_message text;

-- investor_id may already reference investor_profiles; align with profiles when missing
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'package_shares' and column_name = 'investor_id'
  ) then
    alter table public.package_shares
      add column investor_id uuid references public.profiles(id) on delete set null;
  end if;
end $$;

comment on column public.package_shares.share_type is 'platform | email';
comment on column public.package_shares.personal_message is 'Optional note from founder when sharing';

-- Founders with marketplace access may search investor directory (name / profile fields)
drop policy if exists "investor_profiles_select_marketplace_founder" on public.investor_profiles;
create policy "investor_profiles_select_marketplace_founder" on public.investor_profiles
for select using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (
        p.role = 'admin'
        or (p.role = 'founder' and p.plan_tier in ('verified_founder', 'institutional', 'investor_ready', 'growth'))
      )
  )
);

drop policy if exists "investor_preferences_select_marketplace_founder" on public.investor_preferences;
create policy "investor_preferences_select_marketplace_founder" on public.investor_preferences
for select using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (
        p.role = 'admin'
        or (p.role = 'founder' and p.plan_tier in ('verified_founder', 'institutional', 'investor_ready', 'growth'))
      )
  )
);
