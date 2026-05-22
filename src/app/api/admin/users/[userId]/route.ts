import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, adminUnauthorized } from "@/lib/admin-auth";
import { logAdminAudit } from "@/lib/admin-audit";

const patchSchema = z.object({
  role: z.enum(["founder", "investor", "admin"]).optional(),
  plan_tier: z
    .enum(["free_founder", "verified_founder", "free_investor", "investor_pro", "institutional"])
    .optional(),
  suspended: z.boolean().optional()
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth) return adminUnauthorized();
  const { userId } = await params;

  const [profile, founder, investor] = await Promise.all([
    auth.admin.from("profiles").select("*").eq("id", userId).maybeSingle(),
    auth.admin.from("founder_profiles").select("*").eq("user_id", userId).maybeSingle(),
    auth.admin.from("investor_profiles").select("*").eq("user_id", userId).maybeSingle()
  ]);

  if (profile.error) return NextResponse.json({ error: profile.error.message }, { status: 500 });
  if (!profile.data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    data: {
      profile: profile.data,
      founder_profile: founder.data,
      investor_profile: investor.data
    }
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth) return adminUnauthorized();
  const { userId } = await params;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.role) patch.role = parsed.data.role;
  if (parsed.data.plan_tier) patch.plan_tier = parsed.data.plan_tier;
  if (parsed.data.suspended !== undefined) patch.suspended = parsed.data.suspended;

  const { data, error } = await auth.admin
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "user_update",
    targetType: "profile",
    targetId: userId,
    targetUserId: userId,
    details: patch
  });

  return NextResponse.json({ data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth) return adminUnauthorized();
  const { userId } = await params;

  const { error } = await auth.admin.auth.admin.deleteUser(userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "user_delete",
    targetType: "profile",
    targetId: userId,
    targetUserId: userId,
    details: { via: "auth.admin.deleteUser" }
  });

  return NextResponse.json({ ok: true });
}
