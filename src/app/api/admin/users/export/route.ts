import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const { data: profiles, error } = await gate.auth.admin
    .from("profiles")
    .select("id,role,plan_tier,created_at,suspended")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const header = "id,role,plan_tier,created_at,suspended\n";
  const rows = (profiles ?? [])
    .map((p) =>
      [p.id, p.role, p.plan_tier, p.created_at, p.suspended].map((v) => `"${String(v ?? "")}"`).join(",")
    )
    .join("\n");

  return new NextResponse(header + rows, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="noj-users.csv"'
    }
  });
}
