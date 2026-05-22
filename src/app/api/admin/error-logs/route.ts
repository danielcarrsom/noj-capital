import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const limit = Math.min(200, Number(new URL(request.url).searchParams.get("limit") ?? "50"));

  const { data, error } = await gate.auth.admin
    .from("error_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ data: [], warning: error.message });
  }
  return NextResponse.json({ data: data ?? [] });
}
