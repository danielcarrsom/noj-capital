import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function PortalIndexPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!profile) redirect("/auth/sign-in");
  if (profile.role === "admin") redirect("/dashboard/admin");
  if (profile.role === "investor") redirect("/portal/investor");
  redirect("/portal/founder/package");
}
