import { Card } from "@/components/ui/card";
import { guardDashboard } from "@/lib/authz";
import { createClient } from "@/lib/supabase/server";

export default async function MarketplacePage() {
  const { user, profile } = await guardDashboard();
  if (profile.role === "founder") {
    await guardDashboard({ role: "founder", minPlan: "verified_founder" });
  }

  const supabase = await createClient();
  let rows: Array<Record<string, unknown>> = [];
  let timeline: Array<Record<string, unknown>> = [];
  if (profile.role === "founder") {
    const { data } = await supabase
      .from("marketplace_matches")
      .select("id,match_score,status,investor_id")
      .eq("founder_id", user.id)
      .order("match_score", { ascending: false })
      .limit(10);
    rows = data ?? [];
    const { data: interactions } = await supabase
      .from("package_interactions")
      .select("id,interaction_type,note,created_at,investor_id")
      .eq("founder_id", user.id)
      .order("created_at", { ascending: false })
      .limit(12);
    timeline = interactions ?? [];
  } else {
    const { data } = await supabase
      .from("marketplace_matches")
      .select("id,match_score,status,founder_id")
      .eq("investor_id", user.id)
      .order("match_score", { ascending: false })
      .limit(10);
    rows = data ?? [];
    const { data: interactions } = await supabase
      .from("package_interactions")
      .select("id,interaction_type,note,created_at,founder_id")
      .eq("investor_id", user.id)
      .order("created_at", { ascending: false })
      .limit(12);
    timeline = interactions ?? [];
  }

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl text-ink">Curated Marketplace</h1>
      <Card title="Match Engine">
        Investor-founder matching uses industry, region, stage, and ticket compatibility.
      </Card>
      <Card title="Connection Lifecycle">
        Tracked states: sent, viewed, interested, declined, contacted.
      </Card>
      <Card title="Top Matches">
        <div className="space-y-2 text-sm text-ink-body">
          {rows.length === 0 ? (
            <p>No matches yet. Run matchmaking from founder workspace.</p>
          ) : (
            rows.map((row) => (
              <p key={String(row.id)}>
                Match {String(row.id).slice(0, 8)} - score {String(row.match_score)} -
                status {String(row.status)}
              </p>
            ))
          )}
        </div>
      </Card>
      <Card title="Interaction Timeline">
        <div className="space-y-2 text-sm text-ink-body">
          {timeline.length === 0 ? (
            <p>No interactions yet.</p>
          ) : (
            timeline.map((entry) => (
              <p key={String(entry.id)}>
                {String(entry.interaction_type)} - {String(entry.note ?? "")}
              </p>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
