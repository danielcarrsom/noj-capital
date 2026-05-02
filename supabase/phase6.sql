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
