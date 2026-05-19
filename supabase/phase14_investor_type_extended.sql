-- Extend investor_type enum for onboarding Step 2 (corporate VC, hedge fund)
-- Run in Supabase SQL editor after phase9.sql.

do $$
begin
  alter type investor_type add value 'corporate_vc';
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter type investor_type add value 'hedge_fund';
exception
  when duplicate_object then null;
end $$;
