import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const updateSchema = z.object({
  document_id: z.string().uuid(),
  status: z.enum(["pending", "under_review", "verified", "action_required"]),
  note: z.string().optional(),
  admin_note: z.string().optional()
});

export async function GET() {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.admin
    .from("package_documents")
    .select(
      "id,package_id,founder_id,document_type,status,uploaded_at,storage_path,admin_note,reviewed_at,reviewed_by"
    )
    .order("uploaded_at", { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const metaNote = parsed.data.admin_note ?? parsed.data.note;

  const { data: doc, error: docError } = await auth.admin
    .from("package_documents")
    .update({
      status: parsed.data.status,
      admin_note: metaNote ?? null,
      reviewed_at: new Date().toISOString(),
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
