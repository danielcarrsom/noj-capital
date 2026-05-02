-- Phase 10: marketplace visibility + investor response on shares
-- Run after phase9.sql

-- Founders matched to an investor may read limited investor profile for marketplace UI.
drop policy if exists "investor_profiles_select_matched_founder" on investor_profiles;
create policy "investor_profiles_select_matched_founder" on investor_profiles
for select using (
  exists (
    select 1 from marketplace_matches m
    where m.investor_id = investor_profiles.user_id
      and m.founder_id = auth.uid()
  )
);

drop policy if exists "investor_preferences_select_matched_founder" on investor_preferences;
create policy "investor_preferences_select_matched_founder" on investor_preferences
for select using (
  exists (
    select 1 from marketplace_matches m
    where m.investor_id = investor_preferences.investor_id
      and m.founder_id = auth.uid()
  )
);

-- Investors may update connection status on shares addressed to them.
drop policy if exists "package_shares_investor_update" on package_shares;
create policy "package_shares_investor_update" on package_shares
for update using (auth.uid() = investor_id) with check (auth.uid() = investor_id);
