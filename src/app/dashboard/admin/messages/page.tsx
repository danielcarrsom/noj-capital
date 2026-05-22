import { guardDashboard } from "@/lib/authz";
import { AdminMessagesView } from "@/components/admin/views/messages";

export default async function AdminMessagesPage() {
  const { user } = await guardDashboard({ role: "admin" });
  return <AdminMessagesView adminUserId={user.id} />;
}
