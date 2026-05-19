import { Suspense } from "react";
import { FounderPackageFlow } from "@/components/portal/founder-package-flow";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderPackagePage() {
  const { profile } = await requirePortalUser("founder");
  return (
    <Suspense fallback={<div className="min-h-[40vh] animate-pulse rounded-2xl bg-white/[0.04]" />}>
      <FounderPackageFlow planTier={profile.plan_tier} />
    </Suspense>
  );
}
