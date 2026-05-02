import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

export default async function AdminLoginPage() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim() ?? "";
  const configured = Boolean(adminEmail);
  const hasSupabaseEnv = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );

  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .maybeSingle();
      if (!isMissingDatabaseObjectError(profileError) && profile?.role === "admin") {
        redirect("/dashboard/admin");
      }
    }
  } catch {
    /* missing env or network — still render login so the route never 500s */
  }

  return (
    <main className="min-h-screen bg-surface text-ink">
      <header className="border-b border-zinc-900 px-6 py-4">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <span className="text-sm font-semibold tracking-tight">NOJ Admin</span>
          <Link href="/" className="text-sm text-muted hover:text-ink">
            Back to site
          </Link>
        </div>
      </header>
      <section className="mx-auto max-w-xl px-6 py-16">
        <h1 className="text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Authenticate with Supabase Auth using the admin account email from the server environment.
        </p>
        {!hasSupabaseEnv ? (
          <p className="mt-6 rounded border border-amber-900/60 bg-amber-950/30 p-3 text-sm text-amber-100">
            Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the dev
            server.
          </p>
        ) : null}
        <div className="mt-8 rounded-xl border border-zinc-800 bg-soft p-6">
          <AdminLoginForm adminEmail={adminEmail} configured={configured && hasSupabaseEnv} />
        </div>
      </section>
    </main>
  );
}
