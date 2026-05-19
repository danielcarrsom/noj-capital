/** Investor portal sidebar routes and plan gating. */
export type InvestorNavItem = {
  href: string;
  labelKey: string;
  /** Requires Investor Pro (or admin). */
  proOnly?: boolean;
};

export const INVESTOR_NAV_ITEMS: readonly InvestorNavItem[] = [
  { href: "/portal/investor/deal-flow", labelKey: "portal.investor.nav.dealFlow" },
  { href: "/portal/investor/matches", labelKey: "portal.investor.nav.matches", proOnly: true },
  { href: "/portal/investor/packages", labelKey: "portal.investor.nav.packages" },
  { href: "/portal/investor/compare", labelKey: "portal.investor.nav.compare", proOnly: true },
  { href: "/portal/investor/messages", labelKey: "portal.investor.nav.messages" },
  { href: "/portal/investor/intelligence", labelKey: "portal.investor.nav.intelligence", proOnly: true },
  { href: "/portal/investor/noj-score", labelKey: "portal.investor.nav.nojScore", proOnly: true },
  { href: "/portal/investor/portfolio", labelKey: "portal.investor.nav.portfolio", proOnly: true },
  { href: "/portal/investor/profile", labelKey: "portal.investor.nav.profile" }
] as const;

export const INVESTOR_FREE_HREFS = new Set([
  "/portal/investor/deal-flow",
  "/portal/investor/packages",
  "/portal/investor/messages",
  "/portal/investor/profile"
]);

export function isInvestorNavLocked(href: string, isPro: boolean): boolean {
  if (isPro) return false;
  return !INVESTOR_FREE_HREFS.has(href);
}
