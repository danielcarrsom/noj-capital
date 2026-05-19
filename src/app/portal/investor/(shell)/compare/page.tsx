import type { UserRole } from "@/lib/types";
import { InvestorCompareView } from "@/components/investor/investor-compare-view";
import { InvestorProGate } from "@/components/investor/investor-portal-gate";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorComparePage() {
  const { profile } = await requirePortalUser("investor");
  return (
    <InvestorProGate
      planTier={profile.plan_tier}
      role={profile.role as UserRole}
      titleKey="portal.investor.locked.compareTitle"
      bodyKey="portal.investor.locked.compareBody"
    >
      <InvestorCompareView />
    </InvestorProGate>
  );
}
