import { Suspense } from "react";
import { InvestorMessagesView } from "@/components/investor/investor-messages-view";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function InvestorMessagesPage() {
  const { user } = await requirePortalUser("investor");
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Loading…</p>}>
      <InvestorMessagesView sessionUserId={user.id} />
    </Suspense>
  );
}
