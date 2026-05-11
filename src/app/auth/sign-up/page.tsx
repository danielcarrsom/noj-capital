import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";

const notices: Record<string, string> = {
  database:
    "Create the database tables first (see supabase/FULL_SETUP.sql and supabase/phase11_plan_tiers_v2.sql in the Supabase SQL editor). If sign-up partially succeeded, check Authentication → Users in Supabase.",
  supabase_env:
    "Server is missing NEXT_PUBLIC_SUPABASE_URL or a public key. Add them to .env.local and restart the dev server.",
  supabase_url:
    "NEXT_PUBLIC_SUPABASE_URL is missing or malformed. Use exactly: https://YOUR_PROJECT_REF.supabase.co — no trailing slash, no quotes, no spaces, and do not paste /auth/v1 or /rest/v1 (only the project URL).",
  service_role:
    "Add SUPABASE_SERVICE_ROLE_KEY to .env.local so the server can create your profile row after sign-up, then try again."
};

const planLabels: Record<string, string> = {
  verified_founder: "Verified Founder — $39/mo",
  investor_pro: "Investor Pro — $99/mo"
};

function resolveErrorHtml(code: string | undefined, plan: string | undefined): string | null {
  if (!code) return null;
  const signInHref = plan ? `/auth/sign-in?plan=${encodeURIComponent(plan)}` : "/auth/sign-in";

  if (code === "already_registered") {
    return `An account with this email already exists. <a href="${signInHref}" class="font-medium underline underline-offset-2">Sign in instead.</a>`;
  }
  if (code === "invalid_email") {
    return "Please enter a valid email address.";
  }
  if (code === "weak_password") {
    return "Password must be at least 8 characters.";
  }
  try {
    return decodeURIComponent(code);
  } catch {
    return "Something went wrong. Please try again.";
  }
}

type Props = {
  searchParams: Promise<{ notice?: string; plan?: string; error?: string; submitted?: string }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  try {
    const { notice, plan, error: errorCode, submitted } = await searchParams;
    const showFeedback = submitted === "1";
    const bannerNotice = showFeedback && notice ? (notices[notice] ?? null) : null;
    const planLabel = plan ? (planLabels[plan] ?? null) : null;
    const bannerErrorHtml = showFeedback ? resolveErrorHtml(errorCode, plan) : null;

    return (
      <div
        className="marketing-root min-h-screen bg-canvas text-ink antialiased"
        style={{ colorScheme: "dark" }}
      >
        <SiteHeader />
        <main>
          <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
            <Card title="Create account">
              {planLabel ? (
                <div className="mb-5 rounded-xl border border-hairline-strong bg-surface-strong px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Selected plan</p>
                  <p className="mt-1 text-[15px] font-semibold text-ink">{planLabel}</p>
                  <p className="mt-1 text-xs text-ink-body">
                    You will be taken to checkout immediately after creating your account.
                  </p>
                </div>
              ) : (
                <p className="mb-4 text-sm text-ink-body">
                  Use your work email and a strong password. Next, choose <span className="font-medium text-ink">Founder</span>{" "}
                  or <span className="font-medium text-ink">Investor</span> to land on your free dashboard.
                </p>
              )}

              <SignUpForm plan={plan} bannerErrorHtml={bannerErrorHtml} bannerNotice={bannerNotice} />

              <p className="mt-6 text-[14px] tracking-[0.01em] text-ink-muted">
                Already have an account?{" "}
                <Link
                  href={plan ? `/auth/sign-in?plan=${encodeURIComponent(plan)}` : "/auth/sign-in"}
                  className="font-medium text-ink-primary underline-offset-2 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </Card>
          </section>
        </main>
      </div>
    );
  } catch {
    return (
      <div
        className="marketing-root min-h-screen bg-canvas text-ink antialiased"
        style={{ colorScheme: "dark" }}
      >
        <SiteHeader />
        <main>
          <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
            <Card title="Create account">
              <p className="text-sm text-ink-body">
                Something went wrong while loading this page. Refresh and try again, or contact support if the problem
                continues.
              </p>
              <p className="mt-6">
                <Link href="/auth/sign-up" className="font-medium text-ink-primary underline-offset-2 hover:underline">
                  Reload sign-up
                </Link>
              </p>
            </Card>
          </section>
        </main>
      </div>
    );
  }
}
