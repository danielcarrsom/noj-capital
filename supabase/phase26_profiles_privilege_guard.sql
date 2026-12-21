-- Phase 26: stop signed-in users from changing their own role, plan or suspension.
--
-- "profiles_update_own" lets a person update their own row, and that row also holds the
-- fields that decide what they may do: role ('admin' opens the admin console), plan_tier
-- (paid features) and suspended. RLS works per row, not per column, so the policy alone
-- allowed anyone with an account to set role = 'admin' through the public API.
--
-- This trigger checks those fields for requests made with a user's own session (database
-- roles anon and authenticated). The server's service role (admin console, Stripe webhook)
-- and the SQL editor are not affected.
--
-- Still allowed for a user: choosing founder or investor ONCE (sign-up), on a free plan.
-- Safe to run more than once.

create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role is not null and new.role::text not in ('founder', 'investor') then
      raise exception 'role not allowed' using errcode = '42501';
    end if;
    if new.plan_tier is not null and new.plan_tier::text not in ('free_founder', 'free_investor') then
      raise exception 'plan not allowed' using errcode = '42501';
    end if;
    if coalesce(new.suspended, false) then
      raise exception 'suspended not allowed' using errcode = '42501';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id then
    raise exception 'id cannot change' using errcode = '42501';
  end if;
  if new.role is distinct from old.role
     and not (old.role is null and new.role::text in ('founder', 'investor')) then
    raise exception 'role cannot change' using errcode = '42501';
  end if;
  if new.plan_tier is distinct from old.plan_tier
     and coalesce(new.plan_tier::text, '') not in ('free_founder', 'free_investor') then
    raise exception 'plan cannot change' using errcode = '42501';
  end if;
  if new.suspended is distinct from old.suspended then
    raise exception 'suspended cannot change' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function public.guard_profile_privileges() from public, anon, authenticated;

drop trigger if exists guard_profile_privileges on public.profiles;
create trigger guard_profile_privileges
  before insert or update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- Visitors who are not signed in never write profiles.
revoke insert, update, delete, truncate on public.profiles from anon;
revoke delete, truncate on public.profiles from authenticated;
