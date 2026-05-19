import type { UserRole } from "@/lib/types";
import { InvestorPortfolioView } from "@/components/investor/investor-portfolio-view";
import { InvestorProGate } from "@/components/investor/investor-portal-gate";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorPortfolioPage() {
  const { profile } = await requirePortalUser("investor");
  return (
    <InvestorProGate
      planTier={profile.plan_tier}
      role={profile.role as UserRole}
      titleKey="portal.investor.locked.portfolioTitle"
      bodyKey="portal.investor.locked.portfolioBody"
    >
      <InvestorPortfolioView />
    </InvestorProGate>
  );
}
