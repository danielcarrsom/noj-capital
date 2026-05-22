import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const auth = gate.auth;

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
