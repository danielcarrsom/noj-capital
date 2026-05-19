import { createClient } from "@/lib/supabase/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { FounderSummariesView } from "@/components/portal/founder-summaries-view";

export default async function FounderSummariesPage() {
  const { user } = await requirePortalUser("founder");
  const supabase = await createClient();
  const { data: packages } = await supabase
    .from("packages")
    .select("id,status,readiness_score,version,created_at,updated_at,summary")
    .eq("founder_id", user.id)
    .order("updated_at", { ascending: false });

  return <FounderSummariesView packages={packages ?? []} />;
}
