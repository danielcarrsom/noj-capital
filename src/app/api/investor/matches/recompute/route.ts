import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import {
  evaluateMarketplaceMatch,
  founderOpportunityFromProfile,
  investorPreferenceFromRows
} from "@/lib/marketplace-matching";
import type { PlanTier, UserRole } from "@/lib/types";

export async function POST() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (!canInvestorUseProDealTools(plan, auth.profile.role as UserRole)) {
    return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });
  }

  const [{ data: pref }, { data: inv }] = await Promise.all([
    auth.supabase
      .from("investor_preferences")
      .select("industries,regions,stages")
      .eq("investor_id", auth.user.id)
      .maybeSingle(),
    auth.supabase
      .from("investor_profiles")
      .select("min_ticket,max_ticket")
      .eq("user_id", auth.user.id)
      .maybeSingle()
  ]);

  const investorPref = investorPreferenceFromRows(pref, inv ?? {});
  if (!investorPref) {
    return NextResponse.json({ error: "Set investment preferences first." }, { status: 400 });
  }

  const admin = createAdminClient();

  const [{ data: founderProfiles }, { data: activeFounderProfiles }] = await Promise.all([
    admin
      .from("founder_profiles")
      .select("user_id,industry,operation_region,current_stage,capital_seeking"),
    admin.from("profiles").select("id").eq("role", "founder").eq("subscription_status", "active")
  ]);

  const activeIds = new Set((activeFounderProfiles ?? []).map((p) => p.id as string));
  const eligibleFounders = (founderProfiles ?? []).filter((f) => activeIds.has(f.user_id as string));

  const rows = eligibleFounders
    .map((founder) => {
      const opportunity = founderOpportunityFromProfile(founder);
      const { score } = evaluateMarketplaceMatch(investorPref, opportunity);
      if (score <= 0) return null;
      return {
        founder_id: founder.user_id as string,
        investor_id: auth.user.id,
        match_score: score,
        status: "sent" as const
      };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));

  await admin.from("marketplace_matches").delete().eq("investor_id", auth.user.id);
  if (rows.length > 0) {
    const { error } = await admin.from("marketplace_matches").insert(rows);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, created: rows.length });
}
