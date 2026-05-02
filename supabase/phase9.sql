-- Phase 9: post-login / portal UX + investor onboarding fields + match investor updates
-- Run in Supabase SQL editor after prior migrations.

alter table founder_profiles add column if not exists city text;
alter table founder_profiles add column if not exists team_size int default 0;

alter table investor_profiles add column if not exists phone text;
alter table investor_profiles add column if not exists country text;
alter table investor_profiles add column if not exists city text;
alter table investor_profiles add column if not exists avatar_url text;
alter table investor_profiles add column if not exists onboarding_completed_at timestamptz;

do $$
begin
  alter type investor_type add value 'family_office';
exception
  when duplicate_object then null;
end $$;

drop policy if exists "matches_investor_update" on marketplace_matches;
create policy "matches_investor_update" on marketplace_matches
for update using (auth.uid() = investor_id) with check (auth.uid() = investor_id);
