import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { isGrantActive, type PackagePermission } from "@/lib/package-access";

const rank: Record<PackagePermission, number> = {
  summary_only: 1,
  documents_view: 2,
  documents_download: 3
};

export async function GET() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();
  const { data: grants, error } = await admin
    .from("package_access_grants")
    .select("*")
    .eq("investor_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const active = (grants ?? []).filter((g) => isGrantActive(g));

  const bestByPackage = new Map<string, (typeof active)[0]>();
  for (const g of active) {
    const prev = bestByPackage.get(g.package_id);
    if (!prev || rank[g.permission as PackagePermission] > rank[prev.permission as PackagePermission]) {
      bestByPackage.set(g.package_id, g);
    }
  }

  const packageIds = [...bestByPackage.keys()];
  if (packageIds.length === 0) return NextResponse.json({ data: [] });

  const { data: pkgs } = await admin
    .from("packages")
    .select("id,founder_id,status,readiness_score,updated_at")
    .in("id", packageIds);

  const founderIds = [...new Set((pkgs ?? []).map((p) => p.founder_id))];
  const { data: founders } = await admin
    .from("founder_profiles")
    .select("user_id,company_name,industry,operation_region,current_stage")
    .in("user_id", founderIds);

  const founderMap = new Map((founders ?? []).map((f) => [f.user_id, f]));

  const merged = [...bestByPackage.entries()].map(([pid, g]) => {
    const pkg = pkgs?.find((p) => p.id === pid);
    const founder = pkg ? founderMap.get(pkg.founder_id) : undefined;
    return {
      grant_id: g.id,
      permission: g.permission,
      expires_at: g.expires_at,
      package_id: pid,
      package_status: pkg?.status,
      readiness_score: pkg?.readiness_score,
      founder_id: pkg?.founder_id,
      company_name: founder?.company_name,
      industry: founder?.industry,
      region: founder?.operation_region,
      stage: founder?.current_stage
    };
  });

  return NextResponse.json({ data: merged });
}
