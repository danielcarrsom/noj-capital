import { guardDashboard } from "@/lib/authz";
import { AdminAnalyticsView } from "@/components/admin/views/analytics";

export default async function AdminAnalyticsPage() {
  await guardDashboard({ role: "admin" });
  return <AdminAnalyticsView />;
}
