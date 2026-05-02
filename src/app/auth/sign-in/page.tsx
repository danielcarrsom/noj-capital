import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";

const notices: Record<string, string> = {
  database:
    "Supabase Auth succeeded but the app database is not ready yet. Run the SQL in supabase/FULL_SETUP.sql in the Supabase SQL editor, then sign in again.",
  supabase_env:
    "Server is missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local and restart the dev server.",
  database_post_auth: "Run supabase/FULL_SETUP.sql in Supabase, then sign in again."
};

type Props = { searchParams: Promise<{ notice?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { notice } = await searchParams;
  const message = notice ? notices[notice] ?? null : null;

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-xl px-6 py-16">
        <Card title="Login">
          {message ? (
            <p className="mb-4 rounded border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-100">
              {message}
            </p>
          ) : null}
          <form className="space-y-4" action="/api/auth/sign-in" method="post">
            <input
              name="email"
              type="email"
              placeholder="Email"
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            />
            <button className="rounded bg-white px-4 py-2 text-black">Sign In</button>
          </form>
          <p className="mt-4 text-sm text-zinc-400">
            No account? <Link href="/auth/sign-up">Create one</Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
