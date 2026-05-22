import type { ReactNode } from "react";
import { guardDashboard } from "@/lib/authz";
import { createClient } from "@/lib/supabase/server";
import { AdminAssistant } from "@/components/admin/admin-assistant";
import { AdminShell } from "@/components/admin/shell";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = await guardDashboard({ role: "admin" });
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("admin_display_name")
    .eq("id", user.id)
    .maybeSingle();

  const { data: fp } = await supabase
    .from("founder_profiles")
    .select("full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  const userName =
    profile?.admin_display_name?.trim() ||
    fp?.full_name?.trim() ||
    user.email?.split("@")[0] ||
    "Admin";

  return (
    <AdminShell>
      {children}
      <AdminAssistant userName={userName} />
    </AdminShell>
  );
}
