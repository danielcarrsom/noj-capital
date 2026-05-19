import type { ReactNode } from "react";
import type { PlanTier, UserRole } from "@/lib/types";
import { ProLockedOverlay } from "@/components/investor/pro-locked-overlay";
import { investorIsPro } from "@/lib/investor-props";

export function InvestorProGate({
  planTier,
  role,
  titleKey,
  bodyKey,
  children
}: {
  planTier: PlanTier;
  role: UserRole;
  titleKey: string;
  bodyKey: string;
  children: ReactNode;
}) {
  if (investorIsPro(planTier, role)) return <>{children}</>;
  return <ProLockedOverlay titleKey={titleKey} bodyKey={bodyKey} />;
}
