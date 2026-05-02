import type { ReactNode } from "react";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorPortalLayout({ children }: { children: ReactNode }) {
  await requirePortalUser("investor");
  return <>{children}</>;
}
