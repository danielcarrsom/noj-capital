-- Phase 23: tighten messaging RLS (participant-scoped reads, session-bound writes)

alter table public.message_threads enable row level security;
alter table public.messages enable row level security;
alter table public.message_thread_members enable row level security;

alter table public.message_threads force row level security;
alter table public.messages force row level security;
alter table public.message_thread_members force row level security;

-- ---------------------------------------------------------------------------
-- message_threads
-- ---------------------------------------------------------------------------
drop policy if exists "threads_participants" on public.message_threads;
drop policy if exists "message_threads_select_participant" on public.message_threads;
drop policy if exists "message_threads_insert_participant" on public.message_threads;
drop policy if exists "message_threads_update_participant" on public.message_threads;

create policy "message_threads_select_participant" on public.message_threads
  for select
  using (
    (
      not is_group
      and participant_a is not null
      and participant_b is not null
      and (auth.uid() = participant_a or auth.uid() = participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      where m.thread_id = message_threads.id
        and m.user_id = auth.uid()
    )
  );

create policy "message_threads_insert_participant" on public.message_threads
  for insert
  with check (
    (
      not is_group
      and participant_a is not null
      and participant_b is not null
      and (auth.uid() = participant_a or auth.uid() = participant_b)
    )
    or (
      is_group
      and created_by = auth.uid()
    )
  );

create policy "message_threads_update_participant" on public.message_threads
  for update
  using (
    (
      not is_group
      and (auth.uid() = participant_a or auth.uid() = participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      where m.thread_id = message_threads.id
        and m.user_id = auth.uid()
    )
  )
  with check (
    (
      not is_group
      and (auth.uid() = participant_a or auth.uid() = participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      where m.thread_id = message_threads.id
        and m.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- message_thread_members
-- ---------------------------------------------------------------------------
drop policy if exists "thread_members_select_own" on public.message_thread_members;
drop policy if exists "thread_members_insert_self" on public.message_thread_members;
drop policy if exists "thread_members_update_own" on public.message_thread_members;
drop policy if exists "message_thread_members_select_own" on public.message_thread_members;
drop policy if exists "message_thread_members_insert_self" on public.message_thread_members;
drop policy if exists "message_thread_members_update_own" on public.message_thread_members;

create policy "message_thread_members_select_own" on public.message_thread_members
  for select
  using (auth.uid() = user_id);

create policy "message_thread_members_insert_self" on public.message_thread_members
  for insert
  with check (auth.uid() = user_id);

create policy "message_thread_members_update_own" on public.message_thread_members
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- messages
-- ---------------------------------------------------------------------------
drop policy if exists "messages_participants" on public.messages;
drop policy if exists "messages_select_participant" on public.messages;
drop policy if exists "messages_insert_sender" on public.messages;
drop policy if exists "messages_update_participant" on public.messages;

create policy "messages_select_participant" on public.messages
  for select
  using (
    auth.uid() = sender_id
    or auth.uid() = receiver_id
    or exists (
      select 1
      from public.message_threads t
      where t.id = messages.thread_id
        and not t.is_group
        and t.participant_a is not null
        and t.participant_b is not null
        and (auth.uid() = t.participant_a or auth.uid() = t.participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      join public.message_threads t on t.id = m.thread_id
      where m.thread_id = messages.thread_id
        and m.user_id = auth.uid()
        and t.is_group = true
    )
  );

create policy "messages_insert_sender" on public.messages
  for insert
  with check (
    auth.uid() = sender_id
    and (
      auth.uid() = receiver_id
      or receiver_id is null
      or exists (
        select 1
        from public.message_threads t
        where t.id = messages.thread_id
          and not t.is_group
          and (auth.uid() = t.participant_a or auth.uid() = t.participant_b)
      )
      or exists (
        select 1
        from public.message_thread_members m
        join public.message_threads t on t.id = m.thread_id
        where m.thread_id = messages.thread_id
          and m.user_id = auth.uid()
          and t.is_group = true
      )
    )
  );

create policy "messages_update_participant" on public.messages
  for update
  using (
    auth.uid() = sender_id
    or auth.uid() = receiver_id
    or exists (
      select 1
      from public.message_threads t
      where t.id = messages.thread_id
        and not t.is_group
        and (auth.uid() = t.participant_a or auth.uid() = t.participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      join public.message_threads t on t.id = m.thread_id
      where m.thread_id = messages.thread_id
        and m.user_id = auth.uid()
        and t.is_group = true
    )
  )
  with check (
    auth.uid() = sender_id
    or auth.uid() = receiver_id
    or exists (
      select 1
      from public.message_threads t
      where t.id = messages.thread_id
        and not t.is_group
        and (auth.uid() = t.participant_a or auth.uid() = t.participant_b)
    )
    or exists (
      select 1
      from public.message_thread_members m
      join public.message_threads t on t.id = m.thread_id
      where m.thread_id = messages.thread_id
        and m.user_id = auth.uid()
        and t.is_group = true
    )
  );
