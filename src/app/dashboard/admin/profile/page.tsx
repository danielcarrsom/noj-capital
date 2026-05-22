import { guardDashboard } from "@/lib/authz";
import { AdminProfileView } from "@/components/admin/views/profile";

export default async function AdminProfilePage() {
  await guardDashboard({ role: "admin" });
  return <AdminProfileView />;
}
