import { FounderPackageWorkspace } from "@/components/founder/founder-package-workspace";
import { guardDashboard } from "@/lib/authz";

export default async function FounderPackagesPage() {
  await guardDashboard({ role: "founder" });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Founder Package Workspace</h1>
      <p className="text-zinc-300">
        Build, verify, score, summarize, and share investor-ready packages.
      </p>
      <FounderPackageWorkspace />
    </div>
  );
}
