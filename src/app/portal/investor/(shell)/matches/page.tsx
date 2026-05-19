import type { UserRole } from "@/lib/types";
import { InvestorMatchesView } from "@/components/investor/investor-matches-view";
import { InvestorProGate } from "@/components/investor/investor-portal-gate";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorMatchesPage() {
  const { profile } = await requirePortalUser("investor");
  return (
    <InvestorProGate
      planTier={profile.plan_tier}
      role={profile.role as UserRole}
      titleKey="portal.investor.locked.matchesTitle"
      bodyKey="portal.investor.locked.matchesBody"
    >
      <InvestorMatchesView />
    </InvestorProGate>
  );
}
