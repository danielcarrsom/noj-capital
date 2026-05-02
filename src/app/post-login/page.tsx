import { redirect } from "next/navigation";
import { PostLoginClient } from "./post-login-client";
import { dashboardPathForRole } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

export default async function PostLoginPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();

  if (isMissingDatabaseObjectError(error)) {
    redirect("/auth/sign-in?notice=database");
  }

  if (!profile) {
    return <PostLoginClient />;
  }

  const path = dashboardPathForRole(profile.role as "founder" | "investor" | "admin");
  if (path) {
    redirect(path);
  }

  return <PostLoginClient />;
}
