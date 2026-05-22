import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";
import {
  DEFAULT_INDUSTRIES,
  DEFAULT_REGIONS,
  MARKET_INTELLIGENCE_CACHE_MS,
  fetchLatamMarketArticles,
  summarizeInvestorMarketIntelligence
} from "@/lib/market-intelligence";

export async function GET(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const refresh = new URL(request.url).searchParams.get("refresh") === "1";
  const cacheUserId = gate.auth.user.id;

  if (!refresh) {
    const { data: cached } = await gate.auth.admin
      .from("market_intelligence_cache")
      .select("insights,articles,generated_at")
      .eq("investor_id", cacheUserId)
      .maybeSingle();

    if (cached?.generated_at && cached.insights && cached.articles) {
      const age = Date.now() - new Date(cached.generated_at as string).getTime();
      if (age < MARKET_INTELLIGENCE_CACHE_MS) {
        return NextResponse.json({
          data: {
            insights: cached.insights,
            articles: cached.articles,
            generatedAt: cached.generated_at
          },
          cached: true
        });
      }
    }
  }

  const newsKey = process.env.NEWS_API_KEY;
  if (!newsKey) {
    return NextResponse.json({ error: "NEWS_API_KEY is not configured." }, { status: 503 });
  }

  try {
    const articles = await fetchLatamMarketArticles(
      DEFAULT_INDUSTRIES[0],
      DEFAULT_REGIONS[0],
      newsKey,
      { includeInvestorInVcQuery: true }
    );

    const insights = await summarizeInvestorMarketIntelligence(
      DEFAULT_INDUSTRIES,
      DEFAULT_REGIONS,
      articles
    );

    const generatedAt = new Date().toISOString();

    try {
      await gate.auth.admin.from("api_usage_logs").insert({
        service: "newsapi+anthropic",
        endpoint: "admin/intelligence",
        user_id: gate.auth.user.id,
        metadata: { articles: articles.length, refresh }
      });
    } catch {
      /* table may not exist until migration */
    }

    await gate.auth.admin.from("market_intelligence_cache").upsert(
      {
        investor_id: cacheUserId,
        insights,
        articles,
        generated_at: generatedAt
      },
      { onConflict: "investor_id" }
    );

    await logAdminAudit({
      actorUserId: gate.auth.user.id,
      actorScopes: gate.auth.scopes,
      action: "admin_market_intelligence_refresh",
      targetType: "market_intelligence",
      details: { refresh, articleCount: articles.length }
    });

    return NextResponse.json({
      data: { insights, articles, generatedAt },
      cached: false
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Intelligence refresh failed" },
      { status: 502 }
    );
  }
}
