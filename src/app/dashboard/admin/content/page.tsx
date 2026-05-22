import { guardDashboard } from "@/lib/authz";
import { AdminContentView } from "@/components/admin/views/content";

export default async function AdminContentPage() {
  await guardDashboard({ role: "admin" });
  return <AdminContentView />;
}
