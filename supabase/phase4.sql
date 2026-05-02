alter table if exists payments
  add column if not exists stripe_checkout_session_id text,
  add column if not exists updated_at timestamptz not null default now();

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
