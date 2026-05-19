import type { UserRole } from "@/lib/types";
import { InvestorNojScoreCenter } from "@/components/investor/investor-noj-score-center";
import { InvestorProGate } from "@/components/investor/investor-portal-gate";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorNojScorePage() {
  const { profile } = await requirePortalUser("investor");
  return (
    <InvestorProGate
      planTier={profile.plan_tier}
      role={profile.role as UserRole}
      titleKey="portal.investor.locked.nojTitle"
      bodyKey="portal.investor.locked.nojBody"
    >
      <InvestorNojScoreCenter />
    </InvestorProGate>
  );
}
