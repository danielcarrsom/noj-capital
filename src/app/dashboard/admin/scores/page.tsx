import { guardDashboard } from "@/lib/authz";
import { AdminScoresView } from "@/components/admin/views/scores";

export default async function AdminScoresPage() {
  await guardDashboard({ role: "admin" });
  return <AdminScoresView />;
}
