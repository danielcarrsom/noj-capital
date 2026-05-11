import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

type PortalRole = Extract<UserRole, "founder" | "investor">;

export async function requirePortalUser(expectedRole?: PortalRole) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/auth/sign-in?notice=supabase_env");
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role,plan_tier")
    .eq("id", user.id)
    .maybeSingle();

  if (isMissingDatabaseObjectError(error) || !profile) {
    redirect("/auth/sign-in?notice=database");
  }

  if (!profile.role) {
    redirect("/post-login");
  }

  // Admin bypasses role checks — grant full access on any portal.
  if (profile.role === "admin") {
    // Give admin all paid features by defaulting their effective tier.
    const effectiveTier: PlanTier = expectedRole === "investor" ? "investor_pro" : "verified_founder";
    return {
      user,
      profile: { role: "admin" as UserRole, plan_tier: effectiveTier }
    };
  }

  if (expectedRole && profile.role !== expectedRole) {
    redirect(profile.role === "investor" ? "/portal/investor" : "/portal/founder/package");
  }

  const role = profile.role as PortalRole;
  const planTier =
    coercePlanTier(profile.plan_tier as string, role) ?? (role === "investor" ? "free_investor" : "free_founder");

  return {
    user,
    profile: { role: role as UserRole, plan_tier: planTier }
  };
}
