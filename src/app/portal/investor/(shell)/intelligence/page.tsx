import type { UserRole } from "@/lib/types";
import { InvestorIntelligenceView } from "@/components/investor/investor-intelligence-view";
import { InvestorProGate } from "@/components/investor/investor-portal-gate";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorIntelligencePage() {
  const { profile } = await requirePortalUser("investor");
  return (
    <InvestorProGate
      planTier={profile.plan_tier}
      role={profile.role as UserRole}
      titleKey="portal.investor.locked.intelligenceTitle"
      bodyKey="portal.investor.locked.intelligenceBody"
    >
      <InvestorIntelligenceView />
    </InvestorProGate>
  );
}
