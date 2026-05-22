import { guardDashboard } from "@/lib/authz";
import { AdminMarketplaceView } from "@/components/admin/views/marketplace";

export default async function AdminMarketplacePage() {
  await guardDashboard({ role: "admin" });
  return <AdminMarketplaceView />;
}
