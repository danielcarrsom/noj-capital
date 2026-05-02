import { StartupStage } from "@/lib/types";

export interface InvestorPreference {
  industries: string[];
  regions: string[];
  stages: StartupStage[];
  minTicket: number;
  maxTicket: number;
}

export interface FounderOpportunity {
  industry: string;
  region: string;
  stage: StartupStage;
  capitalSeeking: number;
}

export function calculateMatchScore(
  investor: InvestorPreference,
  founder: FounderOpportunity
): number {
  let score = 0;
  if (investor.industries.includes(founder.industry)) score += 30;
  if (investor.regions.includes(founder.region)) score += 25;
  if (investor.stages.includes(founder.stage)) score += 25;
  if (
    founder.capitalSeeking >= investor.minTicket &&
    founder.capitalSeeking <= investor.maxTicket
  ) {
    score += 20;
  }
  return Math.max(0, Math.min(100, score));
}
