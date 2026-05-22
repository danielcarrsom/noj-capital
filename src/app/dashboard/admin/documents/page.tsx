import { guardDashboard } from "@/lib/authz";
import { AdminDocumentsView } from "@/components/admin/views/documents";

export default async function AdminDocumentsPage() {
  await guardDashboard({ role: "admin" });
  return <AdminDocumentsView />;
}
