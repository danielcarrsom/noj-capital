import { guardDashboard } from "@/lib/authz";
import { AdminFinancialView } from "@/components/admin/views/financial";

export default async function AdminFinancialPage() {
  await guardDashboard({ role: "admin" });
  return <AdminFinancialView />;
}
