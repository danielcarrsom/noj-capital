import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";
import {
  MARKET_INTELLIGENCE_CACHE_MS,
  fetchAdminLatamArticles,
  parseMarketInsights,
  parseMarketArticles,
  summarizeAdminMarketIntelligence
} from "@/lib/market-intelligence";

export async function GET(request: NextRequest) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const refresh =
    request.nextUrl.searchParams.get("refresh") === "true" ||
    request.nextUrl.searchParams.get("refresh") === "1";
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
        const insights = parseMarketInsights(cached.insights);
        if (insights) {
          return NextResponse.json({
            insights,
            articles: parseMarketArticles(cached.articles),
            generated_at: cached.generated_at,
            cached: true
          });
        }
      }
    }
  }

  const newsKey = process.env.NEWS_API_KEY;
  if (!newsKey) {
    return NextResponse.json({ error: "NEWS_API_KEY is not configured." }, { status: 503 });
  }

  try {
    const articles = await fetchAdminLatamArticles(newsKey);

    if (articles.length === 0) {
      return NextResponse.json({ error: "No LATAM articles found." }, { status: 502 });
    }

    const insights = await summarizeAdminMarketIntelligence(articles);
    const generated_at = new Date().toISOString();

    try {
      await gate.auth.admin.from("api_usage_logs").insert({
        service: "newsapi+anthropic",
        endpoint: "admin/market-intelligence",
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
        generated_at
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
      insights,
      articles,
      generated_at,
      cached: false
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Intelligence refresh failed" },
      { status: 502 }
    );
  }
}
