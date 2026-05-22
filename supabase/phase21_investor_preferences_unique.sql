-- One preferences row per investor (enables upsert on investor_id for profile save)

-- Keep the newest row when duplicates exist (safe to re-run)
delete from public.investor_preferences p
using public.investor_preferences p2
where p.investor_id = p2.investor_id
  and p.created_at < p2.created_at;

create unique index if not exists investor_preferences_investor_id_key
  on public.investor_preferences (investor_id);
