import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { dashboardPathForRole } from "@/lib/auth-redirect";
import { SiteHeaderClient } from "@/components/layout/site-header-client";

/** Public shell — async auth inside Suspense; labels via client context. */
export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderClient user={null} dashHref={null} />}>
      <SiteHeaderAuth />
    </Suspense>
  );
}

async function SiteHeaderAuth() {
  let user: { id: string; email?: string | null } | null = null;
  let dashHref: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user: u }
    } = await supabase.auth.getUser();
    if (u) {
      user = { id: u.id, email: u.email };
      const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", u.id).maybeSingle();
      if (!error && profile?.role) {
        dashHref = dashboardPathForRole(profile.role as "founder" | "investor" | "admin");
      }
    }
  } catch {
    user = null;
    dashHref = null;
  }

  return <SiteHeaderClient user={user} dashHref={dashHref} />;
}
