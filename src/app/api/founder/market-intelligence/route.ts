import { NextRequest, NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_INDUSTRIES,
  DEFAULT_REGIONS,
  fetchLatamMarketArticles,
  MARKET_INTELLIGENCE_CACHE_MS,
  summarizeFounderMarketIntelligence
} from "@/lib/market-intelligence";
import type { StartupStage } from "@/lib/types";

export async function GET(request: NextRequest) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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

  const { data: profile } = await auth.supabase
    .from("founder_profiles")
    .select("industry,operation_region,current_stage,capital_seeking")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  const industry =
    typeof profile?.industry === "string" && profile.industry.trim()
      ? profile.industry.trim()
      : DEFAULT_INDUSTRIES[0];
  const region =
    typeof profile?.operation_region === "string" && profile.operation_region.trim()
      ? profile.operation_region.trim()
      : DEFAULT_REGIONS[0];
  const stage = (profile?.current_stage as StartupStage | null) ?? "idea";
  const capitalSeeking = Number(profile?.capital_seeking ?? 0);

  try {
    const articles = await fetchLatamMarketArticles(industry, region, newsKey, {
      includeInvestorInVcQuery: true,
      spanishQuerySuffix: "inversión emprendedor"
    });

    if (articles.length === 0) {
      return NextResponse.json({ error: "No articles found for your profile." }, { status: 502 });
    }

    const insights = await summarizeFounderMarketIntelligence(
      industry,
      region,
      stage,
      capitalSeeking,
      articles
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
