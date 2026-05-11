import type { PlanTier, UserRole } from "@/lib/types";

/** Map legacy DB strings (pre–phase 11) to current tiers. */
export function coercePlanTier(raw: string | null | undefined, role: UserRole | null | undefined): PlanTier | null {
  if (!raw) {
    if (role === "founder") return "free_founder";
    if (role === "investor") return "free_investor";
    return null;
  }
  const v = raw as PlanTier;
  if (
    v === "free_founder" ||
    v === "verified_founder" ||
    v === "free_investor" ||
    v === "investor_pro" ||
    v === "institutional"
  ) {
    return v;
  }
  if (raw === "free") {
    return role === "investor" ? "free_investor" : "free_founder";
  }
  if (raw === "investor_ready" || raw === "growth") {
    return role === "investor" ? "investor_pro" : "verified_founder";
  }
  return null;
}

/** Admin accounts have unrestricted access to everything. */
export function isAdmin(role: UserRole | null | undefined): boolean {
  return role === "admin";
}

export function isFounderPaid(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return plan === "verified_founder" || plan === "institutional";
}

export function isInvestorPaid(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return plan === "investor_pro" || plan === "institutional";
}

/** Founder marketplace, scoring, NOJ verification workflow, distribution. */
export function canFounderAccessVerifiedFeatures(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return isFounderPaid(plan);
}

/** Alias: marketplace visibility for founders (listed to investors, recompute, send). */
export function canFounderAccessMarketplace(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return isFounderPaid(plan);
}

export function canFounderAccessScoring(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return isFounderPaid(plan);
}

export function canFounderAccessDocumentVerification(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return isFounderPaid(plan);
}

/** Investors always see matches; Pro unlocks filters, contact, deep data (UI + API). */
export function canInvestorUseProDealTools(plan: PlanTier, role?: UserRole | null): boolean {
  if (isAdmin(role)) return true;
  return isInvestorPaid(plan);
}

const founderOrder: PlanTier[] = ["free_founder", "verified_founder", "institutional"];
const investorOrder: PlanTier[] = ["free_investor", "investor_pro", "institutional"];

export function minPlanAppliesToRole(role: UserRole, min: PlanTier): boolean {
  if (role === "admin") return false; // admin has no minimum
  if (role === "founder") return founderOrder.includes(min);
  if (role === "investor") return investorOrder.includes(min);
  return false;
}

export function tierMeetsMinimum(role: UserRole, current: PlanTier | null, minimum: PlanTier): boolean {
  if (role === "admin") return true;
  const tier = coercePlanTier(current, role) ?? (role === "investor" ? "free_investor" : "free_founder");
  if (role === "founder") {
    if (!founderOrder.includes(minimum)) return true;
    return founderOrder.indexOf(tier) >= founderOrder.indexOf(minimum);
  }
  if (role === "investor") {
    if (!investorOrder.includes(minimum)) return true;
    return investorOrder.indexOf(tier) >= investorOrder.indexOf(minimum);
  }
  return true;
}

export function planLabel(tier: PlanTier): string {
  switch (tier) {
    case "free_founder":
      return "Free Founder";
    case "verified_founder":
      return "Verified Founder";
    case "free_investor":
      return "Free Investor";
    case "investor_pro":
      return "Investor Pro";
    case "institutional":
      return "Institutional";
    default:
      return tier;
  }
}
