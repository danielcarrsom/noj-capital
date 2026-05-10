import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";
import { requestPasswordResetAction } from "./actions";

const notices: Record<string, string> = {
  supabase_env:
    "Server is missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local and restart the dev server.",
  supabase_url:
    "NEXT_PUBLIC_SUPABASE_URL is missing or not a valid project URL. Use exactly: https://YOUR_PROJECT_REF.supabase.co — no trailing slash. In Supabase → Authentication → URL Configuration, add your app’s /auth/callback URL under Redirect URLs (required for password reset emails)."
};

function safeDecode(param: string | undefined, max = 400): string | null {
  if (!param) return null;
  try {
    const s = decodeURIComponent(param);
    return s.length > max ? `${s.slice(0, max)}…` : s;
  } catch {
    return null;
  }
}

type Props = {
  searchParams: Promise<{ notice?: string; error?: string; sent?: string }>;
};

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const { notice, error, sent } = await searchParams;
  const noticeMessage = notice ? notices[notice] ?? null : null;
  const errorMessage = safeDecode(error);
  const sentOk = sent === "1";

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-xl px-6 py-16">
        <Card title="Forgot password">
          {noticeMessage ? (
            <p className="mb-4 rounded border border-amber-900/50 bg-amber-950/30 p-3 text-sm text-amber-100">
              {noticeMessage}
            </p>
          ) : null}
          {sentOk ? (
            <p className="mb-4 rounded border border-zinc-600 bg-zinc-950 p-3 text-sm text-zinc-100">
              If an account exists for that email, we sent a link to reset your password. Check your inbox and spam
              folder.
            </p>
          ) : null}
          {errorMessage ? (
            <p className="mb-4 rounded border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-100">{errorMessage}</p>
          ) : null}
          {!sentOk ? (
            <form action={requestPasswordResetAction} className="space-y-4">
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Email"
                className="w-full rounded border border-zinc-700 bg-transparent p-2 text-white placeholder:text-zinc-500"
              />
              <button type="submit" className="rounded bg-white px-4 py-2 text-black">
                Send reset link
              </button>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              Didn&apos;t get it?{" "}
              <Link href="/auth/forgot-password" className="text-white underline underline-offset-2">
                Try again
              </Link>
            </p>
          )}
          <p className="mt-4 text-sm text-zinc-400">
            <Link href="/auth/sign-in" className="text-white underline underline-offset-2">
              Back to sign in
            </Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
