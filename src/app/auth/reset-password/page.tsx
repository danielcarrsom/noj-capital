import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";
import { ResetPasswordForm } from "./reset-password-form";

export default function ResetPasswordPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "light" }}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
          <Card title="Set new password">
            <p className="mb-4 text-[14px] leading-relaxed tracking-[0.01em] text-ink-body">
              Choose a strong password. After updating you&apos;ll sign in with it on the next screen.
            </p>
            <Suspense fallback={<p className="text-sm text-ink-muted">Loading reset form…</p>}>
              <ResetPasswordForm />
            </Suspense>
            <p className="mt-6 text-[14px] text-ink-muted">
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
