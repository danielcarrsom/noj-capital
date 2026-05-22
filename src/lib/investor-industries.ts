/** Display labels stored verbatim in `investor_preferences.industries` (matches onboarding). */
export const INVESTOR_INDUSTRIES = [
  "Tech",
  "SaaS",
  "AI/ML",
  "Fintech",
  "Healthcare",
  "Education",
  "E-commerce",
  "Real Estate",
  "Consumer",
  "Manufacturing",
  "Logistics",
  "Media",
  "Gaming",
  "Clean Energy",
  "Food & Beverage",
  "Agriculture",
  "Other"
] as const;

export type InvestorIndustry = (typeof INVESTOR_INDUSTRIES)[number];

export function isInvestorIndustry(value: string): value is InvestorIndustry {
  return (INVESTOR_INDUSTRIES as readonly string[]).includes(value);
}
