import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { daysAgo } from "@/lib/admin/format";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const { data: payments, error } = await gate.auth.admin
    .from("payments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = payments ?? [];
  const completed = rows.filter((p) => p.status === "completed");
  const mrrCents = completed
    .filter((p) => p.plan_tier === "verified_founder" || p.plan_tier === "investor_pro")
    .reduce((s, p) => s + Number(p.amount_cents ?? 0), 0);

  const revenueByMonth: Record<string, number> = {};
  for (const p of completed) {
    const key = String(p.created_at).slice(0, 7);
    revenueByMonth[key] = (revenueByMonth[key] ?? 0) + Number(p.amount_cents ?? 0);
  }
  const revenueChart = Object.entries(revenueByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, cents]) => ({ month, revenue: cents / 100 }));

  const planRevenue: Record<string, number> = {};
  for (const p of completed) {
    const tier = String(p.plan_tier ?? "other");
    planRevenue[tier] = (planRevenue[tier] ?? 0) + Number(p.amount_cents ?? 0);
  }

  const recent30 = daysAgo(30);
  const newSubs = completed.filter(
    (p) =>
      p.created_at >= recent30 &&
      (p.plan_tier === "verified_founder" || p.plan_tier === "investor_pro")
  ).length;

  return NextResponse.json({
    data: {
      mrrCents,
      arrCents: mrrCents * 12,
      completedCount: completed.length,
      newSubs30d: newSubs,
      revenueChart,
      planBreakdown: Object.entries(planRevenue).map(([name, cents]) => ({
        name,
        value: cents / 100
      })),
      payments: rows.slice(0, 100),
      stripeDashboardUrl: "https://dashboard.stripe.com"
    }
  });
}
