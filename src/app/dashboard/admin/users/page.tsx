import { guardDashboard } from "@/lib/authz";
import { AdminUsersView } from "@/components/admin/views/users";

export default async function AdminUsersPage() {
  await guardDashboard({ role: "admin" });
  return <AdminUsersView />;
}
