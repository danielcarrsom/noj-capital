import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { daysAgo } from "@/lib/admin/format";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const [sharesRes, matchesRes, messagesRes] = await Promise.all([
    gate.auth.admin
      .from("package_shares")
      .select("id,status,sent_at,viewed_at,created_at,package_id,founder_id,investor_id")
      .order("created_at", { ascending: false })
      .limit(100),
    gate.auth.admin.from("marketplace_matches").select("id,status,created_at").limit(500),
    gate.auth.admin
      .from("messages")
      .select("id,created_at")
      .gte("created_at", daysAgo(30))
      .order("created_at", { ascending: true })
  ]);

  const shares = sharesRes.data ?? [];
  const matches = matchesRes.data ?? [];
  const messages = messagesRes.data ?? [];

  const statusCounts: Record<string, number> = {};
  for (const s of shares) {
    const st = String(s.status ?? "unknown");
    statusCounts[st] = (statusCounts[st] ?? 0) + 1;
  }

  const msgByDay: Record<string, number> = {};
  for (const m of messages) {
    const d = String(m.created_at).slice(0, 10);
    msgByDay[d] = (msgByDay[d] ?? 0) + 1;
  }
  const messageVolume = Object.entries(msgByDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  return NextResponse.json({
    data: {
      stats: {
        totalShares: shares.length,
        totalMatches: matches.length,
        interested: shares.filter((s) => s.status === "interested").length,
        viewed: shares.filter((s) => s.status === "viewed" || s.viewed_at).length
      },
      recentShares: shares.slice(0, 25),
      shareStatusChart: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
      messageVolume
    }
  });
}
