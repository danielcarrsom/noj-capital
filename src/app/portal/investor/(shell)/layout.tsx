import type { ReactNode } from "react";
import type { UserRole } from "@/lib/types";
import { InvestorPortalSidebar } from "@/components/investor/investor-portal-sidebar";
import { InvestorStickyUpgradeBanner } from "@/components/portal/investor-sticky-upgrade-banner";
import { PlanUpgradeBanner } from "@/components/portal/plan-upgrade-banner";
import { investorIsPro } from "@/lib/investor-props";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorShellLayout({ children }: { children: ReactNode }) {
  const { profile } = await requirePortalUser("investor");
  const isPro = investorIsPro(profile.plan_tier, profile.role as UserRole);
  const isFree = profile.plan_tier === "free_investor" && profile.role !== "admin";

  return (
    <div className="flex min-h-screen flex-col bg-[#060608] md:flex-row">
      <InvestorPortalSidebar isPro={isPro} />
      <div className="flex-1 px-4 py-6 md:px-10 md:py-10">
        {isFree ? <InvestorStickyUpgradeBanner /> : null}
        <PlanUpgradeBanner side="investor" planTier={profile.plan_tier} role={profile.role as UserRole} />
        {children}
      </div>
    </div>
  );
}
