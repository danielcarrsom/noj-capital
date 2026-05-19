import type { InvestorPreference, FounderOpportunity } from "@/lib/matching";

export function buildMatchReasons(investor: InvestorPreference, founder: FounderOpportunity): string[] {
  const reasons: string[] = [];
  if (investor.industries.includes(founder.industry)) {
    reasons.push(`Industry: ${founder.industry} ✓`);
  }
  if (investor.regions.includes(founder.region)) {
    reasons.push(`Region: ${founder.region} ✓`);
  }
  if (investor.stages.includes(founder.stage)) {
    reasons.push(`Stage: ${String(founder.stage).replaceAll("_", " ")} ✓`);
  }
  if (
    founder.capitalSeeking >= investor.minTicket &&
    founder.capitalSeeking <= investor.maxTicket
  ) {
    reasons.push(
      `Ticket: $${investor.minTicket.toLocaleString()}–${investor.maxTicket.toLocaleString()} ✓`
    );
  }
  return reasons;
}

export function confidenceFromScore(score: number | null): "high" | "medium" | "low" | null {
  if (score == null) return null;
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}
