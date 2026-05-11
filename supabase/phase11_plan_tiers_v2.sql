-- Phase 11: Plan tiers v2 (founder / investor SKUs) + nullable role for post-signup path choice.
-- Run after prior migrations. Idempotent where possible.
-- Apply: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/phase11_plan_tiers_v2.sql

-- ---------------------------------------------------------------------------
-- 1) Convert plan_tier from enum to text (profiles + payments)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles'
      AND column_name = 'plan_tier'
      AND udt_name = 'plan_tier'
  ) THEN
    ALTER TABLE public.profiles ALTER COLUMN plan_tier DROP DEFAULT;
    ALTER TABLE public.profiles ALTER COLUMN plan_tier TYPE text USING plan_tier::text;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'payments'
      AND column_name = 'plan_tier'
      AND udt_name = 'plan_tier'
  ) THEN
    ALTER TABLE public.payments ALTER COLUMN plan_tier TYPE text USING plan_tier::text;
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 2) Migrate existing tier strings to v2 names
-- ---------------------------------------------------------------------------
UPDATE public.profiles
SET plan_tier = CASE
  WHEN role::text = 'founder' AND plan_tier = 'free' THEN 'free_founder'
  WHEN role::text = 'investor' AND plan_tier = 'free' THEN 'free_investor'
  WHEN role::text = 'founder' AND plan_tier IN ('investor_ready', 'growth') THEN 'verified_founder'
  WHEN role::text = 'investor' AND plan_tier IN ('investor_ready', 'growth') THEN 'investor_pro'
  WHEN role::text = 'admin' THEN COALESCE(NULLIF(plan_tier, ''), 'free_founder')
  ELSE COALESCE(plan_tier, 'free_founder')
END
WHERE plan_tier IS NOT NULL
  AND plan_tier IN ('free', 'investor_ready', 'growth');

UPDATE public.payments
SET plan_tier = CASE plan_tier
  WHEN 'free' THEN 'free_founder'
  WHEN 'investor_ready' THEN 'verified_founder'
  WHEN 'growth' THEN 'verified_founder'
  ELSE plan_tier
END
WHERE plan_tier IN ('free', 'investor_ready', 'growth');

-- ---------------------------------------------------------------------------
-- 3) Allow incomplete onboarding (sign-up before role selection)
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ALTER COLUMN role DROP NOT NULL;
ALTER TABLE public.profiles ALTER COLUMN plan_tier DROP NOT NULL;

UPDATE public.profiles SET plan_tier = NULL WHERE role IS NULL;

-- ---------------------------------------------------------------------------
-- 4) Constraints (drop/recreate for idempotency)
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_plan_tier_values;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_plan_tier_values CHECK (
    plan_tier IS NULL
    OR plan_tier IN (
      'free_founder',
      'verified_founder',
      'free_investor',
      'investor_pro',
      'institutional'
    )
  );

ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_plan_tier_values;
ALTER TABLE public.payments
  ADD CONSTRAINT payments_plan_tier_values CHECK (
    plan_tier IN (
      'free_founder',
      'verified_founder',
      'free_investor',
      'investor_pro',
      'institutional'
    )
  );

-- ---------------------------------------------------------------------------
-- 5) Drop legacy enum if unused
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND udt_name = 'plan_tier'
  ) THEN
    DROP TYPE IF EXISTS public.plan_tier;
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 6) Institutional sales inquiries (server-only writes via service role)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sales_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text,
  company text,
  message text NOT NULL,
  user_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sales_inquiries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "sales_inquiries_no_client" ON public.sales_inquiries;
CREATE POLICY "sales_inquiries_no_client" ON public.sales_inquiries FOR ALL USING (false) WITH CHECK (false);
