import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { PlanTier, UserRole } from "@/lib/types";

interface GuardOptions {
  role?: UserRole;
  minPlan?: Exclude<PlanTier, "free">;
}

const planRank: Record<PlanTier, number> = {
  free: 0,
  investor_ready: 1,
  growth: 2
};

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
  if (!profile) redirect("/auth/sign-in");
  if (options.role && profile.role !== options.role) redirect("/dashboard");

  if (options.minPlan) {
    const hasPlan = planRank[profile.plan_tier as PlanTier] >= planRank[options.minPlan];
    if (!hasPlan) redirect("/pricing");
  }

  return { user: authData.user, profile };
}
