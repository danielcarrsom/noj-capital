import { guardDashboard } from "@/lib/authz";
import { AdminOverviewView } from "@/components/admin/views/overview";

export default async function AdminOverviewPage() {
  await guardDashboard({ role: "admin" });
  return <AdminOverviewView />;
}
