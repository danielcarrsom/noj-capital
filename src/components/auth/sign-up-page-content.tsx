"use client";

import Link from "next/link";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/language-context";

export function SignUpPageContent({
  submitted,
  notice,
  plan,
  error
}: {
  submitted: boolean;
  notice?: string;
  plan?: string;
  error?: string;
}) {
  const { t } = useLanguage();
  const showFeedback = submitted;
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
        <Card title={t("auth.signUp.title")}>
          {planLabel ? (
            <div className="mb-5 rounded-xl border border-hairline-strong bg-surface-strong px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">{t("auth.signUp.selectedPlan")}</p>
              <p className="mt-1 text-[15px] font-semibold text-ink">{planLabel}</p>
              <p className="mt-1 text-xs text-ink-body">{t("auth.signUp.planAfterCreate")}</p>
            </div>
          ) : (
            <p className="mb-4 text-sm text-ink-body">
              {t("auth.signUp.introBefore")}
              <span className="font-medium text-ink">{t("auth.signUp.introFounder")}</span> {t("auth.signUp.introOr")}{" "}
              <span className="font-medium text-ink">{t("auth.signUp.introInvestor")}</span>
              {t("auth.signUp.introAfter")}
            </p>
          )}

          <SignUpForm
            plan={plan}
            submitted={showFeedback}
            noticeKey={showFeedback ? notice : undefined}
            errorCode={showFeedback ? error : undefined}
          />

          <p className="mt-6 text-[14px] tracking-[0.01em] text-ink-muted">
            {t("auth.signUp.hasAccount")}{" "}
            <Link
              href={plan ? `/auth/sign-in?plan=${encodeURIComponent(plan)}` : "/auth/sign-in"}
              className="font-medium text-ink-primary underline-offset-2 hover:underline"
            >
              {t("auth.signUp.signInLink")}
            </Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
