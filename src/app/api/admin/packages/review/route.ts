import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const updateSchema = z.object({
  package_id: z.string().uuid(),
  status: z.enum(["draft", "under_review", "ready", "shared"]),
  note: z.string().optional()
});

export async function GET() {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.admin
    .from("packages")
    .select("id,founder_id,status,version,readiness_score,updated_at")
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

  const { data: pkg, error } = await auth.admin
    .from("packages")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.package_id)
    .select("id,founder_id,status")
    .single();
  if (error || !pkg) return NextResponse.json({ error: error?.message ?? "Not found" }, { status: 500 });

  await auth.admin.from("package_interactions").insert({
    package_id: pkg.id,
    founder_id: pkg.founder_id,
    interaction_type: "admin_package_review",
    note: parsed.data.note ?? `Admin set package status to ${parsed.data.status}`,
    metadata: { package_status: parsed.data.status }
  });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "package_review_update",
    targetType: "package",
    targetId: pkg.id,
    payload: { status: parsed.data.status, note: parsed.data.note ?? null }
  });

  return NextResponse.json({ ok: true });
}
