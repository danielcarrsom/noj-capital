import { evaluateMarketplaceMatch } from "@/lib/marketplace-matching";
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
  return evaluateMarketplaceMatch(investor, founder).score;
}
