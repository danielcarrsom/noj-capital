-- Investor portal: messages, portfolio, calls, intelligence cache, profile prefs (idempotent)

-- ---------------------------------------------------------------------------
-- investor_messages
-- ---------------------------------------------------------------------------
create table if not exists public.investor_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  package_id uuid references public.packages (id) on delete set null,
  content text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists investor_messages_participants_idx
  on public.investor_messages (sender_id, receiver_id, created_at desc);

alter table public.investor_messages enable row level security;

drop policy if exists "messages_participants" on public.investor_messages;
create policy "messages_participants" on public.investor_messages
  for all
  using (auth.uid () = sender_id or auth.uid () = receiver_id)
  with check (auth.uid () = sender_id or auth.uid () = receiver_id);

-- ---------------------------------------------------------------------------
-- investor_portfolio
-- ---------------------------------------------------------------------------
create table if not exists public.investor_portfolio (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references public.profiles (id) on delete cascade,
  company_name text not null,
  founder_user_id uuid references public.profiles (id) on delete set null,
  package_id uuid references public.packages (id) on delete set null,
  investment_date date,
  investment_amount numeric,
  equity_pct numeric,
  status text not null default 'active',
  notes text,
  next_followup date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists investor_portfolio_investor_idx
  on public.investor_portfolio (investor_id, created_at desc);

alter table public.investor_portfolio enable row level security;

drop policy if exists "portfolio_owner" on public.investor_portfolio;
create policy "portfolio_owner" on public.investor_portfolio
  for all
  using (auth.uid () = investor_id)
  with check (auth.uid () = investor_id);

-- ---------------------------------------------------------------------------
-- investor_calls
-- ---------------------------------------------------------------------------
create table if not exists public.investor_calls (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references public.profiles (id) on delete cascade,
  founder_id uuid not null references public.profiles (id) on delete cascade,
  match_id uuid references public.marketplace_matches (id) on delete set null,
  scheduled_at timestamptz not null,
  duration_minutes int not null default 30,
  status text not null default 'scheduled',
  notes text,
  created_at timestamptz not null default now()
);

alter table public.investor_calls enable row level security;

drop policy if exists "calls_participants" on public.investor_calls;
create policy "calls_participants" on public.investor_calls
  for all
  using (auth.uid () = investor_id or auth.uid () = founder_id)
  with check (auth.uid () = investor_id or auth.uid () = founder_id);

-- ---------------------------------------------------------------------------
-- market intelligence cache (24h per investor)
-- ---------------------------------------------------------------------------
create table if not exists public.investor_intelligence_cache (
  investor_id uuid primary key references public.profiles (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  generated_at timestamptz not null default now()
);

alter table public.investor_intelligence_cache enable row level security;

drop policy if exists "intelligence_cache_owner" on public.investor_intelligence_cache;
create policy "intelligence_cache_owner" on public.investor_intelligence_cache
  for all
  using (auth.uid () = investor_id)
  with check (auth.uid () = investor_id);

-- ---------------------------------------------------------------------------
-- investor profile + preference extensions
-- ---------------------------------------------------------------------------
alter table public.investor_profiles
  add column if not exists bio text,
  add column if not exists investment_thesis text,
  add column if not exists linkedin_url text,
  add column if not exists website_url text,
  add column if not exists years_investing text,
  add column if not exists investments_count text,
  add column if not exists avg_check_size text,
  add column if not exists notification_prefs jsonb not null default '{
    "email_new_package": true,
    "email_score_updates": true,
    "email_weekly_digest": false
  }'::jsonb;

alter table public.investor_preferences
  add column if not exists min_noj_score int default 0,
  add column if not exists min_confidence text default 'low',
  add column if not exists min_verified_coverage int default 0;

-- Investors matched or shared with founders can read NOJ scores
drop policy if exists "noj_scores_investor_select_matched" on public.noj_scores;
create policy "noj_scores_investor_select_matched" on public.noj_scores
  for select
  using (
    exists (
      select 1
      from public.marketplace_matches m
      where m.investor_id = auth.uid ()
        and m.founder_id = noj_scores.founder_id
    )
    or exists (
      select 1
      from public.package_shares s
      where s.investor_id = auth.uid ()
        and s.package_id = noj_scores.package_id
    )
  );
