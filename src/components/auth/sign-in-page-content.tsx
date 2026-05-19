"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/language-context";
import { signInAction } from "@/app/auth/sign-in/actions";

function resolveError(code: string | undefined, t: (k: string) => string): string | null {
  if (!code) return null;
  if (code === "already_registered") return t("auth.signIn.error.already_registered");
  try {
    return decodeURIComponent(code);
  } catch {
    return t("auth.signIn.error.generic");
  }
}

export function SignInPageContent({
  notice,
  errorCode,
  plan
}: {
  notice?: string;
  errorCode?: string;
  plan?: string;
}) {
  const { t } = useLanguage();

  const noticeMessage =
    notice ?
      (() => {
        const key = `auth.signIn.notice.${notice}`;
        const val = t(key);
        return val === key ? null : val;
      })()
    : null;

  const errorMessage = resolveError(errorCode, t);
  const noticeIsSuccess = notice === "password_reset";
  const planLabel =
    plan ?
      (() => {
        const key = `auth.plan.${plan}`;
        const val = t(key);
        return val === key ? null : val;
      })()
    : null;

  return (
    <main>
      <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
        <Card title={t("auth.signIn.title")}>
          {planLabel ? (
            <div className="mb-5 rounded-xl border border-hairline-strong bg-surface-strong px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">{t("auth.signIn.selectedPlan")}</p>
              <p className="mt-1 text-[15px] font-semibold text-ink">{planLabel}</p>
              <p className="mt-1 text-xs text-ink-body">{t("auth.signIn.planCheckoutHint")}</p>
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
            {plan ? <input type="hidden" name="plan" value={plan} /> : null}
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={t("auth.signIn.emailPh")}
              className="ds-input"
            />
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder={t("auth.signIn.passwordPh")}
              className="ds-input"
            />
            <div className="flex justify-end">
              <Link
                href="/auth/forgot-password"
                className="text-[13px] font-medium text-ink-muted underline-offset-2 hover:text-ink-primary"
              >
                {t("auth.signIn.forgot")}
              </Link>
            </div>
            <button type="submit" className="ds-btn-primary w-full sm:w-auto">
              {planLabel ? t("auth.signIn.submitCheckout") : t("auth.signIn.submit")}
            </button>
          </form>

          <p className="mt-6 text-[14px] tracking-[0.01em] text-ink-muted">
            {t("auth.signIn.noAccount")}{" "}
            <Link
              href={plan ? `/auth/sign-up?plan=${plan}` : "/auth/sign-up"}
              className="font-medium text-ink-primary underline-offset-2 hover:underline"
            >
              {t("auth.signIn.createOne")}
            </Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
