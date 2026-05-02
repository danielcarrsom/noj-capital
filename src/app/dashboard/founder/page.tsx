import { Card } from "@/components/ui/card";
import Link from "next/link";
import { FounderPackageWorkspace } from "@/components/founder/founder-package-workspace";
import { guardDashboard } from "@/lib/authz";

export default async function FounderDashboardPage() {
  await guardDashboard({ role: "founder" });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Founder Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="A. Ongoing Packages">
          <ul className="space-y-2 text-sm text-zinc-300">
            <li>1) Founder Application</li>
            <li>2) Document Upload & Checklist</li>
            <li>3) Readiness Score & Pre-Verification</li>
            <li>4) Summary Report & Package</li>
            <li>5) Distribution / Sharing</li>
          </ul>
        </Card>
        <Card title="B. Information">
          Edit founder and company profiles, synced with active package records.
        </Card>
        <Card title="C. Past Summaries">
          View previous package versions and historical readiness scores.
        </Card>
        <Card title="D. Curated Marketplace">
          Browse matched investors and send official package copies.
        </Card>
      </div>
      <Card title="Package Workspace (Phase 2)">
        <p className="mb-4 text-sm text-zinc-300">
          End-to-end founder package workflow with persistence APIs is now active.
        </p>
        <div className="mb-4">
          <Link href="/dashboard/founder/packages" className="rounded border border-zinc-700 px-3 py-2 text-sm">
            Open Full Workspace Page
          </Link>
        </div>
        <FounderPackageWorkspace />
      </Card>
    </div>
  );
}
