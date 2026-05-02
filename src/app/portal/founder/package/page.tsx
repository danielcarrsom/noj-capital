import { FounderPackageFlow } from "@/components/portal/founder-package-flow";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderPackagePage() {
  const { profile } = await requirePortalUser("founder");
  return <FounderPackageFlow planTier={profile.plan_tier} />;
}
