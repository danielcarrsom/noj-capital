import { guardDashboard } from "@/lib/authz";
import { AdminAuditView } from "@/components/admin/views/audit";

export default async function AdminAuditPage() {
  await guardDashboard({ role: "admin" });
  return <AdminAuditView />;
}
