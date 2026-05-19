import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function InvestorPortalIndex() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const { data: inv } = await supabase
    .from("investor_profiles")
    .select("onboarding_completed_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!inv?.onboarding_completed_at) redirect("/portal/investor/onboarding");
  redirect("/portal/investor/deal-flow");
}
