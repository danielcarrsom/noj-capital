import type { ReactNode } from "react";
import { PortalSidebar } from "@/components/portal/portal-sidebar";

const items = [
  { href: "/portal/investor/deals", label: "Deal flow" },
  { href: "/post-login", label: "Switch path" }
];

export default function InvestorShellLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <PortalSidebar title="Investor" items={items} />
      <div className="flex-1 px-4 py-6 md:px-10 md:py-10">{children}</div>
    </div>
  );
}
