import { guardDashboard } from "@/lib/authz";
import { AdminHealthView } from "@/components/admin/views/health";

export default async function AdminHealthPage() {
  await guardDashboard({ role: "admin" });
  return <AdminHealthView />;
}
