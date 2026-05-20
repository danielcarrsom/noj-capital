-- Phase 18: group messaging (message_thread_members + thread metadata)

alter table public.message_threads
  add column if not exists is_group boolean not null default false,
  add column if not exists group_name text,
  add column if not exists group_avatar_url text,
  add column if not exists created_by uuid references public.profiles (id) on delete set null;

alter table public.message_threads
  alter column participant_a drop not null,
  alter column participant_b drop not null;

alter table public.message_threads drop constraint if exists message_threads_participants_ordered;
alter table public.message_threads drop constraint if exists message_threads_distinct_participants;
alter table public.message_threads drop constraint if exists message_threads_participant_a_participant_b_key;

alter table public.message_threads
  add constraint message_threads_direct_participants check (
    is_group
    or (
      participant_a is not null
      and participant_b is not null
      and participant_a < participant_b
      and participant_a <> participant_b
    )
  );

create unique index if not exists message_threads_direct_pair_unique
  on public.message_threads (participant_a, participant_b)
  where is_group = false and participant_a is not null and participant_b is not null;

create index if not exists message_threads_is_group_idx
  on public.message_threads (is_group, created_at desc);

-- ---------------------------------------------------------------------------
-- message_thread_members
-- ---------------------------------------------------------------------------
create table if not exists public.message_thread_members (
  thread_id uuid not null references public.message_threads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  primary key (thread_id, user_id)
);

create index if not exists message_thread_members_user_idx
  on public.message_thread_members (user_id, joined_at desc);

alter table public.message_thread_members enable row level security;

drop policy if exists "thread_members_select_own" on public.message_thread_members;
create policy "thread_members_select_own" on public.message_thread_members
  for select
  using (auth.uid () = user_id);

drop policy if exists "thread_members_insert_self" on public.message_thread_members;
create policy "thread_members_insert_self" on public.message_thread_members
  for insert
  with check (auth.uid () = user_id);

drop policy if exists "thread_members_update_own" on public.message_thread_members;
create policy "thread_members_update_own" on public.message_thread_members
  for update
  using (auth.uid () = user_id)
  with check (auth.uid () = user_id);

-- ---------------------------------------------------------------------------
-- messages: nullable receiver for group broadcasts
-- ---------------------------------------------------------------------------
alter table public.messages
  alter column receiver_id drop not null;

alter table public.messages drop constraint if exists messages_sender_not_receiver;
alter table public.messages
  add constraint messages_sender_not_receiver check (
    receiver_id is null or sender_id <> receiver_id
  );

-- ---------------------------------------------------------------------------
-- RLS: threads (direct participants or group members)
-- ---------------------------------------------------------------------------
drop policy if exists "threads_participants" on public.message_threads;
create policy "threads_participants" on public.message_threads
  for all
  using (
    (
      not is_group
      and (auth.uid () = participant_a or auth.uid () = participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      where m.thread_id = message_threads.id
        and m.user_id = auth.uid ()
    )
  )
  with check (
    (
      not is_group
      and (auth.uid () = participant_a or auth.uid () = participant_b)
    )
    or (
      is_group
      and created_by = auth.uid ()
      and exists (
        select 1
        from public.message_thread_members m
        where m.thread_id = message_threads.id
          and m.user_id = auth.uid ()
      )
    )
  );

-- ---------------------------------------------------------------------------
-- RLS: messages (direct or group member)
-- ---------------------------------------------------------------------------
drop policy if exists "messages_participants" on public.messages;
create policy "messages_participants" on public.messages
  for all
  using (
    auth.uid () = sender_id
    or auth.uid () = receiver_id
    or exists (
      select 1
      from public.message_thread_members m
      join public.message_threads t on t.id = m.thread_id
      where m.thread_id = messages.thread_id
        and m.user_id = auth.uid ()
        and t.is_group = true
    )
  )
  with check (
    auth.uid () = sender_id
    and (
      auth.uid () = receiver_id
      or receiver_id is null
      or exists (
        select 1
        from public.message_thread_members m
        join public.message_threads t on t.id = m.thread_id
        where m.thread_id = messages.thread_id
          and m.user_id = auth.uid ()
          and t.is_group = true
      )
    )
  );
