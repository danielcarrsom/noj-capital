import { guardDashboard } from "@/lib/authz";
import { AdminConsole } from "@/components/admin/admin-console";

export default async function AdminDashboardPage() {
  await guardDashboard({ role: "admin" });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Admin Console</h1>
      <p className="text-zinc-300">
        Review documents, moderate package statuses, manage FINPREP content, and control
        user role/plan access.
      </p>
      <AdminConsole />
    </div>
  );
}
