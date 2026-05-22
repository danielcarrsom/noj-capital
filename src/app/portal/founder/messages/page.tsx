import { Suspense } from "react";
import { FounderMessages } from "@/components/portal/founder-messages";
import { requirePortalUser } from "@/lib/portal-auth";

export default async function FounderMessagesPage() {
  const { user } = await requirePortalUser("founder");
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Loading…</p>}>
      <FounderMessages sessionUserId={user.id} />
    </Suspense>
  );
}
