import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const auth = gate.auth;

  const { data, error } = await auth.admin
    .from("noj_scores")
    .select("id,package_id,founder_id,total_score,breakdown,category_scores,model,created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const scores = data ?? [];
  const histogram = Array.from({ length: 10 }, (_, i) => {
    const min = i * 10;
    const max = min + 9;
    const count = scores.filter((s) => {
      const v = Number(s.total_score);
      return v >= min && (i === 9 ? v <= 100 : v <= max);
    }).length;
    return { bucket: `${min}-${i === 9 ? 100 : max}`, count };
  });

  const avg =
    scores.length === 0
      ? 0
      : Math.round(scores.reduce((s, x) => s + Number(x.total_score), 0) / scores.length);

  return NextResponse.json({
    data: {
      scores,
      stats: { count: scores.length, average: avg, max: Math.max(0, ...scores.map((s) => Number(s.total_score))) },
      histogram
    }
  });
}
