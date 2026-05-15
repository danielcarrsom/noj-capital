import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;

  const { data: pkg } = await auth.supabase
    .from("packages")
    .select("id")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .maybeSingle();

  if (!pkg) return NextResponse.json({ error: "Package not found." }, { status: 404 });

  const { data: row, error } = await auth.supabase
    .from("noj_scores")
    .select("*")
    .eq("package_id", packageId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: row ?? null });
}
