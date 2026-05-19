-- Enable RLS
alter table profiles enable row level security;
alter table founder_profiles enable row level security;
alter table investor_profiles enable row level security;
alter table investor_preferences enable row level security;
alter table packages enable row level security;
alter table package_versions enable row level security;
alter table package_documents enable row level security;
alter table package_shares enable row level security;
alter table package_interactions enable row level security;
alter table marketplace_matches enable row level security;
alter table investor_saved_companies enable row level security;
alter table payments enable row level security;
alter table finprep_resources enable row level security;
alter table admin_scopes enable row level security;
alter table admin_audit_logs enable row level security;
alter table package_access_grants enable row level security;

-- Profiles
drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on profiles;
create policy "profiles_insert_own" on profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

-- Founder / investor profiles
drop policy if exists "founder_profiles_own_all" on founder_profiles;
create policy "founder_profiles_own_all" on founder_profiles
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "investor_profiles_own_all" on investor_profiles;
create policy "investor_profiles_own_all" on investor_profiles
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "investor_preferences_own_all" on investor_preferences;
create policy "investor_preferences_own_all" on investor_preferences
for all using (auth.uid() = investor_id) with check (auth.uid() = investor_id);

-- Packages and docs
drop policy if exists "packages_founder_all" on packages;
create policy "packages_founder_all" on packages
for all using (auth.uid() = founder_id) with check (auth.uid() = founder_id);

drop policy if exists "package_versions_founder_select" on package_versions;
create policy "package_versions_founder_select" on package_versions
for select using (
  exists (
    select 1 from packages p
    where p.id = package_versions.package_id and p.founder_id = auth.uid()
  )
);

drop policy if exists "package_versions_founder_insert" on package_versions;
create policy "package_versions_founder_insert" on package_versions
for insert with check (
  exists (
    select 1 from packages p
    where p.id = package_versions.package_id and p.founder_id = auth.uid()
  )
);

drop policy if exists "package_documents_founder_all" on package_documents;
create policy "package_documents_founder_all" on package_documents
for all using (auth.uid() = founder_id) with check (auth.uid() = founder_id);

-- Shares / matches / interactions
drop policy if exists "package_shares_owner_or_investor_select" on package_shares;
create policy "package_shares_owner_or_investor_select" on package_shares
for select using (auth.uid() = founder_id or auth.uid() = investor_id);

drop policy if exists "package_shares_founder_write" on package_shares;
create policy "package_shares_founder_write" on package_shares
for all using (auth.uid() = founder_id) with check (auth.uid() = founder_id);

drop policy if exists "package_access_grants_founder_all" on package_access_grants;
create policy "package_access_grants_founder_all" on package_access_grants
for all using (auth.uid() = founder_id) with check (auth.uid() = founder_id);

drop policy if exists "package_access_grants_investor_select" on package_access_grants;
create policy "package_access_grants_investor_select" on package_access_grants
for select using (auth.uid() = investor_id);

drop policy if exists "matches_participant_select" on marketplace_matches;
create policy "matches_participant_select" on marketplace_matches
for select using (auth.uid() = founder_id or auth.uid() = investor_id);

drop policy if exists "matches_founder_write" on marketplace_matches;
create policy "matches_founder_write" on marketplace_matches
for all using (auth.uid() = founder_id) with check (auth.uid() = founder_id);

drop policy if exists "interactions_participant_select" on package_interactions;
create policy "interactions_participant_select" on package_interactions
for select using (auth.uid() = founder_id or auth.uid() = investor_id);

drop policy if exists "interactions_participant_insert" on package_interactions;
create policy "interactions_participant_insert" on package_interactions
for insert with check (auth.uid() = founder_id or auth.uid() = investor_id);

-- Saved companies and payments
drop policy if exists "saved_companies_investor_all" on investor_saved_companies;
create policy "saved_companies_investor_all" on investor_saved_companies
for all using (auth.uid() = investor_id) with check (auth.uid() = investor_id);

drop policy if exists "payments_own_select" on payments;
create policy "payments_own_select" on payments for select using (auth.uid() = user_id);
drop policy if exists "payments_own_insert" on payments;
create policy "payments_own_insert" on payments for insert with check (auth.uid() = user_id);

-- Admin scopes and audit log visibility
drop policy if exists "admin_scopes_self_select" on admin_scopes;
create policy "admin_scopes_self_select" on admin_scopes
for select using (auth.uid() = user_id);

drop policy if exists "admin_audit_logs_actor_select" on admin_audit_logs;
create policy "admin_audit_logs_actor_select" on admin_audit_logs
for select using (auth.uid() = actor_user_id);

-- FINPREP resources are public readable
drop policy if exists "finprep_public_read" on finprep_resources;
create policy "finprep_public_read" on finprep_resources for select using (true);

-- Storage bucket policies for founder-documents
drop policy if exists "founder_docs_select_own" on storage.objects;
create policy "founder_docs_select_own" on storage.objects
for select to authenticated
using (
  bucket_id = 'founder-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "founder_docs_insert_own" on storage.objects;
create policy "founder_docs_insert_own" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'founder-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "founder_docs_update_own" on storage.objects;
create policy "founder_docs_update_own" on storage.objects
for update to authenticated
using (
  bucket_id = 'founder-documents'
  and split_part(name, '/', 1) = auth.uid()::text
)
with check (
  bucket_id = 'founder-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "founder_docs_delete_own" on storage.objects;
create policy "founder_docs_delete_own" on storage.objects
for delete to authenticated
using (
  bucket_id = 'founder-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

-- Legacy: investor avatars previously lived under founder-documents/avatars/...
drop policy if exists "founder_docs_investor_avatars_select_public" on storage.objects;
drop policy if exists "founder_docs_investor_avatars_insert_own" on storage.objects;
drop policy if exists "founder_docs_investor_avatars_update_own" on storage.objects;
drop policy if exists "founder_docs_investor_avatars_delete_own" on storage.objects;

-- Investor profile avatars: `avatars` bucket, path `{user_id}/{filename}` — see supabase/avatars_bucket.sql
drop policy if exists "avatars_select_public" on storage.objects;
create policy "avatars_select_public" on storage.objects
for select using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'avatars'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own" on storage.objects
for update to authenticated
using (
  bucket_id = 'avatars'
  and split_part(name, '/', 1) = auth.uid()::text
)
with check (
  bucket_id = 'avatars'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own" on storage.objects
for delete to authenticated
using (
  bucket_id = 'avatars'
  and split_part(name, '/', 1) = auth.uid()::text
);
