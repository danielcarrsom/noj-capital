import { NextResponse } from "next/server";
import { requireAdminScopes } from "@/lib/founder";

export async function GET() {
  const auth = await requireAdminScopes([
    "content_admin",
    "review_admin",
    "user_admin",
    "billing_admin"
  ]);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [
    profilesResult,
    packagesResult,
    docsResult,
    sharesResult,
    paymentsResult,
    interactionsResult
  ] = await Promise.all([
    auth.admin.from("profiles").select("id,role,plan_tier"),
    auth.admin.from("packages").select("id,founder_id,status,readiness_score,updated_at"),
    auth.admin
      .from("package_documents")
      .select("id,status,uploaded_at,package_id")
      .limit(5000),
    auth.admin.from("package_shares").select("id,status,sent_at,viewed_at").limit(5000),
    auth.admin
      .from("payments")
      .select("id,status,plan_tier,amount_cents,created_at")
      .limit(5000),
    auth.admin
      .from("package_interactions")
      .select("id,interaction_type,created_at")
      .limit(5000)
  ]);

  if (
    profilesResult.error ||
    packagesResult.error ||
    docsResult.error ||
    sharesResult.error ||
    paymentsResult.error ||
    interactionsResult.error
  ) {
    return NextResponse.json(
      {
        error:
          profilesResult.error?.message ||
          packagesResult.error?.message ||
          docsResult.error?.message ||
          sharesResult.error?.message ||
          paymentsResult.error?.message ||
          interactionsResult.error?.message ||
          "Failed to load analytics data."
      },
      { status: 500 }
    );
  }

  const profiles = profilesResult.data ?? [];
  const packages = packagesResult.data ?? [];
  const docs = docsResult.data ?? [];
  const shares = sharesResult.data ?? [];
  const payments = paymentsResult.data ?? [];
  const interactions = interactionsResult.data ?? [];

  const founders = profiles.filter((p) => p.role === "founder");
  const investors = profiles.filter((p) => p.role === "investor");
  const activePackages = packages.filter((p) => p.status !== "draft");
  const readyPackages = packages.filter((p) => p.status === "ready" || p.status === "shared");
  const sharedPackages = packages.filter((p) => p.status === "shared");
  const highReadiness = packages.filter((p) => Number(p.readiness_score ?? 0) >= 80);

  const underReviewDocs = docs.filter((d) => d.status === "under_review");
  const now = Date.now();
  const reviewAges = underReviewDocs.map((d) => {
    const ts = new Date(d.uploaded_at).getTime();
    return Math.max(0, (now - ts) / (1000 * 60 * 60));
  });
  const avgReviewAgeHours =
    reviewAges.length === 0
      ? 0
      : Math.round((reviewAges.reduce((a, b) => a + b, 0) / reviewAges.length) * 10) / 10;

  const viewedShares = shares.filter((s) => s.status === "viewed" || s.viewed_at);
  const interestedShares = shares.filter((s) => s.status === "interested");

  const completedPayments = payments.filter((p) => p.status === "completed");
  const mrr = completedPayments
    .filter((p) => p.plan_tier === "verified_founder" || p.plan_tier === "investor_pro")
    .reduce((sum, p) => sum + Number(p.amount_cents ?? 0), 0);
  const oneTimeRevenue = completedPayments
    .filter(
      (p) =>
        !["verified_founder", "investor_pro", "free_founder", "free_investor", "institutional"].includes(
          String(p.plan_tier)
        )
    )
    .reduce((sum, p) => sum + Number(p.amount_cents ?? 0), 0);

  const plans = {
    free_founder: profiles.filter((p) => p.plan_tier === "free_founder").length,
    verified_founder: profiles.filter((p) => p.plan_tier === "verified_founder").length,
    free_investor: profiles.filter((p) => p.plan_tier === "free_investor").length,
    investor_pro: profiles.filter((p) => p.plan_tier === "investor_pro").length,
    institutional: profiles.filter((p) => p.plan_tier === "institutional").length,
    unset: profiles.filter((p) => !p.plan_tier).length
  };

  const trendMap = new Map<string, { date: string; interactions: number; shares: number }>();
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    trendMap.set(key, { date: key, interactions: 0, shares: 0 });
  }
  interactions.forEach((item) => {
    const key = new Date(item.created_at).toISOString().slice(0, 10);
    const row = trendMap.get(key);
    if (row) row.interactions += 1;
  });
  shares.forEach((item) => {
    const key = new Date(item.sent_at).toISOString().slice(0, 10);
    const row = trendMap.get(key);
    if (row) row.shares += 1;
  });

  const slaBuckets = {
    lt24h: reviewAges.filter((h) => h < 24).length,
    h24to72: reviewAges.filter((h) => h >= 24 && h < 72).length,
    gt72h: reviewAges.filter((h) => h >= 72).length
  };

  return NextResponse.json({
    data: {
      pipeline: {
        founders: founders.length,
        investors: investors.length,
        total_packages: packages.length,
        active_packages: activePackages.length,
        ready_packages: readyPackages.length,
        shared_packages: sharedPackages.length,
        high_readiness_packages: highReadiness.length
      },
      review: {
        total_documents: docs.length,
        under_review_documents: underReviewDocs.length,
        action_required_documents: docs.filter((d) => d.status === "action_required").length,
        avg_review_age_hours: avgReviewAgeHours,
        sla_buckets: slaBuckets
      },
      conversion: {
        sent_shares: shares.length,
        viewed_shares: viewedShares.length,
        interested_shares: interestedShares.length,
        share_view_rate: shares.length ? Math.round((viewedShares.length / shares.length) * 100) : 0,
        interest_rate: shares.length ? Math.round((interestedShares.length / shares.length) * 100) : 0
      },
      billing: {
        completed_payments: completedPayments.length,
        one_time_revenue_cents: oneTimeRevenue,
        mrr_cents: mrr,
        plans
      },
      trend_14d: Array.from(trendMap.values())
    }
  });
}
