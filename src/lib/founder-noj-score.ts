import { NOJ_SCORE_CATEGORY_KEYS, type NojScoreCategoryKey } from "@/lib/noj-ai-schema";
import { confidenceFromScore } from "@/lib/investor-match-reasons";
import { requiredDocumentTypes } from "@/lib/founder-constants";

export type NojScoreDisplayState = 1 | 2 | 3 | 4;

export const NOJ_CATEGORY_WEIGHTS: Record<NojScoreCategoryKey, number> = {
  team_leadership: 15,
  product_market_fit: 15,
  financial_discipline: 15,
  legal_compliance: 14,
  traction_execution: 14,
  documentation_quality: 14,
  fundraising_readiness: 13
};

/** Stub platform averages for benchmarking (until aggregate API exists). */
export const PLATFORM_CATEGORY_AVERAGES: Record<NojScoreCategoryKey, number> = {
  team_leadership: 58,
  product_market_fit: 55,
  financial_discipline: 52,
  legal_compliance: 54,
  traction_execution: 56,
  documentation_quality: 51,
  fundraising_readiness: 53
};

export const PLATFORM_OVERALL_AVERAGE = 55;
export const PLATFORM_TOP_10_PERCENT = 82;

export const STAGE_AVERAGE_SCORES: Record<string, number> = {
  idea: 42,
  pre_seed: 51,
  seed: 58,
  series_a: 67,
  series_b_plus: 74
};

export type NojScoreRow = {
  id: string;
  total_score: number;
  category_scores?: Record<string, { score?: number; summary?: string }> | null;
  breakdown?: Record<string, unknown> | null;
  model?: string;
  created_at?: string;
};

export type ParsedRecommendation = {
  title: string;
  detail?: string;
  impact: "high" | "medium" | "low";
  documentSlug?: string;
  pointsGain?: number;
  categoryKey?: NojScoreCategoryKey;
  timeEstimate?: string;
};

export type SubcategoryItem = {
  key: string;
  labelKey: string;
  met: boolean;
  documentSlug?: string;
};

export type CategoryDisplayRow = {
  key: NojScoreCategoryKey;
  index: number;
  score: number;
  weight: number;
  weightedPoints: number;
  summary: string;
  detail?: string;
  status: "strong" | "watch" | "weak";
  subcategories: SubcategoryItem[];
  measuresKey: string;
  improveKey: string;
};

export type PriorityImprovement = {
  title: string;
  pointsGain: number;
  documentSlug?: string;
  categoryKey: NojScoreCategoryKey;
};

export type ScoreBand = "critical" | "developing" | "strong" | "excellent";

type DocRow = { document_type: string; status: string };

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
}

function asObjectArray(v: unknown): Record<string, unknown>[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is Record<string, unknown> => x !== null && typeof x === "object");
}

export function verifiedCoveragePercent(
  documents: { status: string }[],
  requiredCount: number
): number {
  if (requiredCount <= 0) return 0;
  const verified = documents.filter((d) => d.status === "verified").length;
  return Math.min(100, Math.round((verified / requiredCount) * 100));
}

export function deriveNojScoreState(input: {
  hasRequiredDocs: boolean;
  packageSubmitted: boolean;
  packageStatus?: string;
  latestScore: NojScoreRow | null;
  scoreHistoryCount: number;
  packageUpdatedAt?: string | null;
}): NojScoreDisplayState {
  const { hasRequiredDocs, packageSubmitted, latestScore, scoreHistoryCount, packageUpdatedAt } = input;

  if (!latestScore?.id) {
    if (!hasRequiredDocs || !packageSubmitted) return 1;
    return 2;
  }

  const scoreAt = latestScore.created_at ? new Date(latestScore.created_at).getTime() : 0;
  const pkgAt = packageUpdatedAt ? new Date(packageUpdatedAt).getTime() : 0;
  const needsReEval = scoreHistoryCount > 1 || (pkgAt > scoreAt + 60_000);

  if (needsReEval) return 4;
  return 3;
}

export function scoreBand(score: number): ScoreBand {
  if (score <= 40) return "critical";
  if (score <= 70) return "developing";
  if (score <= 85) return "strong";
  return "excellent";
}

/** Higher score → smaller top % (e.g. 80 → top 20%). */
export function platformTopPercent(score: number): number {
  const clamped = Math.max(0, Math.min(100, score));
  return Math.max(5, Math.min(95, Math.round(100 - clamped * 0.85)));
}

export function stageAverageScore(stage: string | null | undefined): number {
  if (!stage) return PLATFORM_OVERALL_AVERAGE;
  return STAGE_AVERAGE_SCORES[stage] ?? PLATFORM_OVERALL_AVERAGE;
}

export function categoryStatus(score: number): "strong" | "watch" | "weak" {
  if (score >= 70) return "strong";
  if (score >= 45) return "watch";
  return "weak";
}

function docMet(documents: DocRow[], slug: string, requireVerified = false): boolean {
  const row = documents.find((d) => d.document_type === slug);
  if (!row) return false;
  if (requireVerified) return row.status === "verified";
  return row.status === "verified" || row.status === "under_review";
}

function allRequiredUploaded(documents: DocRow[]): boolean {
  return requiredDocumentTypes.every((slug) => documents.some((d) => d.document_type === slug));
}

const SUBCATEGORY_DEFS: Record<NojScoreCategoryKey, { key: string; labelKey: string; documentSlug?: string; check: (docs: DocRow[]) => boolean }[]> = {
  documentation_quality: [
    { key: "inc_registered", labelKey: "founderPackage.nojScore.sub.incorporation", documentSlug: "incorporation_documents", check: (d) => docMet(d, "incorporation_documents") },
    { key: "tax_valid", labelKey: "founderPackage.nojScore.sub.taxReg", documentSlug: "tax_returns", check: (d) => docMet(d, "tax_returns") },
    { key: "directors_id", labelKey: "founderPackage.nojScore.sub.directors", documentSlug: "governance_documents", check: (d) => docMet(d, "governance_documents") },
    { key: "bank_stmt", labelKey: "founderPackage.nojScore.sub.bankStatements", documentSlug: "bank_statements", check: (d) => docMet(d, "bank_statements") },
    { key: "revenue_doc", labelKey: "founderPackage.nojScore.sub.revenueDoc", documentSlug: "financial_statements", check: (d) => docMet(d, "financial_statements") },
    { key: "accounting", labelKey: "founderPackage.nojScore.sub.accounting", documentSlug: "financial_statements", check: (d) => docMet(d, "financial_statements", true) },
    { key: "cap_table", labelKey: "founderPackage.nojScore.sub.capTable", documentSlug: "cap_table", check: (d) => docMet(d, "cap_table") },
    { key: "all_required", labelKey: "founderPackage.nojScore.sub.allRequired", check: (d) => allRequiredUploaded(d) },
    { key: "contracts_org", labelKey: "founderPackage.nojScore.sub.contracts", documentSlug: "legal_contracts", check: (d) => docMet(d, "legal_contracts") }
  ],
  financial_discipline: [
    { key: "revenue_doc", labelKey: "founderPackage.nojScore.sub.revenueDoc", documentSlug: "financial_statements", check: (d) => docMet(d, "financial_statements") },
    { key: "growth_trend", labelKey: "founderPackage.nojScore.sub.growthTrend", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") },
    { key: "burn_runway", labelKey: "founderPackage.nojScore.sub.burnRunway", documentSlug: "bank_statements", check: (d) => docMet(d, "bank_statements") },
    { key: "margins", labelKey: "founderPackage.nojScore.sub.margins", documentSlug: "financial_statements", check: (d) => docMet(d, "financial_statements", true) },
    { key: "projections", labelKey: "founderPackage.nojScore.sub.projections", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan", true) },
    { key: "audited", labelKey: "founderPackage.nojScore.sub.audited", documentSlug: "financial_statements", check: (d) => docMet(d, "financial_statements", true) }
  ],
  traction_execution: [
    { key: "paying_customers", labelKey: "founderPackage.nojScore.sub.payingCustomers", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") },
    { key: "retention", labelKey: "founderPackage.nojScore.sub.retention", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") },
    { key: "growth_rate", labelKey: "founderPackage.nojScore.sub.growthRate", documentSlug: "pitch_deck", check: (d) => docMet(d, "pitch_deck") },
    { key: "tam", labelKey: "founderPackage.nojScore.sub.tam", documentSlug: "pitch_deck", check: (d) => docMet(d, "pitch_deck") },
    { key: "product_metrics", labelKey: "founderPackage.nojScore.sub.productMetrics", documentSlug: "product_roadmap", check: (d) => docMet(d, "product_roadmap") },
    { key: "pipeline", labelKey: "founderPackage.nojScore.sub.pipeline", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") }
  ],
  team_leadership: [
    { key: "founder_bg", labelKey: "founderPackage.nojScore.sub.founderBg", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") },
    { key: "domain_exp", labelKey: "founderPackage.nojScore.sub.domainExp", documentSlug: "pitch_deck", check: (d) => docMet(d, "pitch_deck") },
    { key: "team_identified", labelKey: "founderPackage.nojScore.sub.teamIdentified", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") },
    { key: "org_chart", labelKey: "founderPackage.nojScore.sub.orgChart", documentSlug: "governance_documents", check: (d) => docMet(d, "governance_documents") },
    { key: "references", labelKey: "founderPackage.nojScore.sub.references", documentSlug: "customer_references", check: (d) => docMet(d, "customer_references") }
  ],
  product_market_fit: [
    { key: "pmf_indicators", labelKey: "founderPackage.nojScore.sub.pmf", documentSlug: "business_plan", check: (d) => docMet(d, "business_plan") },
    { key: "competitive", labelKey: "founderPackage.nojScore.sub.competitive", documentSlug: "pitch_deck", check: (d) => docMet(d, "pitch_deck") },
    { key: "product_metrics", labelKey: "founderPackage.nojScore.sub.productMetrics", documentSlug: "product_roadmap", check: (d) => docMet(d, "product_roadmap") }
  ],
  legal_compliance: [
    { key: "tax_current", labelKey: "founderPackage.nojScore.sub.taxCurrent", documentSlug: "tax_returns", check: (d) => docMet(d, "tax_returns", true) },
    { key: "licenses", labelKey: "founderPackage.nojScore.sub.licenses", documentSlug: "roc_certificate", check: (d) => docMet(d, "roc_certificate") },
    { key: "contracts", labelKey: "founderPackage.nojScore.sub.contracts", documentSlug: "legal_contracts", check: (d) => docMet(d, "legal_contracts") },
    { key: "governance", labelKey: "founderPackage.nojScore.sub.governance", documentSlug: "governance_documents", check: (d) => docMet(d, "governance_documents") }
  ],
  fundraising_readiness: [
    { key: "pitch_deck", labelKey: "founderPackage.nojScore.sub.pitchDeck", documentSlug: "pitch_deck", check: (d) => docMet(d, "pitch_deck", true) },
    { key: "cap_table", labelKey: "founderPackage.nojScore.sub.capTable", documentSlug: "cap_table", check: (d) => docMet(d, "cap_table", true) },
    { key: "data_room", labelKey: "founderPackage.nojScore.sub.dataRoom", check: (d) => allRequiredUploaded(d) },
    { key: "investor_updates", labelKey: "founderPackage.nojScore.sub.investorUpdates", documentSlug: "prior_investor_updates", check: (d) => docMet(d, "prior_investor_updates") }
  ]
};

export function synthesizeSubcategories(
  categoryKey: NojScoreCategoryKey,
  documents: DocRow[],
  breakdown?: Record<string, unknown> | null
): SubcategoryItem[] {
  const b = breakdown ?? {};
  const details = asObjectArray((b as Record<string, unknown>).categories);
  const catDetail = details.find((d) => String(d.key ?? d.category ?? "") === categoryKey);
  const fromBreakdown = asObjectArray(catDetail?.subcategories).map((s) => ({
    key: String(s.key ?? s.id ?? Math.random()),
    labelKey: typeof s.label === "string" ? s.label : String(s.key ?? ""),
    met: s.met === true || s.status === "pass",
    documentSlug: typeof s.document_slug === "string" ? s.document_slug : undefined
  }));

  if (fromBreakdown.length) return fromBreakdown;

  return SUBCATEGORY_DEFS[categoryKey].map((def) => ({
    key: def.key,
    labelKey: def.labelKey,
    met: def.check(documents),
    documentSlug: def.documentSlug
  }));
}

export function parseBreakdownSections(breakdown: Record<string, unknown> | null | undefined) {
  const b = breakdown ?? {};
  const flags =
    b.flags && typeof b.flags === "object" && b.flags !== null ? (b.flags as Record<string, unknown>) : {};
  const strengths = asStringArray(b.strengths).length
    ? asStringArray(b.strengths)
    : asStringArray(flags.strengths);
  const needsAttention = asStringArray(b.needs_attention).length
    ? asStringArray(b.needs_attention)
    : asStringArray(flags.needs_attention);
  const bullets = asStringArray(b.bullets);
  const headline = typeof b.headline === "string" ? b.headline : null;

  const rawRecs = asObjectArray(b.recommendations);
  const recommendations: ParsedRecommendation[] = rawRecs.length
    ? rawRecs.map((r, i) => ({
        title: String(r.title ?? r.label ?? "Improvement"),
        detail: typeof r.detail === "string" ? r.detail : typeof r.description === "string" ? r.description : undefined,
        impact:
          r.impact === "high" || r.impact === "low" ? r.impact : ("medium" as const),
        documentSlug: typeof r.document_slug === "string" ? r.document_slug : typeof r.documentSlug === "string" ? r.documentSlug : undefined,
        pointsGain: typeof r.points_gain === "number" ? r.points_gain : typeof r.pointsGain === "number" ? r.pointsGain : estimatePointsGain(r.impact, i),
        categoryKey: isCategoryKey(r.category) ? r.category : undefined,
        timeEstimate: typeof r.time_estimate === "string" ? r.time_estimate : undefined
      }))
    : bullets.map((text, i) => ({
        title: text,
        impact: (i === 0 ? "high" : i < 3 ? "medium" : "low") as ParsedRecommendation["impact"],
        pointsGain: estimatePointsGain(i === 0 ? "high" : i < 3 ? "medium" : "low", i)
      }));

  const categoryDetails = asObjectArray(b.categories);

  return { strengths, needsAttention, recommendations, headline, categoryDetails, bullets };
}

function isCategoryKey(v: unknown): v is NojScoreCategoryKey {
  return typeof v === "string" && (NOJ_SCORE_CATEGORY_KEYS as readonly string[]).includes(v);
}

function estimatePointsGain(impact: unknown, index: number): number {
  if (impact === "high") return Math.max(8, 14 - index);
  if (impact === "low") return 3;
  return 6;
}

export function categoryBreakdownRows(
  score: NojScoreRow | null,
  documents: DocRow[] = []
): CategoryDisplayRow[] {
  const b = score?.breakdown ?? {};
  const details = asObjectArray((b as Record<string, unknown>).categories);
  const detailByKey = new Map(details.map((d) => [String(d.key ?? d.category ?? ""), d]));

  return NOJ_SCORE_CATEGORY_KEYS.map((key, index) => {
    const slice = score?.category_scores?.[key];
    const sc = slice?.score ?? 0;
    const weight = NOJ_CATEGORY_WEIGHTS[key];
    const extra = detailByKey.get(key);
    return {
      key,
      index: index + 1,
      score: sc,
      weight,
      weightedPoints: Math.round((sc * weight) / 100),
      summary: slice?.summary ?? "—",
      detail:
        typeof extra?.detail === "string"
          ? extra.detail
          : typeof extra?.narrative === "string"
            ? extra.narrative
            : undefined,
      status: categoryStatus(sc),
      subcategories: synthesizeSubcategories(key, documents, score?.breakdown ?? null),
      measuresKey: `founderPackage.nojScore.measures.${key}`,
      improveKey: `founderPackage.nojScore.improve.${key}`
    };
  });
}

export function buildPriorityImprovements(
  categoryRows: CategoryDisplayRow[],
  breakdown: ReturnType<typeof parseBreakdownSections>
): PriorityImprovement[] {
  const fromBreakdown = breakdown.needsAttention.slice(0, 5).map((title, i) => {
    const weak = [...categoryRows].sort((a, b) => a.score - b.score)[i];
    return {
      title,
      pointsGain: Math.max(4, Math.round((70 - (weak?.score ?? 40)) / 4)),
      documentSlug: weak?.subcategories.find((s) => !s.met)?.documentSlug,
      categoryKey: weak?.key ?? "documentation_quality"
    };
  });

  if (fromBreakdown.length) return fromBreakdown;

  return categoryRows
    .filter((r) => r.score < 60)
    .sort((a, b) => a.score - b.score)
    .slice(0, 5)
    .map((r) => ({
      title: r.summary !== "—" ? r.summary : r.key,
      pointsGain: Math.max(5, Math.round((65 - r.score) / 3)),
      documentSlug: r.subcategories.find((s) => !s.met)?.documentSlug,
      categoryKey: r.key
    }));
}

export function enrichActionPlan(
  recommendations: ParsedRecommendation[],
  categoryRows: CategoryDisplayRow[]
): ParsedRecommendation[] {
  if (recommendations.length) {
    return [...recommendations]
      .sort((a, b) => (b.pointsGain ?? 0) - (a.pointsGain ?? 0))
      .map((r, i) => ({
        ...r,
        pointsGain: r.pointsGain ?? estimatePointsGain(r.impact, i),
        categoryKey: r.categoryKey ?? categoryRows[i % categoryRows.length]?.key,
        timeEstimate: r.timeEstimate ?? (r.impact === "high" ? "~30 min" : r.impact === "medium" ? "~20 min" : "~15 min")
      }));
  }

  const weak = categoryRows.filter((r) => r.score < 65).sort((a, b) => a.score - b.score);
  return weak.slice(0, 6).map((r, i) => ({
    title: r.summary !== "—" ? `Improve ${r.key.replaceAll("_", " ")}` : `Strengthen ${r.key.replaceAll("_", " ")}`,
    detail: undefined,
    impact: (i < 2 ? "high" : i < 4 ? "medium" : "low") as ParsedRecommendation["impact"],
    documentSlug: r.subcategories.find((s) => !s.met)?.documentSlug,
    pointsGain: Math.max(5, Math.round((70 - r.score) / 2)),
    categoryKey: r.key,
    timeEstimate: "~20 min"
  }));
}

export function industrySlug(industry: string | null | undefined): string {
  const raw = (industry ?? "").toLowerCase();
  if (raw.includes("fintech") || raw.includes("finance")) return "fintech";
  if (raw.includes("saas") || raw.includes("software")) return "saas";
  if (raw.includes("marketplace")) return "marketplace";
  if (raw.includes("ai") || raw.includes("machine learning")) return "ai";
  if (raw.includes("consumer") || raw.includes("retail") || raw.includes("d2c")) return "consumer";
  if (raw.includes("manufactur")) return "manufacturing";
  return "default";
}

export function confidenceLabel(score: number | null | undefined): "high" | "medium" | "low" | null {
  return confidenceFromScore(score ?? null);
}

export function dispatchNojScoreAssistantContext(payload: {
  tab: "noj_score";
  state: NojScoreDisplayState;
  totalScore: number | null;
  packageId: string;
}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("noj-assistant-context", { detail: payload }));
}
