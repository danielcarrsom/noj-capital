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
    <main className="min-h-screen bg-canvas font-sans text-ink antialiased" style={{ colorScheme: "dark" }}>
      <header className="border-b border-hairline bg-canvas px-6 py-4">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <span className="text-sm font-semibold tracking-tight text-ink-primary">NOJ Admin</span>
          <Link href="/" className="text-sm text-ink-muted no-underline hover:text-ink-primary">
            Back to site
          </Link>
        </div>
      </header>
      <section className="mx-auto max-w-xl px-6 py-16">
        <h1 className="font-display text-3xl tracking-tight text-ink">Admin sign in</h1>
        <p className="mt-2 text-sm tracking-[0.01em] text-ink-body">
          Authenticate with Supabase Auth using the admin account email from the server environment.
        </p>
        {!hasSupabaseEnv ? (
          <p className="mt-6 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm text-ink-primary">
            Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the dev server.
          </p>
        ) : null}
        <div className="mt-8 rounded-2xl border border-hairline bg-surface-card p-6 shadow-card">
          <AdminLoginForm adminEmail={adminEmail} configured={configured && hasSupabaseEnv} />
        </div>
      </section>
    </main>
  );
}
