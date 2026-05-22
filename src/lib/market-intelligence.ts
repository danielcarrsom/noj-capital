export type MarketInsights = {
  deal_activity: string;
  industry_trends: string[];
  market_signals: string[];
  sector_temperature: Array<{ sector: string; temp: "HOT" | "WARM" | "COOL"; reason: string }>;
};

export type MarketIntelligenceArticle = {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage: string | null;
};
