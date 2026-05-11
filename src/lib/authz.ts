import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { coercePlanTier, minPlanAppliesToRole, tierMeetsMinimum } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

interface GuardOptions {
  role?: UserRole;
  /** Minimum paid tier for the current `profile.role` ladder (founder vs investor). */
  minPlan?: PlanTier;
}

export async function guardDashboard(options: GuardOptions = {}) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/auth/sign-in?notice=supabase_env");
  }

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) redirect("/auth/sign-in");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role,plan_tier")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (isMissingDatabaseObjectError(profileError)) {
    redirect("/auth/sign-in?notice=database");
  }
  if (!profile?.role) redirect("/post-login");
  if (options.role && profile.role !== options.role) redirect("/dashboard");

  const role = profile.role as UserRole;
  const plan = coercePlanTier(profile.plan_tier as string, role);

  if (options.minPlan && role !== "admin" && minPlanAppliesToRole(role, options.minPlan)) {
    if (!plan || !tierMeetsMinimum(role, plan, options.minPlan)) {
      redirect("/pricing");
    }
  }

  return { user: authData.user, profile: { ...profile, plan_tier: plan } as { role: UserRole; plan_tier: PlanTier } };
}
