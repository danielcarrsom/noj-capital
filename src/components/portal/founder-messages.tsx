"use client";

import { MessagesInbox } from "@/components/messages/messages-inbox";

export function FounderMessages({ sessionUserId }: { sessionUserId: string }) {
  return (
    <MessagesInbox
      sessionUserId={sessionUserId}
      variant="founder"
      titleKey="founderTabs.messages"
      peerParam="peer"
    />
  );
}
