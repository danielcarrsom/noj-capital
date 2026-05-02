import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";

const notices: Record<string, string> = {
  database:
    "Create the database tables first (see supabase/FULL_SETUP.sql in the Supabase SQL editor). If sign-up partially succeeded, check Authentication → Users in Supabase.",
  supabase_env:
    "Server is missing NEXT_PUBLIC_SUPABASE_URL or a public key (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY). Add them to .env.local and restart the dev server.",
  service_role:
    "Add SUPABASE_SERVICE_ROLE_KEY to .env.local so the server can create your profiles row after sign-up, then try again."
};

type Props = { searchParams: Promise<{ notice?: string }> };

export default async function SignUpPage({ searchParams }: Props) {
  const { notice } = await searchParams;
  const message = notice ? notices[notice] ?? null : null;

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-xl px-6 py-16">
        <Card title="Create Account">
          {message ? (
            <p className="mb-4 rounded border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-100">
              {message}
            </p>
          ) : null}
          <form className="space-y-4" action="/api/auth/sign-up" method="post">
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            />
            <input
              name="password"
              type="password"
              required
              placeholder="Password"
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            />
            <select
              name="role"
              required
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            >
              <option value="founder">Entrepreneur / Founder</option>
              <option value="investor">Investor</option>
            </select>
            <button className="rounded bg-white px-4 py-2 text-black">Create Account</button>
          </form>
          <p className="mt-4 text-sm text-zinc-400">
            Already have an account? <Link href="/auth/sign-in">Sign in</Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
