"use client";

import { MessagesInbox } from "@/components/messages/messages-inbox";

export function InvestorMessagesView({ userId }: { userId: string }) {
  return (
    <MessagesInbox
      userId={userId}
      variant="investor"
      titleKey="portal.investor.nav.messages"
      peerParam="founder"
    />
  );
}
