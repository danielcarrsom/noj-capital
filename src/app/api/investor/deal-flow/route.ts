import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

  const founderMap = Object.fromEntries((founders ?? []).map((f) => [f.user_id as string, f]));
  const packageMap = Object.fromEntries((packages ?? []).map((p) => [p.id as string, p]));

  return NextResponse.json({
    data: {
      shares: shares ?? [],
      matches: matches ?? [],
      founders: founderMap,
      packages: packageMap
    }
  });
}
