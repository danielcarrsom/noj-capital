import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const schema = z.object({
  user_id: z.string().uuid(),
  scopes: z.array(z.string()).min(1)
});

export async function GET() {
  const auth = await requireAdminScopes(["user_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await auth.admin
    .from("admin_scopes")
    .select("user_id,scopes,updated_at")
    .order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["user_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data, error } = await auth.admin
    .from("admin_scopes")
    .upsert(
      {
        user_id: parsed.data.user_id,
        scopes: parsed.data.scopes,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    )
    .select("user_id,scopes,updated_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "admin_scopes_update",
    targetType: "admin_scope",
    targetId: parsed.data.user_id,
    payload: { scopes: parsed.data.scopes }
  });
  return NextResponse.json({ data });
}
