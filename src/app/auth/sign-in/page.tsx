import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";
import { signInAction } from "./actions";

const notices: Record<string, string> = {
  password_reset:
    "Your password was updated. Sign in with your email and the new password you chose.",
  database:
    "Supabase Auth succeeded but the app database is not ready yet. Run the SQL in supabase/FULL_SETUP.sql in the Supabase SQL editor, then sign in again.",
  supabase_env:
    "Server is missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local and restart the dev server.",
  supabase_url:
    "NEXT_PUBLIC_SUPABASE_URL is missing or not a valid project URL. Use exactly: https://YOUR_PROJECT_REF.supabase.co — no trailing slash, no quotes, no spaces, and do not paste /auth/v1 or /rest/v1 (only the host). For local scripts you may set SUPABASE_URL, but the browser still needs NEXT_PUBLIC_SUPABASE_URL.",
  database_post_auth: "Run supabase/FULL_SETUP.sql in Supabase, then sign in again."
};

type Props = { searchParams: Promise<{ notice?: string; error?: string }> };

function safeDecode(param: string | undefined, max = 400): string | null {
  if (!param) return null;
  try {
    const s = decodeURIComponent(param);
    return s.length > max ? `${s.slice(0, max)}…` : s;
  } catch {
    return null;
  }
}

export default async function SignInPage({ searchParams }: Props) {
  const { notice, error } = await searchParams;
  const noticeMessage = notice ? notices[notice] ?? null : null;
  const errorMessage = safeDecode(error);
  const noticeIsSuccess = notice === "password_reset";

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-xl px-6 py-16">
        <Card title="Login">
          {noticeMessage ? (
            <p
              className={
                noticeIsSuccess
                  ? "mb-4 rounded border border-zinc-600 bg-zinc-950 p-3 text-sm text-zinc-100"
                  : "mb-4 rounded border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-100"
              }
            >
              {noticeMessage}
            </p>
          ) : null}
          {errorMessage ? (
            <p className="mb-4 rounded border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-100">{errorMessage}</p>
          ) : null}
          <form action={signInAction} className="space-y-4">
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Email"
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            />
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Password"
              className="w-full rounded border border-zinc-700 bg-transparent p-2"
            />
            <div className="flex justify-end">
              <Link
                href="/auth/forgot-password"
                className="text-sm text-zinc-400 underline underline-offset-2 hover:text-white"
              >
                Forgot password?
              </Link>
            </div>
            <button type="submit" className="rounded bg-white px-4 py-2 text-black">
              Sign In
            </button>
          </form>
          <p className="mt-4 text-sm text-zinc-400">
            No account? <Link href="/auth/sign-up">Create one</Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
