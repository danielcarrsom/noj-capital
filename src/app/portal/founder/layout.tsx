import type { ReactNode } from "react";
import type { UserRole } from "@/lib/types";
import { FounderTabNav } from "@/components/portal/founder-tab-nav";
import { PlanUpgradeBanner } from "@/components/portal/plan-upgrade-banner";
import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { requirePortalUser } from "@/lib/portal-auth";

const side = [
  { href: "/portal/founder/package", label: "Workspace" },
  { href: "/portal/founder/profile", label: "Profile" },
  { href: "/portal/founder/summaries", label: "Summaries" },
  { href: "/portal/founder/marketplace", label: "Marketplace" }
];

export default async function FounderPortalLayout({ children }: { children: ReactNode }) {
  const { profile } = await requirePortalUser("founder");
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <PortalSidebar title="Entrepreneur" items={side} />
      <div className="flex-1 px-4 py-6 md:px-10 md:py-10">
        <PlanUpgradeBanner side="founder" planTier={profile.plan_tier} role={profile.role as UserRole} />
        <FounderTabNav />
        {children}
      </div>
    </div>
  );
}
