-- Phase 22: Admin console — usage/error logs, profile moderation, audit enrichment

create table if not exists public.api_usage_logs (
  id uuid primary key default gen_random_uuid(),
  service text not null,
  endpoint text,
  user_id uuid references public.profiles (id) on delete set null,
  tokens_in int default 0,
  tokens_out int default 0,
  cost_estimate_cents int default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists api_usage_logs_created_at_idx on public.api_usage_logs (created_at desc);
create index if not exists api_usage_logs_service_idx on public.api_usage_logs (service);

create table if not exists public.error_logs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  message text not null,
  stack text,
  user_id uuid references public.profiles (id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists error_logs_created_at_idx on public.error_logs (created_at desc);

alter table public.profiles
  add column if not exists suspended boolean not null default false,
  add column if not exists last_active_at timestamptz,
  add column if not exists admin_display_name text,
  add column if not exists admin_avatar_url text;

alter table public.admin_audit_logs
  add column if not exists target_user_id uuid references public.profiles (id) on delete set null,
  add column if not exists details jsonb not null default '{}'::jsonb;

alter table public.api_usage_logs enable row level security;
alter table public.error_logs enable row level security;

drop policy if exists "api_usage_logs_admin_only" on public.api_usage_logs;
create policy "api_usage_logs_admin_only" on public.api_usage_logs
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

drop policy if exists "error_logs_admin_only" on public.error_logs;
create policy "error_logs_admin_only" on public.error_logs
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
