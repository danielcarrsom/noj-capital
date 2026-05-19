import type { UserRole } from "@/lib/types";
import { InvestorPackagesView } from "@/components/investor/investor-packages-view";
import { investorIsPro } from "@/lib/investor-props";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorPackagesPage() {
  const { profile } = await requirePortalUser("investor");
  const isPro = investorIsPro(profile.plan_tier, profile.role as UserRole);
  return <InvestorPackagesView isPro={isPro} />;
}
