import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const schema = z.object({
  package_ids: z.array(z.string().uuid()).min(1),
  status: z.enum(["draft", "under_review", "ready", "shared"]),
  note: z.string().optional()
});

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["review_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data: pkgs, error } = await auth.admin
    .from("packages")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .in("id", parsed.data.package_ids)
    .select("id,founder_id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if ((pkgs ?? []).length > 0) {
    await auth.admin.from("package_interactions").insert(
      (pkgs ?? []).map((pkg) => ({
        package_id: pkg.id,
        founder_id: pkg.founder_id,
        interaction_type: "admin_package_review_bulk",
        note: parsed.data.note ?? `Bulk set package status to ${parsed.data.status}`,
        metadata: { package_status: parsed.data.status }
      }))
    );
  }

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "package_review_bulk_update",
    targetType: "package",
    payload: { count: parsed.data.package_ids.length, status: parsed.data.status }
  });

  return NextResponse.json({ ok: true, updated: pkgs?.length ?? 0 });
}
