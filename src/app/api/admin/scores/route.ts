import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

const SCORE_SELECT =
  "id,user_id,overall_score,confidence_level,verified_coverage_pct,breakdown,flags,recommendations,generated_at,approved_by";

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const auth = gate.auth;

  const { data, error } = await auth.admin
    .from("noj_scores")
    .select(SCORE_SELECT)
    .order("generated_at", { ascending: false })
    .limit(500);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const scores = data ?? [];
  const userIds = [...new Set(scores.map((s) => s.user_id as string).filter(Boolean))];

  const { data: profiles } = userIds.length
    ? await auth.admin
        .from("founder_profiles")
        .select("user_id,full_name,company_name,country")
        .in("user_id", userIds)
    : { data: [] as { user_id: string; full_name: string | null; company_name: string | null }[] };

  const profileMap = Object.fromEntries((profiles ?? []).map((p) => [p.user_id, p]));

  const enriched = scores.map((s) => ({
    ...s,
    founder: profileMap[s.user_id as string] ?? null
  }));

  const histogram = Array.from({ length: 10 }, (_, i) => {
    const min = i * 10;
    const max = min + 9;
    const count = enriched.filter((s) => {
      const v = Number(s.overall_score);
      return v >= min && (i === 9 ? v <= 100 : v <= max);
    }).length;
    return { bucket: `${min}-${i === 9 ? 100 : max}`, count };
  });

  const avg =
    enriched.length === 0
      ? 0
      : Math.round(
          enriched.reduce((sum, x) => sum + Number(x.overall_score), 0) / enriched.length
        );

  return NextResponse.json({
    data: {
      scores: enriched,
      stats: {
        count: enriched.length,
        average: avg,
        max: Math.max(0, ...enriched.map((s) => Number(s.overall_score)))
      },
      histogram
    }
  });
}
