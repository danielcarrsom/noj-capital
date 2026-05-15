import type { ReactNode } from "react";
import { NojAssistant } from "@/components/portal/noj-assistant";
import { requirePortalUser } from "@/lib/portal-auth";
import { createClient } from "@/lib/supabase/server";

export default async function InvestorPortalLayout({ children }: { children: ReactNode }) {
  const { user, profile } = await requirePortalUser("investor");

  let nojAssistant: ReactNode = null;
  try {
    const supabase = await createClient();
    const { data: ip } = await supabase
      .from("investor_profiles")
      .select("full_name")
      .eq("user_id", user.id)
      .maybeSingle();

    const userName =
      ip?.full_name && ip.full_name.trim().length > 0
        ? ip.full_name.trim()
        : (user.email?.split("@")[0] ?? "User");

    nojAssistant = (
      <NojAssistant
        side="investor"
        userRole={profile.role}
        userName={userName}
        companyName={null}
        planTier={profile.plan_tier}
      />
    );
  } catch {
    /* Assistant is optional — never block the portal shell */
  }

  return (
    <>
      {children}
      {nojAssistant}
    </>
  );
}
