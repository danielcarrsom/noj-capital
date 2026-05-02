import { NextResponse } from "next/server";
import { requireAdminScopes } from "@/lib/founder";

function escapeCsv(value: unknown): string {
  const raw = String(value ?? "");
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n")) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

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
  const limit = Number(searchParams.get("limit") ?? "500");

  let query = auth.admin
    .from("admin_audit_logs")
    .select("id,actor_user_id,action,target_type,target_id,payload,created_at")
    .order("created_at", { ascending: false })
    .limit(Math.min(1000, Math.max(1, limit)));
  if (action) query = query.eq("action", action);
  if (targetType) query = query.eq("target_type", targetType);
  if (actorUserId) query = query.eq("actor_user_id", actorUserId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const header = [
    "id",
    "actor_user_id",
    "action",
    "target_type",
    "target_id",
    "payload",
    "created_at"
  ];
  const rows = (data ?? []).map((row) =>
    [
      row.id,
      row.actor_user_id,
      row.action,
      row.target_type,
      row.target_id ?? "",
      JSON.stringify(row.payload ?? {}),
      row.created_at
    ]
      .map(escapeCsv)
      .join(",")
  );
  const csv = [header.join(","), ...rows].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="admin-audit.csv"'
    }
  });
}
