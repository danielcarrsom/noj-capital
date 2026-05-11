import { redirect } from "next/navigation";
import { PostLoginClient } from "./post-login-client";
import { completeRoleAndStripeCheckout, isPaidCheckoutPlan } from "@/lib/auth-paid-checkout";
import { dashboardPathForRole } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

type Props = { searchParams: Promise<{ plan?: string }> };

export default async function PostLoginPage({ searchParams }: Props) {
  const { plan } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    const qs = new URLSearchParams();
    qs.set("notice", "session_required");
    if (plan) qs.set("plan", plan);
    redirect(`/auth/sign-in?${qs.toString()}`);
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (isMissingDatabaseObjectError(error)) {
    redirect("/auth/sign-in?notice=database");
  }

  // Paid SKU from pricing / sign-up: set role + send to Stripe in one step (no role picker flash).
  if (!profile?.role && isPaidCheckoutPlan(plan)) {
    const result = await completeRoleAndStripeCheckout(supabase, user, plan);
    if (result.ok) {
      redirect(result.checkoutUrl);
    }
    if (result.phase === "stripe") {
      redirect(`${result.next}?checkout=error`);
    }
    return <PostLoginClient plan={plan} initialError={result.message} />;
  }

  if (!profile || !profile.role) {
    return <PostLoginClient plan={plan} />;
  }

  const path = dashboardPathForRole(profile.role as "founder" | "investor" | "admin");
  if (path) {
    redirect(path);
  }

  return <PostLoginClient plan={plan} />;
}
