import { FounderPackageWorkspace } from "@/components/founder/founder-package-workspace";
import { guardDashboard } from "@/lib/authz";

export default async function FounderPackagesPage() {
  const { profile } = await guardDashboard({ role: "founder" });
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl text-ink">Founder Package Workspace</h1>
      <p className="text-ink-body">Build, verify, score, summarize, and share investor-ready packages.</p>
      <FounderPackageWorkspace planTier={profile.plan_tier} />
    </div>
  );
}
