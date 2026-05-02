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
