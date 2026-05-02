import type { ReactNode } from "react";
import { FounderTabNav } from "@/components/portal/founder-tab-nav";
import { PortalSidebar } from "@/components/portal/portal-sidebar";
import { requirePortalUser } from "@/lib/portal-auth";

const side = [
  { href: "/portal/founder/package", label: "Workspace" },
  { href: "/portal/founder/profile", label: "Profile" },
  { href: "/portal/founder/summaries", label: "Summaries" },
  { href: "/portal/founder/marketplace", label: "Marketplace" },
  { href: "/post-login", label: "Switch path" }
];

export default async function FounderPortalLayout({ children }: { children: ReactNode }) {
  await requirePortalUser("founder");
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <PortalSidebar title="Entrepreneur" items={side} />
      <div className="flex-1 px-4 py-6 md:px-10 md:py-10">
        <FounderTabNav />
        {children}
      </div>
    </div>
  );
}
