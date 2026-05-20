-- Phase 17: unified messaging (message_threads + messages)
-- Coexists with legacy investor_messages; migrates rows when present.

-- ---------------------------------------------------------------------------
-- message_threads
-- ---------------------------------------------------------------------------
create table if not exists public.message_threads (
  id uuid primary key default gen_random_uuid(),
  participant_a uuid not null references public.profiles (id) on delete cascade,
  participant_b uuid not null references public.profiles (id) on delete cascade,
  matched boolean not null default false,
  initiated_by uuid not null references public.profiles (id) on delete cascade,
  approved_at timestamptz,
  declined boolean not null default false,
  created_at timestamptz not null default now(),
  constraint message_threads_participants_ordered check (participant_a < participant_b),
  constraint message_threads_distinct_participants check (participant_a <> participant_b),
  unique (participant_a, participant_b)
);

create index if not exists message_threads_participant_a_idx
  on public.message_threads (participant_a);

create index if not exists message_threads_participant_b_idx
  on public.message_threads (participant_b);

create index if not exists message_threads_initiated_by_idx
  on public.message_threads (initiated_by, created_at desc);

-- ---------------------------------------------------------------------------
-- messages
-- ---------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  content text not null check (char_length(content) <= 2000),
  read_at timestamptz,
  thread_id uuid not null references public.message_threads (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint messages_sender_not_receiver check (sender_id <> receiver_id)
);

create index if not exists messages_thread_idx on public.messages (thread_id, created_at asc);
create index if not exists messages_sender_idx on public.messages (sender_id, created_at desc);
create index if not exists messages_receiver_idx on public.messages (receiver_id, created_at desc);
create index if not exists messages_receiver_unread_idx
  on public.messages (receiver_id)
  where read_at is null;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.message_threads enable row level security;
alter table public.messages enable row level security;

drop policy if exists "threads_participants" on public.message_threads;
create policy "threads_participants" on public.message_threads
  for all
  using (auth.uid () = participant_a or auth.uid () = participant_b)
  with check (auth.uid () = participant_a or auth.uid () = participant_b);

drop policy if exists "messages_participants" on public.messages;
create policy "messages_participants" on public.messages
  for all
  using (auth.uid () = sender_id or auth.uid () = receiver_id)
  with check (auth.uid () = sender_id or auth.uid () = receiver_id);

-- Realtime (enable in Supabase Dashboard if not already on publication)
alter table public.messages replica identity full;

-- ---------------------------------------------------------------------------
-- Migrate legacy investor_messages (idempotent)
-- ---------------------------------------------------------------------------
insert into public.message_threads (participant_a, participant_b, matched, initiated_by, approved_at, created_at)
select
  least(im.sender_id, im.receiver_id),
  greatest(im.sender_id, im.receiver_id),
  true,
  (array_agg(im.sender_id order by im.created_at asc))[1],
  now(),
  min(im.created_at)
from public.investor_messages im
group by least(im.sender_id, im.receiver_id), greatest(im.sender_id, im.receiver_id)
on conflict (participant_a, participant_b) do nothing;

insert into public.messages (sender_id, receiver_id, content, read_at, thread_id, created_at)
select
  im.sender_id,
  im.receiver_id,
  im.content,
  im.read_at,
  mt.id,
  im.created_at
from public.investor_messages im
join public.message_threads mt
  on mt.participant_a = least(im.sender_id, im.receiver_id)
 and mt.participant_b = greatest(im.sender_id, im.receiver_id)
where not exists (
  select 1
  from public.messages m
  where m.sender_id = im.sender_id
    and m.receiver_id = im.receiver_id
    and m.created_at = im.created_at
    and m.content = im.content
);
