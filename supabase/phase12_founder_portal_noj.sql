-- Founder portal NOJ scoring + document review metadata (idempotent)
-- Run after schema / prior phases. Safe to re-run.

-- ---------------------------------------------------------------------------
-- noj_scores: AI-generated NOJ investment-readiness score per package
-- ---------------------------------------------------------------------------
create table if not exists noj_scores (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references packages (id) on delete cascade,
  founder_id uuid not null references founder_profiles (user_id) on delete cascade,
  total_score integer not null check (total_score >= 0 and total_score <= 100),
  breakdown jsonb not null default '{}'::jsonb,
  category_scores jsonb not null default '{}'::jsonb,
  model text not null default 'claude-sonnet-4-20250514',
  raw_response jsonb,
  created_at timestamptz not null default now (),
  created_by uuid references profiles (id) on delete set null
);

create index if not exists noj_scores_package_id_created_at_idx on noj_scores (package_id, created_at desc);

alter table noj_scores enable row level security;

drop policy if exists "noj_scores_founder_select_own" on noj_scores;
create policy "noj_scores_founder_select_own" on noj_scores for select using (auth.uid () = founder_id);

-- Inserts run via service role / admin client (bypasses RLS)

-- ---------------------------------------------------------------------------
-- package_documents: admin review fields (document_type already on base schema)
-- ---------------------------------------------------------------------------
alter table package_documents
add column if not exists admin_note text;

alter table package_documents
add column if not exists reviewed_at timestamptz;

alter table package_documents
add column if not exists reviewed_by uuid references profiles (id) on delete set null;

-- ---------------------------------------------------------------------------
-- packages: official verification report gate for marketplace tab
-- ---------------------------------------------------------------------------
alter table packages
add column if not exists official_report_sent_at timestamptz;

comment on column packages.official_report_sent_at is 'Founder sent official verification summary (tab 3 complete).';
