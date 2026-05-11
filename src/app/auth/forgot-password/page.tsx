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
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
          <Card title="Forgot password">
            {noticeMessage ? (
              <p className="mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-primary">
                {noticeMessage}
              </p>
            ) : null}
            {sentOk ? (
              <p className="mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-body">
                If an account exists for that email, we sent a link to reset your password. Check your inbox and spam
                folder.
              </p>
            ) : null}
            {errorMessage ? (
              <p className="mb-4 rounded-lg border border-semantic-error/35 bg-red-950/35 p-3 text-sm text-semantic-error">
                {errorMessage}
              </p>
            ) : null}
            {!sentOk ? (
              <form action={requestPasswordResetAction} className="space-y-4">
                <input name="email" type="email" required autoComplete="email" placeholder="Email" className="ds-input" />
                <button type="submit" className="ds-btn-primary">
                  Send reset link
                </button>
              </form>
            ) : (
              <p className="text-[14px] tracking-[0.01em] text-ink-muted">
                Didn&apos;t get it?{" "}
                <Link href="/auth/forgot-password" className="font-medium text-ink-primary underline-offset-2 hover:underline">
                  Try again
                </Link>
              </p>
            )}
            <p className="mt-6 text-[14px] tracking-[0.01em] text-ink-muted">
              <Link href="/auth/sign-in" className="font-medium text-ink-primary underline-offset-2 hover:underline">
                Back to sign in
              </Link>
            </p>
          </Card>
        </section>
      </main>
    </div>
  );
}
