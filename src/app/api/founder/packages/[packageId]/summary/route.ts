import { NextResponse } from "next/server";
import { requireUser } from "@/lib/founder";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;

  const [{ data: profile }, { data: pkg }, { data: docs }] = await Promise.all([
    auth.supabase.from("founder_profiles").select("*").eq("user_id", auth.user.id).single(),
    auth.supabase.from("packages").select("*").eq("id", packageId).eq("founder_id", auth.user.id).single(),
    auth.supabase
      .from("package_documents")
      .select("document_type,status,uploaded_at")
      .eq("package_id", packageId)
      .eq("founder_id", auth.user.id)
  ]);

  if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  return NextResponse.json({
    data: {
      company_name: profile?.company_name,
      founder_name: profile?.full_name,
      industry: profile?.industry,
      region: profile?.operation_region,
      year_founded: profile?.year_founded,
      annual_revenue: profile?.annual_revenue,
      capital_seeking: profile?.capital_seeking,
      use_of_funds: profile?.use_of_funds,
      current_stage: profile?.current_stage,
      readiness_score: pkg.readiness_score,
      verification_results: {
        issues: pkg.issues ?? [],
        warnings: pkg.warnings ?? [],
        verified: pkg.verified ?? []
      },
      documents: docs ?? [],
      summary: pkg.summary ?? {}
    }
  });
}
