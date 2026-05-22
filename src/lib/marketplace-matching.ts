import type { InvestorPreference, FounderOpportunity } from "@/lib/matching";
import type { StartupStage } from "@/lib/types";

export type MatchCriterionKey = "industry" | "stage" | "ticket" | "region";

export type MatchCriteriaResult = {
  industry: boolean;
  stage: boolean;
  ticket: boolean;
  region: boolean;
};

export type MarketplaceMatchResult = {
  score: number;
  criteria: MatchCriteriaResult;
  matched: MatchCriterionKey[];
};

function norm(s: string): string {
  return s.trim().toLowerCase();
}

export function parsePostgresArray(value: string[] | string | null | undefined): string[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const s = value.trim();
    if (s.startsWith("{") && s.endsWith("}")) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return inner.split(",").map((x) => x.trim());
    }
    return s ? [s] : [];
  }
  return [];
}

function industryMatches(industries: string[], founderIndustry: string): boolean {
  const fi = norm(founderIndustry);
  if (!fi) return false;
  return industries.some((i) => norm(i) === fi || norm(i).includes(fi) || fi.includes(norm(i)));
}

function regionMatches(regions: string[], founderRegion: string): boolean {
  const fr = norm(founderRegion);
  if (!fr) return false;
  return regions.some((r) => {
    const nr = norm(r);
    return nr === fr || nr.includes(fr) || fr.includes(nr) || nr === "all latam";
  });
}

export function evaluateMarketplaceMatch(
  investor: InvestorPreference,
  founder: FounderOpportunity
): MarketplaceMatchResult {
  const criteria: MatchCriteriaResult = {
    industry: industryMatches(investor.industries, founder.industry),
    stage: investor.stages.includes(founder.stage as StartupStage),
    ticket:
      investor.maxTicket === 0 || investor.maxTicket >= Number.MAX_SAFE_INTEGER
        ? true
        : founder.capitalSeeking >= investor.minTicket &&
          founder.capitalSeeking <= investor.maxTicket,
    region: regionMatches(investor.regions, founder.region)
  };

  const matched = (Object.keys(criteria) as MatchCriterionKey[]).filter((k) => criteria[k]);
  const score = Math.round((matched.length / 4) * 100);

  return { score, criteria, matched };
}

export function founderOpportunityFromProfile(row: {
  industry?: string | null;
  operation_region?: string | null;
  current_stage?: string | null;
  capital_seeking?: number | string | null;
}): FounderOpportunity {
  return {
    industry: row.industry ?? "",
    region: row.operation_region ?? "",
    stage: (row.current_stage ?? "idea") as StartupStage,
    capitalSeeking: Number(row.capital_seeking ?? 0)
  };
}

export function investorPreferenceFromRows(
  pref: {
    industries?: string[] | string | null;
    regions?: string[] | string | null;
    stages?: string[] | string | null;
  } | null,
  inv: { min_ticket?: number | string | null; max_ticket?: number | string | null }
): InvestorPreference | null {
  if (!pref) return null;
  const maxRaw = inv.max_ticket;
  const maxTicket =
    maxRaw == null || maxRaw === ""
      ? Number.MAX_SAFE_INTEGER
      : Number(maxRaw);
  return {
    industries: parsePostgresArray(pref.industries),
    regions: parsePostgresArray(pref.regions),
    stages: parsePostgresArray(pref.stages) as StartupStage[],
    minTicket: Number(inv.min_ticket ?? 0),
    maxTicket
  };
}
