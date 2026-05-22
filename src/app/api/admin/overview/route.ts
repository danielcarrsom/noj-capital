import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { monthStart, daysAgo, startOfDay } from "@/lib/admin/format";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const { admin } = gate.auth;

  const todayIso = startOfDay().toISOString();
  const monthIso = monthStart();
  const growthStart = daysAgo(30);

  const [
    profilesRes,
    paymentsRes,
    docsRes,
    scoresRes,
    messagesRes,
    sharesRes,
    growthRes
  ] = await Promise.all([
    admin.from("profiles").select("id,role,plan_tier,created_at,suspended"),
    admin.from("payments").select("amount_cents,plan_tier,status,created_at"),
    admin
      .from("package_documents")
      .select("id,status")
      .in("status", ["under_review", "pending"]),
    admin.from("noj_scores").select("id,generated_at").gte("generated_at", monthIso),
    admin.from("messages").select("id,created_at").gte("created_at", monthIso),
    admin.from("package_shares").select("id,created_at").gte("created_at", monthIso),
    admin.from("profiles").select("created_at").gte("created_at", growthStart)
  ]);

  const profiles = profilesRes.data ?? [];
  const payments = paymentsRes.data ?? [];
  const growth = growthRes.data ?? [];

  const totalUsers = profiles.filter((p) => p.role !== "admin").length;
  const activeSubs = profiles.filter(
    (p) => p.plan_tier === "verified_founder" || p.plan_tier === "investor_pro"
  ).length;
  const pendingReviews = (docsRes.data ?? []).length;
  const mrrCents = payments
    .filter(
      (p) =>
        p.status === "completed" &&
        (p.plan_tier === "verified_founder" || p.plan_tier === "investor_pro")
    )
    .reduce((s, p) => s + Number(p.amount_cents ?? 0), 0);

  const signupsToday = profiles.filter((p) => p.created_at >= todayIso).length;

  const byDay: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    byDay[d.toISOString().slice(0, 10)] = 0;
  }
  for (const p of growth) {
    const key = String(p.created_at).slice(0, 10);
    if (key in byDay) byDay[key]++;
  }
  const userGrowth30d = Object.entries(byDay).map(([date, count]) => ({ date, count }));

  const planCounts: Record<string, number> = {};
  for (const p of profiles) {
    const tier = String(p.plan_tier ?? "unset");
    planCounts[tier] = (planCounts[tier] ?? 0) + 1;
  }
  const subscriptionPie = Object.entries(planCounts).map(([name, value]) => ({ name, value }));

  const roleCounts: Record<string, number> = {};
  for (const p of profiles) {
    const r = String(p.role ?? "unknown");
    roleCounts[r] = (roleCounts[r] ?? 0) + 1;
  }

  const [recentProfiles, recentMessages, recentShares, recentScores] = await Promise.all([
    admin
      .from("profiles")
      .select("id,role,created_at")
      .order("created_at", { ascending: false })
      .limit(4),
    admin
      .from("messages")
      .select("id,content,created_at,sender_id")
      .order("created_at", { ascending: false })
      .limit(3),
    admin
      .from("package_shares")
      .select("id,status,created_at")
      .order("created_at", { ascending: false })
      .limit(3),
    admin
      .from("noj_scores")
      .select("id,overall_score,generated_at,user_id")
      .order("generated_at", { ascending: false })
      .limit(3)
  ]);

  const activity = [
    ...(recentProfiles.data ?? []).map((p) => ({
      type: "signup" as const,
      at: p.created_at,
      label: `New ${p.role} registered`,
      id: p.id
    })),
    ...(recentMessages.data ?? []).map((m) => ({
      type: "message" as const,
      at: m.created_at,
      label: `Message: ${String(m.content).slice(0, 60)}…`,
      id: m.id
    })),
    ...(recentShares.data ?? []).map((s) => ({
      type: "share" as const,
      at: s.created_at,
      label: `Package share · ${s.status}`,
      id: s.id
    })),
    ...(recentScores.data ?? []).map((s) => ({
      type: "score" as const,
      at: s.generated_at,
      label: `NOJ score ${s.overall_score}/100`,
      id: s.id
    }))
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 10);

  return NextResponse.json({
    data: {
      stats: {
        totalUsers,
        activeSubs,
        pendingReviews,
        mrrCents,
        signupsToday,
        scoresMonth: (scoresRes.data ?? []).length,
        messagesMonth: (messagesRes.data ?? []).length,
        sharesMonth: (sharesRes.data ?? []).length
      },
      userGrowth30d,
      subscriptionPie,
      activity
    }
  });
}
