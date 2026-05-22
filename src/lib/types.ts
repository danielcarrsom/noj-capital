export type UserRole = "founder" | "investor" | "admin";

/** Billing / access tier (see supabase/phase11_plan_tiers_v2.sql). */
export type PlanTier =
  | "free_founder"
  | "verified_founder"
  | "free_investor"
  | "investor_pro"
  | "institutional";

export type StartupStage =
  | "idea"
  | "pre_seed"
  | "seed"
  | "series_a"
  | "series_b_plus";
export type InvestorType =
  | "vc"
  | "accelerator"
  | "angel"
  | "family_office"
  | "corporate_vc"
  | "hedge_fund";

/** Row shape for `investor_profiles` (phase9+). Restart `npm run dev` after DB migrations so Supabase schema cache picks up new columns. */
export interface InvestorProfileRow {
  user_id: string;
  full_name: string | null;
  phone: string | null;
  country: string | null;
  city: string | null;
  avatar_url: string | null;
  region: string | null;
  investor_type: InvestorType | null;
  onboarding_completed_at: string | null;
  bio: string | null;
  investment_thesis: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  years_investing: string | null;
  investments_count: string | null;
  avg_check_size: string | null;
  notification_prefs: Record<string, boolean>;
}

export type DocumentStatus =
  | "pending"
  | "under_review"
  | "verified"
  | "action_required";

/** Row shape for `founder_profiles` (phase16+). */
export interface FounderProfileRow {
  user_id: string;
  full_name: string | null;
  phone: string | null;
  country: string | null;
  city: string | null;
  avatar_url: string | null;
  company_name: string | null;
}

export interface FounderApplication {
  founderName: string;
  email: string;
  phone: string;
  country: string;
  role: string;
  companyName: string;
  industry: string;
  operationRegion: string;
  yearFounded: number;
  annualRevenue: number;
  employeeCount: number;
  businessDescription: string;
  currentStage: StartupStage;
  capitalSeeking: number;
  useOfFunds: string;
  previousFundingRaised: number;
}

export type SubscriptionCheckoutPlan = "verified_founder" | "investor_pro";

export interface StartupPackage {
  id: string;
  founderId: string;
  status: "draft" | "under_review" | "ready" | "shared";
  version: number;
  readinessScore: number;
  officialReportSentAt?: string | null;
}
