import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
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

  if (profile.role === "admin") {
    redirect("/dashboard/admin");
  }

  if (expectedRole && profile.role !== expectedRole) {
    redirect(profile.role === "investor" ? "/portal/investor" : "/portal/founder/package");
  }

  return {
    user,
    profile: profile as { role: UserRole; plan_tier: PlanTier }
  };
}
