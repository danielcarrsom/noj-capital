import { FounderIntelligenceView } from "@/components/founder/founder-intelligence-view";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderIntelligencePage() {
  await requirePortalUser("founder");
  return <FounderIntelligenceView />;
}
