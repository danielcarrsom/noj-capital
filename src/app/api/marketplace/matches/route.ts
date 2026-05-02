import { NextResponse } from "next/server";
import { requireUser } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canAccessMarketplace } from "@/lib/plans";

export async function GET() {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await auth.supabase.from("profiles").select("role,plan_tier").eq("id", auth.user.id).single();
  if (!profile) return NextResponse.json({ error: "No profile" }, { status: 404 });

  if (profile.role === "founder") {
    if (!canAccessMarketplace(profile.plan_tier as "free" | "investor_ready" | "growth")) {
      return NextResponse.json({ error: "Marketplace requires Investor-Ready or Growth." }, { status: 403 });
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
      data: (matches ?? []).map((m) => ({
        ...m,
        investor: investors[m.investor_id as string] ?? null,
        preferences: preferences[m.investor_id as string] ?? null
      }))
    });
  }

  if (profile.role === "investor") {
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
      founders = Object.fromEntries((fRows ?? []).map((r) => [r.user_id as string, r as Record<string, unknown>]));
    }

    return NextResponse.json({
      role: "investor",
      data: (matches ?? []).map((m) => ({
        ...m,
        founder: founders[m.founder_id as string] ?? null
      }))
    });
  }

  return NextResponse.json({ error: "Unsupported role" }, { status: 400 });
}
