import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

const PACKAGE_COLUMNS =
  "id,founder_id,status,version,readiness_score,summary,issues,warnings,verified,next_steps,created_at,updated_at";

const DOCUMENT_COLUMNS =
  "id,package_id,founder_id,document_type,status,storage_path,uploaded_at,admin_note,reviewed_at,reviewed_by";

export async function GET(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const scope = new URL(request.url).searchParams.get("scope");
  let query = gate.auth.admin
    .from("packages")
    .select(PACKAGE_COLUMNS)
    .order("updated_at", { ascending: false })
    .limit(100);

  if (scope === "all") {
    query = query.neq("status", "draft");
  } else {
    query = query.eq("status", "under_review");
  }

  const { data: packages, error } = await query;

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
      ? gate.auth.admin
          .from("package_documents")
          .select(DOCUMENT_COLUMNS)
          .in("package_id", packageIds)
          .order("uploaded_at", { ascending: false })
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
