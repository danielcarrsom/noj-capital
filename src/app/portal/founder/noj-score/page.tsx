import { FounderNojScorePage } from "@/components/founder/founder-noj-score-page";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderNojScoreRoute() {
  const { profile } = await requirePortalUser("founder");
  return <FounderNojScorePage planTier={profile.plan_tier} />;
}
