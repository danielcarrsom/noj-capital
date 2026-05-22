import { NextResponse } from "next/server";
import {
  evaluateMarketplaceMatch,
  founderOpportunityFromProfile,
  investorPreferenceFromRows
} from "@/lib/marketplace-matching";
import { requireUserRole } from "@/lib/founder";
import { canFounderAccessMarketplace, coercePlanTier } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

export async function POST() {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "founder") ??
    ("free_founder" as PlanTier);
  const authRole = auth.profile?.role as string | undefined;
  if (!canFounderAccessMarketplace(plan, authRole === "admin" ? "admin" : "founder")) {
    return NextResponse.json({ error: "Verified Founder plan required to recompute matches." }, { status: 403 });
  }

  const { data: founder } = await auth.supabase
    .from("founder_profiles")
    .select("industry,operation_region,current_stage,capital_seeking")
    .eq("user_id", auth.user.id)
    .single();

  if (!founder) {
    return NextResponse.json({ error: "Founder profile is required first." }, { status: 400 });
  }

  const { data: investors } = await auth.supabase
    .from("investor_profiles")
    .select("user_id,min_ticket,max_ticket");
  const { data: preferences } = await auth.supabase
    .from("investor_preferences")
    .select("investor_id,industries,regions,stages");

  const prefMap = new Map((preferences ?? []).map((p) => [p.investor_id, p]));
  const opportunity = founderOpportunityFromProfile(founder);
  const upserts =
    investors?.map((investor) => {
      const pref = prefMap.get(investor.user_id);
      const investorPref = investorPreferenceFromRows(pref ?? null, investor);
      if (!investorPref) return null;
      const { score } = evaluateMarketplaceMatch(investorPref, opportunity);
      if (score <= 0) return null;
      return {
        founder_id: auth.user.id,
        investor_id: investor.user_id,
        match_score: score,
        status: "sent"
      };
    }) ?? [];

  const validRows = upserts.filter((row): row is NonNullable<(typeof upserts)[number]> => Boolean(row));
  await auth.supabase.from("marketplace_matches").delete().eq("founder_id", auth.user.id);
  if (validRows.length > 0) await auth.supabase.from("marketplace_matches").insert(validRows);

  return NextResponse.json({ ok: true, created: validRows.length });
}
