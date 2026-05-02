export type UserRole = "founder" | "investor" | "admin";
export type PlanTier = "free" | "investor_ready" | "growth";
export type StartupStage =
  | "idea"
  | "pre_seed"
  | "seed"
  | "series_a"
  | "series_b_plus";
export type InvestorType = "vc" | "accelerator" | "angel" | "family_office";

export type DocumentStatus =
  | "pending"
  | "under_review"
  | "verified"
  | "action_required";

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

export interface StartupPackage {
  id: string;
  founderId: string;
  status: "draft" | "under_review" | "ready" | "shared";
  version: number;
  readinessScore: number;
}
