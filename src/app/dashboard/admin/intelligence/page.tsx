import { guardDashboard } from "@/lib/authz";
import { AdminIntelligenceView } from "@/components/admin/views/intelligence";

export default async function AdminIntelligencePage() {
  await guardDashboard({ role: "admin" });
  return <AdminIntelligenceView />;
}
