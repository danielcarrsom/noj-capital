import { FounderMarketplace } from "@/components/portal/founder-marketplace";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderMarketplacePage() {
  const { profile } = await requirePortalUser("founder");
  return <FounderMarketplace planTier={profile.plan_tier} />;
}
