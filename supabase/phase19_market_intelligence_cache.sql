-- Market intelligence cache (NewsAPI + Claude, 6h TTL per investor)
create table if not exists public.market_intelligence_cache (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid references public.profiles (id) on delete cascade,
  insights jsonb,
  articles jsonb,
  generated_at timestamptz default now()
);

create unique index if not exists market_intelligence_cache_investor_id_key
  on public.market_intelligence_cache (investor_id);

alter table public.market_intelligence_cache enable row level security;

drop policy if exists "cache_owner" on public.market_intelligence_cache;
create policy "cache_owner" on public.market_intelligence_cache
  for all
  using (auth.uid () = investor_id)
  with check (auth.uid () = investor_id);
