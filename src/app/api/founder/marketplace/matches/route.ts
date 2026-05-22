import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireFounderMarketplace } from "@/lib/founder-marketplace-auth";
import {
  evaluateMarketplaceMatch,
  founderOpportunityFromProfile,
  investorPreferenceFromRows
} from "@/lib/marketplace-matching";

export async function GET() {
  const gate = await requireFounderMarketplace();
  if (!gate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ("forbidden" in gate) {
    return NextResponse.json({ error: "Verified Founder unlocks marketplace matching." }, { status: 403 });
  }

  const { auth } = gate;
  const { data: founder } = await auth.supabase
    .from("founder_profiles")
    .select("industry,operation_region,current_stage,capital_seeking,company_name,full_name")
    .eq("user_id", auth.user.id)
    .single();

  if (!founder) {
    return NextResponse.json({ error: "Complete your founder profile first." }, { status: 400 });
  }

  const opportunity = founderOpportunityFromProfile(founder);
  const admin = createAdminClient();

  const [{ data: investors }, { data: preferences }] = await Promise.all([
    admin.from("investor_profiles").select("*"),
    admin.from("investor_preferences").select("*")
  ]);

  const prefMap = new Map((preferences ?? []).map((p) => [p.investor_id as string, p]));

  const rows =
    (investors ?? [])
      .map((inv) => {
        const pref = prefMap.get(inv.user_id as string);
        const investorPref = investorPreferenceFromRows(pref, inv);
        if (!investorPref) return null;
        const { score, criteria, matched } = evaluateMarketplaceMatch(investorPref, opportunity);
        return {
          investor_id: inv.user_id,
          match_score: score,
          criteria,
          matched_criteria: matched,
          investor: inv,
          preferences: pref ?? null
        };
      })
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .sort((a, b) => b.match_score - a.match_score) ?? [];

  return NextResponse.json({
    data: rows,
    founder: {
      industry: founder.industry,
      operation_region: founder.operation_region,
      current_stage: founder.current_stage,
      capital_seeking: founder.capital_seeking
    }
  });
}
