import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const [{ data: adminProfile, error }, { data: authUser }] = await Promise.all([
    gate.auth.admin
      .from("admin_profiles")
      .select("user_id,full_name,title,bio,linkedin_url,avatar_url")
      .eq("user_id", gate.auth.user.id)
      .maybeSingle(),
    gate.auth.admin.auth.admin.getUserById(gate.auth.user.id)
  ]);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    data: {
      id: gate.auth.user.id,
      email: authUser.user?.email ?? gate.auth.user.email,
      full_name: adminProfile?.full_name ?? null,
      title: adminProfile?.title ?? null,
      bio: adminProfile?.bio ?? null,
      linkedin_url: adminProfile?.linkedin_url ?? null,
      avatar_url: adminProfile?.avatar_url ?? null
    }
  });
}

const optionalUrl = z
  .string()
  .max(500)
  .optional()
  .nullable()
  .transform((v) => {
    if (v === undefined) return undefined;
    const trimmed = v?.trim() ?? "";
    if (!trimmed) return null;
    return trimmed;
  })
  .refine((v) => v === undefined || v === null || /^https?:\/\//i.test(v), {
    message: "Invalid URL"
  });

const patchSchema = z.object({
  full_name: z.string().max(120).optional().nullable(),
  avatar_url: z.string().max(500).optional().nullable(),
  title: z.string().max(120).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  linkedin_url: optionalUrl
});

export async function PATCH(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const patch: Record<string, unknown> = { user_id: gate.auth.user.id };
  if (parsed.data.full_name !== undefined) patch.full_name = parsed.data.full_name;
  if (parsed.data.avatar_url !== undefined) patch.avatar_url = parsed.data.avatar_url;
  if (parsed.data.title !== undefined) patch.title = parsed.data.title;
  if (parsed.data.bio !== undefined) patch.bio = parsed.data.bio;
  if (parsed.data.linkedin_url !== undefined) patch.linkedin_url = parsed.data.linkedin_url;

  const { data, error } = await gate.auth.admin
    .from("admin_profiles")
    .upsert(patch, { onConflict: "user_id" })
    .select("user_id,full_name,title,bio,linkedin_url,avatar_url")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: gate.auth.user.id,
    actorScopes: gate.auth.scopes,
    action: "admin_profile_update",
    targetType: "admin_profile",
    targetId: gate.auth.user.id,
    details: patch
  });

  return NextResponse.json({
    data: {
      id: gate.auth.user.id,
      ...data
    }
  });
}
