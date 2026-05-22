import { guardDashboard } from "@/lib/authz";
import { MessagesInbox } from "@/components/messages/messages-inbox";

export default async function AdminMessagesPage() {
  const { user } = await guardDashboard({ role: "admin" });
  return (
    <MessagesInbox
      sessionUserId={user.id}
      variant="admin"
      titleKey="portal.messages.adminTitle"
      peerParam="peer"
    />
  );
}
