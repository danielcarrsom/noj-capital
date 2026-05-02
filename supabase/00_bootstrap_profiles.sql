-- =============================================================================
-- Idempotent bootstrap: enums + profiles + RLS (safe to re-run)
-- Use when auth works but `profiles` is missing. For the full app, also run
-- supabase/FULL_SETUP.sql once in the Supabase SQL editor (or npm run db:bootstrap).
-- =============================================================================

create extension if not exists "pgcrypto";

do $$
begin
  create type app_role as enum ('founder', 'investor', 'admin');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type plan_tier as enum ('free', 'investor_ready', 'growth');
exception
  when duplicate_object then null;
end $$;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'founder',
  plan_tier plan_tier not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on profiles;
create policy "profiles_insert_own" on profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);
