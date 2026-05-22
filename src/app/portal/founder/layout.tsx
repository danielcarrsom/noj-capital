import type { ReactNode } from "react";
import type { UserRole } from "@/lib/types";
import { FounderTabNav } from "@/components/portal/founder-tab-nav";
import { NojAssistant } from "@/components/portal/noj-assistant";
import { PlanUpgradeBanner } from "@/components/portal/plan-upgrade-banner";
import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { requirePortalUser } from "@/lib/portal-auth";
import { createClient } from "@/lib/supabase/server";

const side = [
  { href: "/portal/founder/package", labelKey: "portal.founder.nav.workspace" },
  { href: "/portal/founder/profile", labelKey: "portal.founder.nav.profile" },
  { href: "/portal/founder/noj-score", labelKey: "portal.founder.nav.nojScore" },
  { href: "/portal/founder/messages", labelKey: "portal.founder.nav.messages" },
  { href: "/portal/founder/intelligence", labelKey: "portal.founder.nav.intelligence" },
  { href: "/portal/founder/summaries", labelKey: "portal.founder.nav.summaries" },
  { href: "/portal/founder/marketplace", labelKey: "portal.founder.nav.marketplace" }
] as const;

export default async function FounderPortalLayout({ children }: { children: ReactNode }) {
  const { user, profile } = await requirePortalUser("founder");

  let nojAssistant: ReactNode = null;
  try {
    const supabase = await createClient();
    const { data: fp } = await supabase
      .from("founder_profiles")
      .select("full_name, company_name")
      .eq("user_id", user.id)
      .maybeSingle();

    const userName =
      fp?.full_name && fp.full_name.trim().length > 0
        ? fp.full_name.trim()
        : (user.email?.split("@")[0] ?? "User");

    nojAssistant = (
      <NojAssistant
        side="founder"
        userRole={profile.role}
        userName={userName}
        companyName={fp?.company_name?.trim() ? fp.company_name.trim() : null}
        planTier={profile.plan_tier}
      />
    );
  } catch {
    /* Assistant is optional — never block the portal shell */
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <PortalSidebar titleKey="portal.sidebar.founderTitle" items={side} />
      <div className="flex-1 px-4 py-6 md:px-10 md:py-10">
        <PlanUpgradeBanner side="founder" planTier={profile.plan_tier} role={profile.role as UserRole} />
        <FounderTabNav />
        {children}
      </div>
      {nojAssistant}
    </div>
  );
}
