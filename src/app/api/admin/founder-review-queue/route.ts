import { NextResponse } from "next/server";
import { requireAdminScopes } from "@/lib/founder";

export async function GET() {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: packages, error } = await auth.admin
    .from("packages")
    .select(
      "id,founder_id,status,readiness_score,official_report_sent_at,created_at,updated_at"
    )
    .eq("status", "under_review")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const founderIds = [...new Set((packages ?? []).map((p) => p.founder_id as string))];
  const packageIds = (packages ?? []).map((p) => p.id as string);

  const [{ data: profiles }, { data: docs }] = await Promise.all([
    founderIds.length
      ? auth.admin
          .from("founder_profiles")
          .select("user_id,full_name,company_name,country")
          .in("user_id", founderIds)
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
    packageIds.length
      ? auth.admin.from("package_documents").select("*").in("package_id", packageIds)
      : Promise.resolve({ data: [] as Record<string, unknown>[] })
  ]);

  const profileMap = Object.fromEntries((profiles ?? []).map((r) => [r.user_id as string, r]));
  const docsByPkg: Record<string, Record<string, unknown>[]> = {};
  for (const d of docs ?? []) {
    const pid = d.package_id as string;
    if (!docsByPkg[pid]) docsByPkg[pid] = [];
    docsByPkg[pid].push(d);
  }

  const enriched = (packages ?? []).map((p) => ({
    ...p,
    founder: profileMap[p.founder_id as string] ?? null,
    documents: docsByPkg[p.id as string] ?? []
  }));

  return NextResponse.json({ data: enriched });
}
