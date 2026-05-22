import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const { data, error } = await gate.auth.admin
    .from("profiles")
    .select("id,admin_display_name,admin_avatar_url,role")
    .eq("id", gate.auth.user.id)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: authUser } = await gate.auth.admin.auth.admin.getUserById(gate.auth.user.id);

  return NextResponse.json({
    data: {
      ...data,
      email: authUser.user?.email ?? gate.auth.user.email
    }
  });
}

const patchSchema = z.object({
  admin_display_name: z.string().max(120).optional(),
  admin_avatar_url: z.string().url().max(500).optional().nullable()
});

export async function PATCH(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.admin_display_name !== undefined) {
    patch.admin_display_name = parsed.data.admin_display_name;
  }
  if (parsed.data.admin_avatar_url !== undefined) {
    patch.admin_avatar_url = parsed.data.admin_avatar_url;
  }

  const { data, error } = await gate.auth.admin
    .from("profiles")
    .update(patch)
    .eq("id", gate.auth.user.id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: gate.auth.user.id,
    actorScopes: gate.auth.scopes,
    action: "admin_profile_update",
    targetType: "profile",
    targetId: gate.auth.user.id,
    details: patch
  });

  return NextResponse.json({ data });
}
