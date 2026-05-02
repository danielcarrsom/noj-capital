import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminScopes } from "@/lib/founder";
import { logAdminAudit } from "@/lib/admin-audit";

const createSchema = z.object({
  category: z.string().min(2),
  title: z.string().min(2),
  description: z.string().optional().default(""),
  content_link: z.string().url(),
  difficulty: z.string().optional().default("beginner"),
  tags: z.array(z.string()).optional().default([]),
  resource_type: z.enum(["article", "video"]).optional().default("article"),
  published: z.boolean().optional().default(true)
});

const updateSchema = createSchema.extend({ id: z.string().uuid() });

export async function GET() {
  const auth = await requireAdminScopes(["content_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.admin
    .from("finprep_resources")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireAdminScopes(["content_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data, error } = await auth.admin
    .from("finprep_resources")
    .insert(parsed.data)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "finprep_resource_create",
    targetType: "finprep_resource",
    targetId: data.id,
    payload: parsed.data
  });
  return NextResponse.json({ data });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminScopes(["content_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { id, ...payload } = parsed.data;

  const { data, error } = await auth.admin
    .from("finprep_resources")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "finprep_resource_update",
    targetType: "finprep_resource",
    targetId: data.id,
    payload
  });
  return NextResponse.json({ data });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminScopes(["content_admin"]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const { error } = await auth.admin.from("finprep_resources").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "finprep_resource_delete",
    targetType: "finprep_resource",
    targetId: id
  });
  return NextResponse.json({ ok: true });
}
