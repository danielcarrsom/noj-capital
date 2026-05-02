do $$ begin
  create type package_permission as enum ('summary_only', 'documents_view', 'documents_download');
exception
  when duplicate_object then null;
end $$;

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
