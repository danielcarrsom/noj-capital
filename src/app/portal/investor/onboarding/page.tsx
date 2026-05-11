import { redirect } from "next/navigation";
import { InvestorOnboardingForm } from "@/components/portal/investor-onboarding-form";
import { createClient } from "@/lib/supabase/server";

export default async function InvestorOnboardingPage() {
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

  if (inv?.onboarding_completed_at) redirect("/portal/investor/deals");

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-canvas px-4 py-12 md:py-16">
      <InvestorOnboardingForm accountEmail={user.email ?? ""} />
    </div>
  );
}
