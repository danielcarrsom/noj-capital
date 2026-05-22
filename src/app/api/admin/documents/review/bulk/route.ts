import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const schema = z.object({
  document_ids: z.array(z.string().uuid()).min(1),
  status: z.enum(["verified", "under_review", "action_required"]),
  note: z.string().optional(),
  admin_note: z.string().optional()
});

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const reviewedAt = new Date().toISOString();
  const metaNote = parsed.data.admin_note ?? parsed.data.note;

  const { data: docs, error } = await auth.admin
    .from("package_documents")
    .update({
      status: parsed.data.status,
      admin_note: metaNote ?? null,
      reviewed_at: reviewedAt,
      reviewed_by: auth.user.id
    })
    .in("id", parsed.data.document_ids)
    .select("id,package_id,founder_id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if ((docs ?? []).length > 0) {
    await auth.admin.from("package_interactions").insert(
      (docs ?? []).map((doc) => ({
        package_id: doc.package_id,
        founder_id: doc.founder_id,
        interaction_type: "admin_document_review_bulk",
        note: parsed.data.note ?? `Bulk set document status to ${parsed.data.status}`,
        metadata: { document_id: doc.id, document_status: parsed.data.status }
      }))
    );
  }

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "document_review_bulk_update",
    targetType: "package_document",
    payload: {
      count: parsed.data.document_ids.length,
      status: parsed.data.status
    }
  });

  return NextResponse.json({ ok: true, updated: docs?.length ?? 0 });
}
