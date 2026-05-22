import { NextRequest, NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { MarketInsights } from "@/lib/market-intelligence";
import type { PlanTier, UserRole } from "@/lib/types";

const MODEL = "claude-haiku-4-5-20251001";
const CACHE_MS = 6 * 60 * 60 * 1000;

const DEFAULT_INDUSTRIES = ["fintech", "technology"];
const DEFAULT_REGIONS = ["Latin America", "Mexico"];

type NewsApiArticle = {
  title?: string;
  description?: string | null;
  url?: string;
  source?: { name?: string };
  publishedAt?: string;
  urlToImage?: string | null;
};

type NormalizedArticle = {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage: string | null;
};

function normalizeArticle(a: NewsApiArticle): NormalizedArticle | null {
  if (!a.url || !a.title) return null;
  return {
    title: a.title,
    description: a.description ?? "",
    url: a.url,
    source: a.source?.name ?? "Unknown",
    publishedAt: a.publishedAt ?? new Date().toISOString(),
    urlToImage: a.urlToImage ?? null
  };
}

async function fetchNewsQuery(query: string, language: "en" | "es", apiKey: string): Promise<NormalizedArticle[]> {
  const params = new URLSearchParams({
    q: query,
    language,
    sortBy: "publishedAt",
    pageSize: "8",
    apiKey
  });
  const resp = await fetch(`https://newsapi.org/v2/everything?${params}`, { next: { revalidate: 0 } });
  const json = (await resp.json().catch(() => ({}))) as { articles?: NewsApiArticle[]; message?: string };
  if (!resp.ok) {
    throw new Error(json.message ?? "NewsAPI request failed");
  }
  return (json.articles ?? []).map(normalizeArticle).filter((a): a is NormalizedArticle => a !== null);
}

function buildAnalystPrompt(
  industries: string[],
  regions: string[],
  articles: NormalizedArticle[]
): string {
  const articleBlock = articles
    .map((a) => `- ${a.title} (${a.source}, ${a.publishedAt}): ${a.description}`)
    .join("\n");

  return `You are a senior LATAM investment analyst at a top venture fund.

The investor you are advising focuses on these industries: ${industries.join(", ")}
and these regions: ${regions.join(", ")}.

Based on these real news articles from the past 7 days, provide:

1. LATAM DEAL ACTIVITY: 2-3 sentences summarizing recent funding
   activity and deal flow in their focus areas. Be specific —
   cite actual companies or trends from the articles.

2. INDUSTRY TRENDS: 5 specific trends happening RIGHT NOW in their
   focus industries based on the articles. Each trend should be
   1 sentence, specific, and actionable.

3. MARKET SIGNALS: 3 things this investor should pay attention to
   this week based on the news. Be direct and specific.

4. SECTOR TEMPERATURE: Rate each of their focus industries as
   HOT / WARM / COOL based on the news activity, with a 1-sentence
   reason for each.

Here are the articles:
${articleBlock}

Respond in JSON format only (no markdown):
{
  "deal_activity": "string",
  "industry_trends": ["string", "string", "string", "string", "string"],
  "market_signals": ["string", "string", "string"],
  "sector_temperature": [{"sector": "string", "temp": "HOT|WARM|COOL", "reason": "string"}]
}`;
}

async function summarizeWithClaude(
  industries: string[],
  regions: string[],
  articles: NormalizedArticle[]
): Promise<MarketInsights> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not configured.");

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
      messages: [{ role: "user", content: buildAnalystPrompt(industries, regions, articles) }]
    })
  });

  const raw = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error((raw as { error?: { message?: string } }).error?.message ?? "AI request failed");
  }

  let text =
    (raw as { content?: Array<{ type: string; text?: string }> }).content?.find((b) => b.type === "text")
      ?.text ?? "{}";
  text = text.trim().replace(/^```json\s*/i, "").replace(/\s*```$/i, "");

  const parsed = JSON.parse(text) as MarketInsights;
  return parsed;
}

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
      if (age < CACHE_MS) {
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

  try {
    const [q1, q2, q3] = await Promise.all([
      fetchNewsQuery(`${industry} ${region} startup funding investment 2026`, "en", newsKey),
      fetchNewsQuery(`${industry} LATAM venture capital 2026`, "en", newsKey),
      fetchNewsQuery(`${industry} ${region} inversión startup 2026`, "es", newsKey)
    ]);

    const seen = new Set<string>();
    const articles: NormalizedArticle[] = [];
    for (const batch of [q1, q2, q3]) {
      for (const a of batch) {
        if (seen.has(a.url)) continue;
        seen.add(a.url);
        articles.push(a);
        if (articles.length >= 15) break;
      }
      if (articles.length >= 15) break;
    }

    if (articles.length === 0) {
      return NextResponse.json({ error: "No articles found for your thesis." }, { status: 502 });
    }

    const insights = await summarizeWithClaude(industries, regions, articles);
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
