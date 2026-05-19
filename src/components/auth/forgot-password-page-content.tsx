"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/language-context";
import { requestPasswordResetAction } from "@/app/auth/forgot-password/actions";

export function ForgotPasswordPageContent({
  notice,
  error,
  sent
}: {
  notice?: string;
  error?: string;
  sent?: string;
}) {
  const { t } = useLanguage();
  const sentOk = sent === "1";

  const noticeMessage =
    notice ?
      (() => {
        const key = `auth.forgot.notice.${notice}`;
        const val = t(key);
        return val === key ? null : val;
      })()
    : null;

  const errorMessage =
    error ?
      (() => {
        try {
          const s = decodeURIComponent(error);
          return s.length > 400 ? `${s.slice(0, 400)}…` : s;
        } catch {
          return null;
        }
      })()
    : null;

  return (
    <main>
      <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
        <Card title={t("auth.forgot.title")}>
          {noticeMessage ? (
            <p className="mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-primary">
              {noticeMessage}
            </p>
          ) : null}
          {sentOk ? (
            <p className="mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-body">
              {t("auth.forgot.sent")}
            </p>
          ) : null}
          {errorMessage ? (
            <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-50 p-3 text-sm text-semantic-error">
              {errorMessage}
            </p>
          ) : null}
          {!sentOk ? (
            <form action={requestPasswordResetAction} className="space-y-4">
              <input name="email" type="email" required autoComplete="email" placeholder={t("auth.forgot.emailPh")} className="ds-input" />
              <button type="submit" className="ds-btn-primary">
                {t("auth.forgot.submit")}
              </button>
            </form>
          ) : (
            <p className="text-[14px] tracking-[0.01em] text-ink-muted">
              {t("auth.forgot.retry")}{" "}
              <Link href="/auth/forgot-password" className="font-medium text-ink-primary underline-offset-2 hover:underline">
                {t("auth.forgot.tryAgain")}
              </Link>
            </p>
          )}
          <p className="mt-6 text-[14px] tracking-[0.01em] text-ink-muted">
            <Link href="/auth/sign-in" className="font-medium text-ink-primary underline-offset-2 hover:underline">
              {t("auth.forgot.back")}
            </Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
