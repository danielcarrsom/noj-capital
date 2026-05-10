import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";
import { ResetPasswordForm } from "./reset-password-form";

export default function ResetPasswordPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-xl px-6 py-16">
        <Card title="Set new password">
          <p className="mb-4 text-sm text-zinc-400">
            Choose a strong password. After updating you&apos;ll sign in with it on the next screen.
          </p>
          <Suspense
            fallback={<p className="text-sm text-zinc-400">Loading reset form…</p>}
          >
            <ResetPasswordForm />
          </Suspense>
          <p className="mt-6 text-sm text-zinc-400">
            <Link href="/auth/sign-in" className="text-white underline underline-offset-2">
              Back to sign in
            </Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
