import { PlanTier } from "@/lib/types";

export const planFeatures: Record<PlanTier, string[]> = {
  free: [
    "FINPREP library access",
    "Founder application and checklist",
    "Basic package draft"
  ],
  investor_ready: [
    "Everything in Free",
    "Readiness score",
    "Pre-verification workflow",
    "Marketplace access",
    "Package sharing"
  ],
  growth: [
    "Everything in Investor-Ready",
    "Ongoing package updates",
    "Version history",
    "Continuous monitoring",
    "Priority review"
  ]
};

export function canAccessMarketplace(plan: PlanTier): boolean {
  return plan === "investor_ready" || plan === "growth";
}

export function canAccessScoring(plan: PlanTier): boolean {
  return plan === "investor_ready" || plan === "growth";
}
