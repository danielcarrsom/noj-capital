import type { ReactNode } from "react";
import type { UserRole } from "@/lib/types";
import { PlanUpgradeBanner } from "@/components/portal/plan-upgrade-banner";
import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { requirePortalUser } from "@/lib/portal-auth";

const items = [{ href: "/portal/investor/deals", labelKey: "portal.investor.nav.dealFlow" }] as const;

export default async function InvestorShellLayout({ children }: { children: ReactNode }) {
  const { profile } = await requirePortalUser("investor");
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <PortalSidebar titleKey="portal.sidebar.investorTitle" items={items} />
      <div className="flex-1 px-4 py-6 md:px-10 md:py-10">
        <PlanUpgradeBanner side="investor" planTier={profile.plan_tier} role={profile.role as UserRole} />
        {children}
      </div>
    </div>
  );
}
