import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const PACKAGE_COLUMNS =
  "id,founder_id,status,version,readiness_score,summary,issues,warnings,verified,next_steps,created_at,updated_at";

const updateSchema = z
  .object({
    package_id: z.string().uuid(),
    status: z.enum(["draft", "under_review", "ready", "shared"]).optional(),
    approve_all: z.boolean().optional(),
    rejection_reason: z.string().optional(),
    reject_reason: z.string().optional(),
    note: z.string().optional()
  })
  .refine(
    (data) =>
      data.approve_all === true ||
      data.rejection_reason !== undefined ||
      data.reject_reason !== undefined ||
      data.status !== undefined,
    { message: "Provide status, approve_all, or rejection_reason" }
  );

export async function GET() {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.admin
    .from("packages")
    .select(PACKAGE_COLUMNS)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const now = new Date().toISOString();
  const { package_id, approve_all, note } = parsed.data;
  const rejectionReason =
    parsed.data.rejection_reason ?? parsed.data.reject_reason ?? undefined;

  if (approve_all) {
    const { error: docsError } = await auth.admin
      .from("package_documents")
      .update({
        status: "verified",
        reviewed_at: now,
        reviewed_by: auth.user.id
      })
      .eq("package_id", package_id);
    if (docsError) return NextResponse.json({ error: docsError.message }, { status: 500 });
  }

  const nextStatus = approve_all
    ? "ready"
    : rejectionReason !== undefined
      ? "draft"
      : parsed.data.status;

  const patch: Record<string, unknown> = {
    updated_at: now,
    ...(nextStatus ? { status: nextStatus } : {})
  };

  if (rejectionReason !== undefined) {
    patch.issues = { rejection_reason: rejectionReason };
  }

  const { data: pkg, error } = await auth.admin
    .from("packages")
    .update(patch)
    .eq("id", package_id)
    .select("id,founder_id,status,issues")
    .single();
  if (error || !pkg) return NextResponse.json({ error: error?.message ?? "Not found" }, { status: 500 });

  const interactionNote =
    note ??
    (approve_all
      ? "Admin approved all documents and marked package ready"
      : rejectionReason
        ? `Admin rejected package: ${rejectionReason}`
        : `Admin set package status to ${nextStatus}`);

  await auth.admin.from("package_interactions").insert({
    package_id: pkg.id,
    founder_id: pkg.founder_id,
    interaction_type: approve_all ? "admin_package_approve_all" : "admin_package_review",
    note: interactionNote,
    metadata: {
      package_status: pkg.status,
      approve_all: approve_all ?? false,
      rejection_reason: rejectionReason ?? null
    }
  });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: approve_all ? "package_approve_all" : "package_review_update",
    targetType: "package",
    targetId: pkg.id,
    payload: {
      status: pkg.status,
      approve_all: approve_all ?? false,
      rejection_reason: rejectionReason ?? null,
      note: note ?? null
    }
  });

  return NextResponse.json({ ok: true, data: pkg });
}
