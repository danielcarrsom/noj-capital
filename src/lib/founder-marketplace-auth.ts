import { requireUserRole } from "@/lib/founder";
import { canFounderAccessMarketplace, coercePlanTier } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

export async function requireFounderMarketplace() {
  const auth = await requireUserRole("founder");
  if (!auth) return null;
  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "founder") ?? ("free_founder" as PlanTier);
  if (!canFounderAccessMarketplace(plan, auth.profile.role as "founder" | "admin")) {
    return { forbidden: true as const };
  }
  return { auth, plan };
}
