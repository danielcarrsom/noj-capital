import { canInvestorUseProDealTools } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

export function investorIsPro(planTier: PlanTier, role: UserRole): boolean {
  return canInvestorUseProDealTools(planTier, role);
}
