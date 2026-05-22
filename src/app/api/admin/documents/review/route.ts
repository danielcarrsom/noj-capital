import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const DOC_COLUMNS =
  "id,package_id,founder_id,document_type,status,uploaded_at,admin_note,reviewed_at,reviewed_by";

const updateSchema = z.object({
  document_id: z.string().uuid(),
  status: z.enum(["verified", "under_review", "action_required"]),
  note: z.string().optional(),
  admin_note: z.string().optional()
});

export async function GET(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tab = new URL(request.url).searchParams.get("tab") ?? "under_review";

  let pkgQuery = auth.admin
    .from("packages")
    .select("id,founder_id,status,readiness_score,created_at,updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (tab === "all") {
    pkgQuery = pkgQuery.neq("status", "draft");
  } else {
    pkgQuery = pkgQuery.eq("status", "under_review");
  }

  const { data: packages, error: pkgError } = await pkgQuery;
  if (pkgError) return NextResponse.json({ error: pkgError.message }, { status: 500 });

  const founderIds = [...new Set((packages ?? []).map((p) => p.founder_id as string))];
  const packageIds = (packages ?? []).map((p) => p.id as string);

  const [{ data: profiles }, { data: docs }] = await Promise.all([
    founderIds.length
      ? auth.admin
          .from("founder_profiles")
          .select("user_id,full_name,company_name,country")
          .in("user_id", founderIds)
      : Promise.resolve({ data: [] as { user_id: string }[] }),
    packageIds.length
      ? auth.admin
          .from("package_documents")
          .select(DOC_COLUMNS)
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

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const metaNote = parsed.data.admin_note ?? parsed.data.note;
  const reviewedAt = new Date().toISOString();

  const { data: doc, error: docError } = await auth.admin
    .from("package_documents")
    .update({
      status: parsed.data.status,
      admin_note: metaNote ?? null,
      reviewed_at: reviewedAt,
      reviewed_by: auth.user.id
    })
    .eq("id", parsed.data.document_id)
    .select("id,package_id,founder_id,status")
    .single();
  if (docError || !doc) {
    return NextResponse.json({ error: docError?.message ?? "Document not found" }, { status: 500 });
  }

  await auth.admin.from("package_interactions").insert({
    package_id: doc.package_id,
    founder_id: doc.founder_id,
    interaction_type: "admin_document_review",
    note: parsed.data.note ?? `Admin set document status to ${parsed.data.status}`,
    metadata: { document_id: doc.id, document_status: parsed.data.status }
  });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "document_review_update",
    targetType: "package_document",
    targetId: doc.id,
    payload: { status: parsed.data.status, note: parsed.data.note ?? null }
  });

  return NextResponse.json({ ok: true });
}
