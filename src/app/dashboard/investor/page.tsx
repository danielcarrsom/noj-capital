import { Card } from "@/components/ui/card";
import { InvestorSharedPackages } from "@/components/investor/investor-shared-packages";
import { guardDashboard } from "@/lib/authz";
import { createClient } from "@/lib/supabase/server";

export default async function InvestorDashboardPage() {
  const { user } = await guardDashboard({ role: "investor" });
  const supabase = await createClient();
  const { data: matches } = await supabase
    .from("marketplace_matches")
    .select("id,founder_id,match_score,status")
    .eq("investor_id", user.id)
    .order("match_score", { ascending: false })
    .limit(8);
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl text-ink">Investor Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Profile">
          Name, region, investor type, firm details, and professional summary.
        </Card>
        <Card title="Preferences">
          Industry, region, stage, company size, ticket range, and investment thesis.
        </Card>
        <Card title="Matched Opportunities">
          <div className="space-y-1 text-sm text-ink-body">
            {(matches ?? []).length === 0 ? (
              <p>No founder matches yet. Complete preferences to improve discovery.</p>
            ) : (
              (matches ?? []).map((match) => (
                <p key={match.id}>
                  Founder {match.founder_id.slice(0, 8)} - score {match.match_score} -{" "}
                  {match.status}
                </p>
              ))
            )}
          </div>
        </Card>
        <Card title="Saved Companies">
          Save, track, and revisit high-quality opportunities.
        </Card>
        <Card title="Official Shared Packages">
          Access is gated by package access grants, expiry, and permission level. Documents are delivered via
          short-lived signed URLs issued server-side.
          <div className="mt-4">
            <InvestorSharedPackages />
          </div>
        </Card>
      </div>
    </div>
  );
}
