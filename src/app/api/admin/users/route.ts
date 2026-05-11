import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const updateSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["founder", "investor", "admin"]).optional(),
  plan_tier: z
    .enum(["free_founder", "verified_founder", "free_investor", "investor_pro", "institutional"])
    .optional()
});

export async function GET() {
  const auth = await requireAdminScopes(["user_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await auth.admin
    .from("profiles")
    .select("id,role,plan_tier,created_at,updated_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["user_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.role) patch.role = parsed.data.role;
  if (parsed.data.plan_tier) patch.plan_tier = parsed.data.plan_tier;
  if (Object.keys(patch).length === 1) {
    return NextResponse.json({ error: "No updates provided" }, { status: 400 });
  }

  const { data, error } = await auth.admin
    .from("profiles")
    .update(patch)
    .eq("id", parsed.data.user_id)
    .select("id,role,plan_tier,updated_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "user_profile_update",
    targetType: "profile",
    targetId: parsed.data.user_id,
    payload: patch
  });
  return NextResponse.json({ data });
}
