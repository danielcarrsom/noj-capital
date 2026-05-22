export type MarketInsights = {
  deal_activity: string;
  industry_trends: string[];
  market_signals: string[];
  sector_temperature: SectorTemperatureEntry[];
};

export type FounderMarketInsights = {
  funding_climate: string;
  investor_trends: string[];
  fundraising_signals: string[];
  sector_temperature: SectorTemperatureEntry[];
};

export type SectorTemperatureEntry = {
  sector: string;
  temp: "HOT" | "WARM" | "COOL";
  reason: string;
};

export type MarketIntelligenceArticle = {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage: string | null;
};

export const MARKET_INTELLIGENCE_MODEL = "claude-haiku-4-5-20251001";
export const MARKET_INTELLIGENCE_CACHE_MS = 6 * 60 * 60 * 1000;

export const DEFAULT_INDUSTRIES = ["fintech", "technology"];
export const DEFAULT_REGIONS = ["Latin America", "Mexico"];

type NewsApiArticle = {
  title?: string;
  description?: string | null;
  url?: string;
  source?: { name?: string };
  publishedAt?: string;
  urlToImage?: string | null;
};

function normalizeArticle(a: NewsApiArticle): MarketIntelligenceArticle | null {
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

export async function fetchNewsQuery(
  query: string,
  language: "en" | "es",
  apiKey: string
): Promise<MarketIntelligenceArticle[]> {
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
  return (json.articles ?? []).map(normalizeArticle).filter((a): a is MarketIntelligenceArticle => a !== null);
}

export function dedupeArticles(batches: MarketIntelligenceArticle[][], limit = 15): MarketIntelligenceArticle[] {
  const seen = new Set<string>();
  const articles: MarketIntelligenceArticle[] = [];
  for (const batch of batches) {
    for (const a of batch) {
      if (seen.has(a.url)) continue;
      seen.add(a.url);
      articles.push(a);
      if (articles.length >= limit) break;
    }
    if (articles.length >= limit) break;
  }
  return articles;
}

export function buildInvestorAnalystPrompt(
  industries: string[],
  regions: string[],
  articles: MarketIntelligenceArticle[]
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

export function buildFounderAnalystPrompt(
  industry: string,
  region: string,
  stage: string | null,
  capitalSeeking: number | null,
  articles: MarketIntelligenceArticle[]
): string {
  const articleBlock = articles
    .map((a) => `- ${a.title} (${a.source}, ${a.publishedAt}): ${a.description}`)
    .join("\n");

  const stageLine = stage ? `Current stage: ${stage}.` : "";
  const capitalLine =
    capitalSeeking != null && capitalSeeking > 0
      ? `Capital seeking: $${capitalSeeking.toLocaleString("en-US")}.`
      : "";

  return `You are a senior LATAM fundraising advisor helping a startup founder raise capital.

The founder operates in ${industry} in ${region}. ${stageLine} ${capitalLine}

Based on these real news articles from the past 7 days, provide:

1. FUNDING CLIMATE: 2-3 sentences on current fundraising conditions
   in their sector and region. Be specific — cite companies or
   trends from the articles.

2. INVESTOR TRENDS: 5 trends investors in their space care about
   RIGHT NOW. Each trend is 1 sentence, specific, actionable for a founder.

3. FUNDRAISING SIGNALS: 3 signals this founder should act on this week
   based on the news. Be direct and practical.

4. SECTOR TEMPERATURE: Rate their industry (and related sub-sectors if relevant) as
   HOT / WARM / COOL based on news activity, with a 1-sentence reason each.

Here are the articles:
${articleBlock}

Respond in JSON format only (no markdown):
{
  "funding_climate": "string",
  "investor_trends": ["string", "string", "string", "string", "string"],
  "fundraising_signals": ["string", "string", "string"],
  "sector_temperature": [{"sector": "string", "temp": "HOT|WARM|COOL", "reason": "string"}]
}`;
}

export async function summarizeWithClaude<T>(prompt: string): Promise<T> {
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
      model: MARKET_INTELLIGENCE_MODEL,
      max_tokens: 2500,
      messages: [{ role: "user", content: prompt }]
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

  return JSON.parse(text) as T;
}

export function buildInvestorNewsQueries(industry: string, region: string): string[] {
  return [
    `${industry} ${region} startup funding investment 2026`,
    `${industry} LATAM venture capital 2026`,
    `${industry} ${region} inversión startup 2026`
  ];
}

export function buildFounderNewsQueries(industry: string, region: string): string[] {
  return [
    `${industry} ${region} startup funding investment 2026`,
    `${industry} LATAM venture capital investor 2026`,
    `${industry} ${region} inversión emprendedor 2026`
  ];
}

export type FetchLatamMarketArticlesOptions = {
  includeInvestorInVcQuery?: boolean;
  spanishQuerySuffix?: string;
};

export async function fetchLatamMarketArticles(
  industry: string,
  region: string,
  apiKey: string,
  options: FetchLatamMarketArticlesOptions = {}
): Promise<MarketIntelligenceArticle[]> {
  const vcQuery = options.includeInvestorInVcQuery
    ? `${industry} LATAM venture capital investor 2026`
    : `${industry} LATAM venture capital 2026`;
  const esSuffix = options.spanishQuerySuffix ?? "inversión startup";
  const [q1, q2, q3] = await Promise.all([
    fetchNewsQuery(`${industry} ${region} startup funding investment 2026`, "en", apiKey),
    fetchNewsQuery(vcQuery, "en", apiKey),
    fetchNewsQuery(`${industry} ${region} ${esSuffix} 2026`, "es", apiKey)
  ]);
  return dedupeArticles([q1, q2, q3], 15);
}

export async function summarizeFounderMarketIntelligence(
  industry: string,
  region: string,
  stage: string | null,
  capitalSeeking: number | null,
  articles: MarketIntelligenceArticle[]
): Promise<FounderMarketInsights> {
  return summarizeWithClaude<FounderMarketInsights>(
    buildFounderAnalystPrompt(industry, region, stage, capitalSeeking, articles)
  );
}

export async function summarizeInvestorMarketIntelligence(
  industries: string[],
  regions: string[],
  articles: MarketIntelligenceArticle[]
): Promise<MarketInsights> {
  return summarizeWithClaude<MarketInsights>(buildInvestorAnalystPrompt(industries, regions, articles));
}

export const ADMIN_LATAM_NEWS_QUERIES = [
  "LATAM startup funding 2026",
  "Latin America venture capital",
  "Mexico Colombia Brazil startup ecosystem"
] as const;

export function buildAdminAnalystPrompt(articles: MarketIntelligenceArticle[]): string {
  const articleBlock = articles
    .map((a) => `- ${a.title} (${a.source}, ${a.publishedAt}): ${a.description}`)
    .join("\n");

  return `You are a senior LATAM venture market analyst preparing a platform-wide intelligence briefing for NOJ Capital administrators.

This is a general LATAM startup and venture capital overview — not personalized to any single investor thesis.

Based on these real news articles from the past 7 days, provide:

1. LATAM DEAL ACTIVITY: 2-3 sentences summarizing recent funding activity and deal flow across Latin America. Be specific — cite actual companies or trends from the articles.

2. INDUSTRY TRENDS: 5 specific trends happening RIGHT NOW across LATAM startups and venture. Each trend should be 1 sentence, specific, and actionable.

3. MARKET SIGNALS: 3 things NOJ administrators should pay attention to this week based on the news. Be direct and specific.

4. SECTOR TEMPERATURE: Rate fintech, SaaS/technology, climate/cleantech, and consumer/marketplace as HOT / WARM / COOL based on news activity, with a 1-sentence reason for each.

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

export async function fetchAdminLatamArticles(apiKey: string): Promise<MarketIntelligenceArticle[]> {
  const [q1, q2, q3] = await Promise.all([
    fetchNewsQuery(ADMIN_LATAM_NEWS_QUERIES[0], "en", apiKey),
    fetchNewsQuery(ADMIN_LATAM_NEWS_QUERIES[1], "en", apiKey),
    fetchNewsQuery(ADMIN_LATAM_NEWS_QUERIES[2], "en", apiKey)
  ]);
  return dedupeArticles([q1, q2, q3], 15);
}

export async function summarizeAdminMarketIntelligence(
  articles: MarketIntelligenceArticle[]
): Promise<MarketInsights> {
  return summarizeWithClaude<MarketInsights>(buildAdminAnalystPrompt(articles));
}

export function parseMarketInsights(raw: unknown): MarketInsights | null {
  if (!raw) return null;
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (typeof value !== "object" || value === null) return null;
  const o = value as Record<string, unknown>;
  const deal =
    typeof o.deal_activity === "string"
      ? o.deal_activity
      : typeof o.funding_climate === "string"
        ? o.funding_climate
        : null;
  if (!deal) return null;
  const trends = Array.isArray(o.industry_trends)
    ? o.industry_trends
    : Array.isArray(o.investor_trends)
      ? o.investor_trends
      : [];
  const signals = Array.isArray(o.market_signals)
    ? o.market_signals
    : Array.isArray(o.fundraising_signals)
      ? o.fundraising_signals
      : [];
  const sectors = Array.isArray(o.sector_temperature) ? o.sector_temperature : [];
  return {
    deal_activity: deal,
    industry_trends: trends.filter((t): t is string => typeof t === "string"),
    market_signals: signals.filter((s): s is string => typeof s === "string"),
    sector_temperature: sectors
      .filter(
        (s): s is SectorTemperatureEntry =>
          typeof s === "object" &&
          s !== null &&
          typeof (s as SectorTemperatureEntry).sector === "string" &&
          typeof (s as SectorTemperatureEntry).temp === "string" &&
          typeof (s as SectorTemperatureEntry).reason === "string"
      )
      .map((s) => ({
        sector: s.sector,
        temp: s.temp.toUpperCase() as SectorTemperatureEntry["temp"],
        reason: s.reason
      }))
  };
}

export const coerceMarketInsights = parseMarketInsights;

export function parseMarketArticles(raw: unknown): MarketIntelligenceArticle[] {
  if (!raw) return [];
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value.filter(
    (a): a is MarketIntelligenceArticle =>
      typeof a === "object" &&
      a !== null &&
      typeof (a as MarketIntelligenceArticle).url === "string" &&
      typeof (a as MarketIntelligenceArticle).title === "string"
  );
}

export const coerceMarketArticles = parseMarketArticles;
