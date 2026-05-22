import { NextRequest, NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import {
  DEFAULT_INDUSTRIES,
  DEFAULT_REGIONS,
  MARKET_INTELLIGENCE_CACHE_MS,
  buildInvestorAnalystPrompt,
  buildInvestorNewsQueries,
  dedupeArticles,
  fetchNewsQuery,
  summarizeWithClaude,
  type MarketInsights
} from "@/lib/market-intelligence";
import type { PlanTier, UserRole } from "@/lib/types";

export async function GET(request: NextRequest) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (!canInvestorUseProDealTools(plan, auth.profile.role as UserRole)) {
    return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });
  }

  const refresh = request.nextUrl.searchParams.get("refresh") === "true";
  const admin = createAdminClient();

  if (!refresh) {
    const { data: cached } = await admin
      .from("market_intelligence_cache")
      .select("insights,articles,generated_at")
      .eq("investor_id", auth.user.id)
      .maybeSingle();

    if (cached?.generated_at && cached.insights && cached.articles) {
      const age = Date.now() - new Date(cached.generated_at as string).getTime();
      if (age < MARKET_INTELLIGENCE_CACHE_MS) {
        return NextResponse.json({
          insights: cached.insights,
          articles: cached.articles,
          generated_at: cached.generated_at,
          cached: true
        });
      }
    }
  }

  const newsKey = process.env.NEWS_API_KEY;
  if (!newsKey) {
    return NextResponse.json({ error: "NEWS_API_KEY is not configured." }, { status: 503 });
  }

  const { data: prefs } = await auth.supabase
    .from("investor_preferences")
    .select("industries,regions")
    .eq("investor_id", auth.user.id)
    .maybeSingle();

  const industries =
    Array.isArray(prefs?.industries) && prefs.industries.length > 0
      ? (prefs.industries as string[])
      : DEFAULT_INDUSTRIES;
  const regions =
    Array.isArray(prefs?.regions) && prefs.regions.length > 0
      ? (prefs.regions as string[])
      : DEFAULT_REGIONS;

  const industry = industries[0] ?? "fintech";
  const region = regions[0] ?? "Latin America";
  const queries = buildInvestorNewsQueries(industry, region);

  try {
    const [q1, q2, q3] = await Promise.all([
      fetchNewsQuery(queries[0], "en", newsKey),
      fetchNewsQuery(queries[1], "en", newsKey),
      fetchNewsQuery(queries[2], "es", newsKey)
    ]);

    const articles = dedupeArticles([q1, q2, q3], 15);

    if (articles.length === 0) {
      return NextResponse.json({ error: "No articles found for your thesis." }, { status: 502 });
    }

    const insights = await summarizeWithClaude<MarketInsights>(
      buildInvestorAnalystPrompt(industries, regions, articles)
    );
    const generated_at = new Date().toISOString();

    await admin.from("market_intelligence_cache").upsert(
      {
        investor_id: auth.user.id,
        insights,
        articles,
        generated_at
      },
      { onConflict: "investor_id" }
    );

    return NextResponse.json({
      insights,
      articles,
      generated_at,
      cached: false
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load market data";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
