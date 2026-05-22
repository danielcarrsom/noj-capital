import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const { data: packages, error } = await gate.auth.admin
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
      ? gate.auth.admin
          .from("founder_profiles")
          .select("user_id,full_name,company_name,country")
          .in("user_id", founderIds)
      : Promise.resolve({ data: [] as { user_id: string }[] }),
    packageIds.length
      ? gate.auth.admin.from("package_documents").select("*").in("package_id", packageIds)
      : Promise.resolve({ data: [] as { package_id: string }[] })
  ]);

  const profileMap = Object.fromEntries((profiles ?? []).map((r) => [r.user_id, r]));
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
