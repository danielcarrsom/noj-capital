import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

function redactFounder(row: Record<string, unknown>): Record<string, unknown> {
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
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  const pro = canInvestorUseProDealTools(plan, auth.profile.role as UserRole);

  const admin = createAdminClient();

  const [{ data: shares }, { data: matches }] = await Promise.all([
    admin
      .from("package_shares")
      .select("id,package_id,founder_id,status,sent_at,viewed_at")
      .eq("investor_id", auth.user.id)
      .order("sent_at", { ascending: false })
      .limit(40),
    admin
      .from("marketplace_matches")
      .select("id,package_id,founder_id,status,match_score,created_at")
      .eq("investor_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(40)
  ]);

  const founderIds = new Set<string>();
  for (const s of shares ?? []) founderIds.add(s.founder_id as string);
  for (const m of matches ?? []) founderIds.add(m.founder_id as string);

  const packageIds = new Set<string>();
  for (const s of shares ?? []) if (s.package_id) packageIds.add(s.package_id as string);
  for (const m of matches ?? []) if (m.package_id) packageIds.add(m.package_id as string);

  const founderIdsArr = [...founderIds];
  const packageIdsArr = [...packageIds];

  const [{ data: founders }, { data: packages }] = await Promise.all([
    founderIdsArr.length
      ? admin
          .from("founder_profiles")
          .select(
            "user_id,company_name,industry,operation_region,current_stage,capital_seeking,business_description,year_founded"
          )
          .in("user_id", founderIdsArr)
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
    packageIdsArr.length
      ? admin.from("packages").select("id,status,readiness_score,updated_at,founder_id").in("id", packageIdsArr)
      : Promise.resolve({ data: [] as Record<string, unknown>[] })
  ]);

  let founderMap = Object.fromEntries((founders ?? []).map((f) => [f.user_id as string, f]));
  if (!pro) {
    founderMap = Object.fromEntries(
      Object.entries(founderMap).map(([k, v]) => [k, redactFounder(v as Record<string, unknown>)])
    );
  }
  const packageMapRaw = Object.fromEntries((packages ?? []).map((p) => [p.id as string, p]));
  const packageMap = pro
    ? packageMapRaw
    : Object.fromEntries(
        Object.entries(packageMapRaw).map(([k, p]) => [
          k,
          {
            id: (p as Record<string, unknown>).id,
            status: (p as Record<string, unknown>).status,
            updated_at: (p as Record<string, unknown>).updated_at,
            founder_id: (p as Record<string, unknown>).founder_id
          }
        ])
      );

  return NextResponse.json({
    data: {
      shares: shares ?? [],
      matches: matches ?? [],
      founders: founderMap,
      packages: packageMap,
      access: pro ? "full" : "read_only"
    }
  });
}
