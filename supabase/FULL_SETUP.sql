-- =============================================================================
-- NOJ Capital — full setup (run once in Supabase Dashboard → SQL Editor)
-- Combines: schema.sql + rls.sql
-- After this: create Storage bucket `founder-documents` (private) if not exists.
-- =============================================================================

create extension if not exists "pgcrypto";

create type app_role as enum ('founder', 'investor', 'admin');
create type plan_tier as enum ('free', 'investor_ready', 'growth');
create type investor_type as enum ('vc', 'accelerator', 'angel');
create type startup_stage as enum ('idea', 'pre_seed', 'seed', 'series_a', 'series_b_plus');
create type package_status as enum ('draft', 'under_review', 'ready', 'shared');
create type document_status as enum ('pending', 'under_review', 'verified', 'action_required');
create type connection_status as enum ('sent', 'viewed', 'interested', 'declined', 'contacted');
create type package_permission as enum ('summary_only', 'documents_view', 'documents_download');

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'founder',
  plan_tier plan_tier not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists founder_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  full_name text,
  phone text,
  country text,
  company_name text,
  roc_number text,
  industry text,
  operation_region text,
  year_founded int,
  annual_revenue numeric(14,2) default 0,
  employee_count int default 0,
  business_description text,
  website text,
  legal_entity_type text,
  current_stage startup_stage,
  capital_seeking numeric(14,2) default 0,
  use_of_funds text,
  previous_funding_raised numeric(14,2) default 0
);

create table if not exists investor_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  full_name text,
  region text,
  investor_type investor_type,
  professional_info text,
  investment_thesis text,
  min_ticket numeric(14,2) default 0,
  max_ticket numeric(14,2) default 0
);

create table if not exists investor_preferences (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references investor_profiles(user_id) on delete cascade,
  industries text[] not null default '{}',
  regions text[] not null default '{}',
  stages startup_stage[] not null default '{}',
  company_size text[] not null default '{}',
  entrepreneur_type text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists packages (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  status package_status not null default 'draft',
  version int not null default 1,
  readiness_score int not null default 1,
  summary jsonb not null default '{}'::jsonb,
  issues jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  verified jsonb not null default '[]'::jsonb,
  next_steps jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists package_versions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages(id) on delete cascade,
  version int not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists package_documents (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages(id) on delete cascade,
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  document_type text not null,
  status document_status not null default 'pending',
  storage_path text not null,
  uploaded_at timestamptz not null default now()
);

create table if not exists finprep_resources (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  description text,
  content_link text not null,
  difficulty text,
  tags text[] not null default '{}',
  resource_type text not null default 'article',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists investor_saved_companies (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references investor_profiles(user_id) on delete cascade,
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (investor_id, founder_id)
);

create table if not exists package_shares (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages(id) on delete cascade,
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  investor_id uuid references investor_profiles(user_id) on delete set null,
  recipient_email text,
  status connection_status not null default 'sent',
  sent_at timestamptz not null default now(),
  viewed_at timestamptz
);

create table if not exists package_access_grants (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages(id) on delete cascade,
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  investor_id uuid references investor_profiles(user_id) on delete cascade,
  recipient_email text,
  share_id uuid references package_shares(id) on delete set null,
  permission package_permission not null default 'documents_view',
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists package_interactions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages(id) on delete cascade,
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  investor_id uuid references investor_profiles(user_id) on delete set null,
  share_id uuid references package_shares(id) on delete set null,
  interaction_type text not null,
  note text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists marketplace_matches (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references founder_profiles(user_id) on delete cascade,
  investor_id uuid not null references investor_profiles(user_id) on delete cascade,
  package_id uuid references packages(id) on delete set null,
  match_score int not null default 0,
  status connection_status not null default 'sent',
  created_at timestamptz not null default now(),
  unique (founder_id, investor_id, package_id)
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_payment_intent_id text,
  stripe_checkout_session_id text,
  plan_tier plan_tier not null,
  amount_cents int not null default 0,
  currency text not null default 'usd',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists admin_scopes (
  user_id uuid primary key references profiles(id) on delete cascade,
  scopes text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references profiles(id) on delete cascade,
  actor_scopes text[] not null default '{}'::text[],
  action text not null,
  target_type text not null,
  target_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security (from rls.sql)
-- ---------------------------------------------------------------------------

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

drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on profiles;
create policy "profiles_insert_own" on profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

drop policy if exists "founder_profiles_own_all" on founder_profiles;
create policy "founder_profiles_own_all" on founder_profiles
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "investor_profiles_own_all" on investor_profiles;
create policy "investor_profiles_own_all" on investor_profiles
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "investor_preferences_own_all" on investor_preferences;
create policy "investor_preferences_own_all" on investor_preferences
for all using (auth.uid() = investor_id) with check (auth.uid() = investor_id);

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

drop policy if exists "saved_companies_investor_all" on investor_saved_companies;
create policy "saved_companies_investor_all" on investor_saved_companies
for all using (auth.uid() = investor_id) with check (auth.uid() = investor_id);

drop policy if exists "payments_own_select" on payments;
create policy "payments_own_select" on payments for select using (auth.uid() = user_id);
drop policy if exists "payments_own_insert" on payments;
create policy "payments_own_insert" on payments for insert with check (auth.uid() = user_id);

drop policy if exists "admin_scopes_self_select" on admin_scopes;
create policy "admin_scopes_self_select" on admin_scopes
for select using (auth.uid() = user_id);

drop policy if exists "admin_audit_logs_actor_select" on admin_audit_logs;
create policy "admin_audit_logs_actor_select" on admin_audit_logs
for select using (auth.uid() = actor_user_id);

drop policy if exists "finprep_public_read" on finprep_resources;
create policy "finprep_public_read" on finprep_resources for select using (true);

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

-- ---------------------------------------------------------------------------
-- Privilege guard (from phase26_profiles_privilege_guard.sql)
-- ---------------------------------------------------------------------------

alter table public.profiles add column if not exists suspended boolean default false;

-- Phase 26: stop signed-in users from changing their own role, plan or suspension.
--
-- "profiles_update_own" lets a person update their own row, and that row also holds the
-- fields that decide what they may do: role ('admin' opens the admin console), plan_tier
-- (paid features) and suspended. RLS works per row, not per column, so the policy alone
-- allowed anyone with an account to set role = 'admin' through the public API.
--
-- This trigger checks those fields for requests made with a user's own session (database
-- roles anon and authenticated). The server's service role (admin console, Stripe webhook)
-- and the SQL editor are not affected.
--
-- Still allowed for a user: choosing founder or investor ONCE (sign-up), on a free plan.
-- Safe to run more than once.

create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role is not null and new.role::text not in ('founder', 'investor') then
      raise exception 'role not allowed' using errcode = '42501';
    end if;
    if new.plan_tier is not null and new.plan_tier::text not in ('free_founder', 'free_investor') then
      raise exception 'plan not allowed' using errcode = '42501';
    end if;
    if coalesce(new.suspended, false) then
      raise exception 'suspended not allowed' using errcode = '42501';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id then
    raise exception 'id cannot change' using errcode = '42501';
  end if;
  if new.role is distinct from old.role
     and not (old.role is null and new.role::text in ('founder', 'investor')) then
    raise exception 'role cannot change' using errcode = '42501';
  end if;
  if new.plan_tier is distinct from old.plan_tier
     and coalesce(new.plan_tier::text, '') not in ('free_founder', 'free_investor') then
    raise exception 'plan cannot change' using errcode = '42501';
  end if;
  if new.suspended is distinct from old.suspended then
    raise exception 'suspended cannot change' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function public.guard_profile_privileges() from public, anon, authenticated;

drop trigger if exists guard_profile_privileges on public.profiles;
create trigger guard_profile_privileges
  before insert or update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- Visitors who are not signed in never write profiles.
revoke insert, update, delete, truncate on public.profiles from anon;
revoke delete, truncate on public.profiles from authenticated;
