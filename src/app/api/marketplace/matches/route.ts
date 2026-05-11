import { NextResponse } from "next/server";
import { requireUser } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canFounderAccessMarketplace, canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

function redactFounderProfile(row: Record<string, unknown>): Record<string, unknown> {
  return {
    user_id: row.user_id,
    company_name: row.company_name,
    industry: row.industry,
    operation_region: row.operation_region,
    current_stage: row.current_stage,
    year_founded: row.year_founded
  };
}

export async function GET() {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await auth.supabase.from("profiles").select("role,plan_tier").eq("id", auth.user.id).single();
  if (!profile?.role) return NextResponse.json({ error: "Choose Founder or Investor to continue." }, { status: 403 });

  const role = profile.role as UserRole;
  const plan = coercePlanTier(profile.plan_tier as string, role) ?? (role === "investor" ? "free_investor" : "free_founder");

  if (profile.role === "founder") {
    if (!canFounderAccessMarketplace(plan as PlanTier, role)) {
      return NextResponse.json({ error: "Verified Founder unlocks marketplace matching." }, { status: 403 });
    }
    const { data: matches, error } = await auth.supabase
      .from("marketplace_matches")
      .select("*")
      .eq("founder_id", auth.user.id)
      .order("match_score", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const ids = [...new Set((matches ?? []).map((m) => m.investor_id))];
    let investors: Record<string, Record<string, unknown>> = {};
    const preferences: Record<string, Record<string, unknown>> = {};
    if (ids.length) {
      const { data: invRows } = await auth.supabase.from("investor_profiles").select("*").in("user_id", ids);
      investors = Object.fromEntries((invRows ?? []).map((r) => [r.user_id as string, r as Record<string, unknown>]));
      const { data: prefRows } = await auth.supabase.from("investor_preferences").select("*").in("investor_id", ids);
      for (const p of prefRows ?? []) {
        const id = p.investor_id as string;
        if (!preferences[id]) preferences[id] = p as Record<string, unknown>;
      }
    }

    return NextResponse.json({
      role: "founder",
      access: "full",
      data: (matches ?? []).map((m) => ({
        ...m,
        investor: investors[m.investor_id as string] ?? null,
        preferences: preferences[m.investor_id as string] ?? null
      }))
    });
  }

  if (profile.role === "investor") {
    const pro = canInvestorUseProDealTools(plan as PlanTier, role);
    const { data: matches, error } = await auth.supabase
      .from("marketplace_matches")
      .select("*")
      .eq("investor_id", auth.user.id)
      .order("match_score", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const founderIds = [...new Set((matches ?? []).map((m) => m.founder_id))];
    let founders: Record<string, Record<string, unknown>> = {};
    if (founderIds.length) {
      const admin = createAdminClient();
      const { data: fRows } = await admin.from("founder_profiles").select("*").in("user_id", founderIds);
      const raw = Object.fromEntries((fRows ?? []).map((r) => [r.user_id as string, r as Record<string, unknown>]));
      founders = pro
        ? raw
        : Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, redactFounderProfile(v)]));
    }

    return NextResponse.json({
      role: "investor",
      access: pro ? "full" : "read_only",
      data: (matches ?? []).map((m) => ({
        ...m,
        founder: founders[m.founder_id as string] ?? null
      }))
    });
  }

  return NextResponse.json({ error: "Unsupported role" }, { status: 400 });
}
