"use client";

import { MessagesInbox } from "@/components/messages/messages-inbox";

export function InvestorMessagesView({ sessionUserId }: { sessionUserId: string }) {
  return (
    <MessagesInbox
      sessionUserId={sessionUserId}
      variant="investor"
      titleKey="portal.investor.nav.messages"
      peerParam="founder"
    />
  );
}
