import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";
import { signInAction } from "./actions";

const notices: Record<string, string> = {
  check_email:
    "Check your email to confirm your account, then sign in below. Your selected plan will continue after you sign in.",
  session_required:
    "We could not keep your session after sign-up (try disabling strict tracking prevention, or sign in with the same email and password).",
  password_reset:
    "Your password was updated. Sign in with your email and the new password you chose.",
  database:
    "Supabase Auth succeeded but the app database is not ready yet. Run the SQL in supabase/FULL_SETUP.sql in the Supabase SQL editor, then sign in again.",
  supabase_env:
    "Server is missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local and restart the dev server.",
  supabase_url:
    "NEXT_PUBLIC_SUPABASE_URL is missing or not a valid project URL. Use exactly: https://YOUR_PROJECT_REF.supabase.co",
  database_post_auth: "Run supabase/FULL_SETUP.sql on Supabase, then sign in again."
};

const planLabels: Record<string, string> = {
  verified_founder: "Verified Founder — $39/mo",
  investor_pro: "Investor Pro — $99/mo"
};

function resolveError(code: string | undefined): string | null {
  if (!code) return null;
  if (code === "already_registered") {
    return "You already have an account. Sign in to continue to checkout.";
  }
  try {
    return decodeURIComponent(code);
  } catch {
    return "Could not sign in. Please try again.";
  }
}

type Props = { searchParams: Promise<{ notice?: string; error?: string; plan?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { notice, error: errorCode, plan } = await searchParams;
  const noticeMessage = notice ? (notices[notice] ?? null) : null;
  const errorMessage = resolveError(errorCode);
  const noticeIsSuccess = notice === "password_reset";
  const planLabel = plan ? (planLabels[plan] ?? null) : null;

  return (
    <div
      className="marketing-root min-h-screen bg-canvas text-ink antialiased"
      style={{ colorScheme: "dark" }}
    >
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
          <Card title="Sign in">
            {planLabel ? (
              <div className="mb-5 rounded-xl border border-hairline-strong bg-surface-strong px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                  Selected plan
                </p>
                <p className="mt-1 text-[15px] font-semibold text-ink">{planLabel}</p>
                <p className="mt-1 text-xs text-ink-body">
                  Sign in to continue to checkout for this plan.
                </p>
              </div>
            ) : null}

            {noticeMessage ? (
              <p
                className={
                  noticeIsSuccess
                    ? "mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-body"
                    : "mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-primary"
                }
              >
                {noticeMessage}
              </p>
            ) : null}

            {errorMessage ? (
              <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
                {errorMessage}
              </p>
            ) : null}

            <form action={signInAction} className="space-y-4">
              {/* Pass plan through the sign-in form so it reaches /post-login */}
              {plan ? <input type="hidden" name="plan" value={plan} /> : null}
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Email"
                className="ds-input"
              />
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Password"
                className="ds-input"
              />
              <div className="flex justify-end">
                <Link
                  href="/auth/forgot-password"
                  className="text-[13px] font-medium text-ink-muted underline-offset-2 hover:text-ink-primary"
                >
                  Forgot password?
                </Link>
              </div>
              <button type="submit" className="ds-btn-primary w-full sm:w-auto">
                {planLabel ? "Sign in & go to checkout" : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-[14px] tracking-[0.01em] text-ink-muted">
              No account?{" "}
              <Link
                href={plan ? `/auth/sign-up?plan=${plan}` : "/auth/sign-up"}
                className="font-medium text-ink-primary underline-offset-2 hover:underline"
              >
                Create one
              </Link>
            </p>
          </Card>
        </section>
      </main>
    </div>
  );
}
