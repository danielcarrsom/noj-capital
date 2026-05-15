/** Anthropic JSON output — seven fixed NOJ readiness dimensions. */
export const NOJ_SCORE_CATEGORY_KEYS = [
  "team_leadership",
  "product_market_fit",
  "financial_discipline",
  "legal_compliance",
  "traction_execution",
  "documentation_quality",
  "fundraising_readiness"
] as const;

export type NojScoreCategoryKey = (typeof NOJ_SCORE_CATEGORY_KEYS)[number];

export type NojCategorySlice = {
  score: number;
  summary: string;
};
