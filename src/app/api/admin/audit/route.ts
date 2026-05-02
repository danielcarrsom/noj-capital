import { NextResponse } from "next/server";
import { requireAdminScopes } from "@/lib/founder";

export async function GET(request: Request) {
  const auth = await requireAdminScopes([
    "content_admin",
    "review_admin",
    "user_admin",
    "billing_admin"
  ]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const targetType = searchParams.get("target_type");
  const actorUserId = searchParams.get("actor_user_id");
  const limit = Number(searchParams.get("limit") ?? "200");

  let query = auth.admin
    .from("admin_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(Math.min(500, Math.max(1, limit)));
  if (action) query = query.eq("action", action);
  if (targetType) query = query.eq("target_type", targetType);
  if (actorUserId) query = query.eq("actor_user_id", actorUserId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}
