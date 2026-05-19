import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;
  const withHistory = new URL(request.url).searchParams.get("history") === "1";

  const { data: pkg } = await auth.supabase
    .from("packages")
    .select("id,readiness_score,status,updated_at")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .maybeSingle();

  if (!pkg) return NextResponse.json({ error: "Package not found." }, { status: 404 });

  const query = auth.supabase
    .from("noj_scores")
    .select("*")
    .eq("package_id", packageId)
    .order("created_at", { ascending: false });

  if (withHistory) {
    const { data: rows, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const list = rows ?? [];
    return NextResponse.json({
      data: list[0] ?? null,
      history: list,
      readiness_score: pkg.readiness_score ?? 0,
      package_status: pkg.status,
      package_updated_at: pkg.updated_at
    });
  }

  const { data: row, error } = await query.limit(1).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    data: row ?? null,
    readiness_score: pkg.readiness_score ?? 0,
    package_status: pkg.status,
    package_updated_at: pkg.updated_at
  });
}
