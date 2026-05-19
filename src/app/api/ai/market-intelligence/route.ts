import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

const MODEL = "claude-haiku-4-5-20251001";
const CACHE_MS = 24 * 60 * 60 * 1000;

export async function POST() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (!canInvestorUseProDealTools(plan, auth.profile.role as UserRole)) {
    return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: cached } = await admin
    .from("investor_intelligence_cache")
    .select("payload,generated_at")
    .eq("investor_id", auth.user.id)
    .maybeSingle();

  if (cached?.generated_at) {
    const age = Date.now() - new Date(cached.generated_at as string).getTime();
    if (age < CACHE_MS && cached.payload) {
      return NextResponse.json({
        data: cached.payload,
        cached: true,
        generatedAt: cached.generated_at
      });
    }
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured." }, { status: 503 });

  const [{ data: prefs }, { data: profile }] = await Promise.all([
    auth.supabase
      .from("investor_preferences")
      .select("industries,regions,stages")
      .eq("investor_id", auth.user.id)
      .maybeSingle(),
    auth.supabase.from("investor_profiles").select("investor_type,country").eq("user_id", auth.user.id).maybeSingle()
  ]);

  const prompt = `You are a LATAM venture market analyst. Return ONLY valid JSON (no markdown) with keys:
latamActivity (object with newStartupsCount, recentRounds array, activeSectors array),
industryTrends (array of 5 strings),
valuationBenchmarks (array of {stage, median, range}),
sectorHeatMap (array of {sector, heat: "hot"|"warm"|"cool"}),
coInvestment (object with activeInvestorsNote, capitalSectorsNote).

Personalize to investor thesis: ${JSON.stringify({ prefs, profile })}. Use realistic illustrative LATAM data.`;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2500,
      messages: [{ role: "user", content: prompt }]
    })
  });

  const raw = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return NextResponse.json({ error: raw.error?.message ?? "AI request failed" }, { status: 502 });
  }

  let text = raw.content?.find((b: { type: string }) => b.type === "text")?.text ?? "{}";
  text = text.trim().replace(/^```json\s*/i, "").replace(/\s*```$/i, "");

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(text) as Record<string, unknown>;
  } catch {
    payload = { summary: text };
  }

  const generatedAt = new Date().toISOString();
  await admin.from("investor_intelligence_cache").upsert({
    investor_id: auth.user.id,
    payload,
    generated_at: generatedAt
  });

  return NextResponse.json({ data: payload, cached: false, generatedAt });
}
