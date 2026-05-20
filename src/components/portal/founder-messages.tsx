"use client";

import { MessagesInbox } from "@/components/messages/messages-inbox";

export function FounderMessages({ userId }: { userId: string }) {
  return (
    <MessagesInbox
      userId={userId}
      variant="founder"
      titleKey="founderTabs.messages"
      peerParam="peer"
      profileHref="/portal/founder/marketplace"
    />
  );
}
