import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertPermission, getLatestActiveGrantForInvestor } from "@/lib/investor-package-access";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (!canInvestorUseProDealTools(plan, auth.profile.role as UserRole)) {
    return NextResponse.json(
      { error: "Investor Pro unlocks AI summaries, detailed readiness analytics, and full package previews." },
      { status: 403 }
    );
  }

  const { packageId } = await params;

  const admin = createAdminClient();
  const grant = await getLatestActiveGrantForInvestor(admin, auth.user.id, packageId);
  if (!grant) return NextResponse.json({ error: "No active access grant" }, { status: 403 });

  const { data: pkg } = await admin
    .from("packages")
    .select("id,founder_id,status,readiness_score,issues,warnings,verified,updated_at")
    .eq("id", packageId)
    .maybeSingle();

  if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const { data: founder } = await admin
    .from("founder_profiles")
    .select(
      "company_name,industry,operation_region,year_founded,annual_revenue,capital_seeking,use_of_funds,current_stage,business_description"
    )
    .eq("user_id", pkg.founder_id)
    .maybeSingle();

  const base = {
    grant: {
      id: grant.id,
      permission: grant.permission,
      expires_at: grant.expires_at
    },
    package: {
      id: pkg.id,
      status: pkg.status,
      readiness_score: pkg.readiness_score,
      updated_at: pkg.updated_at
    },
    company: founder
      ? {
          name: founder.company_name,
          industry: founder.industry,
          region: founder.operation_region,
          stage: founder.current_stage,
          year_founded: founder.year_founded,
          annual_revenue: founder.annual_revenue,
          capital_seeking: founder.capital_seeking,
          use_of_funds: founder.use_of_funds,
          business_description: founder.business_description
        }
      : null
  };

  if (!assertPermission(grant, "documents_view")) {
    return NextResponse.json({
      data: {
        ...base,
        verification: null,
        disclosure: "summary_only"
      }
    });
  }

  return NextResponse.json({
    data: {
      ...base,
      verification: {
        issues: pkg.issues,
        warnings: pkg.warnings,
        verified: pkg.verified
      },
      disclosure: "full_summary"
    }
  });
}
