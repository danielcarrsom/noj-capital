"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useLanguage } from "@/lib/language-context";

type Props = {
  plan?: string;
  submitted?: boolean;
  noticeKey?: string;
  errorCode?: string;
};

export function SignUpForm({ plan, submitted, noticeKey, errorCode }: Props) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState(false);

  const signInHref = plan ? `/auth/sign-in?plan=${encodeURIComponent(plan)}` : "/auth/sign-in";

  const noticeMessage =
    submitted && noticeKey ?
      (() => {
        const key = `auth.signUp.notice.${noticeKey}`;
        const val = t(key);
        return val === key ? null : val;
      })()
    : null;

  function renderServerError() {
    if (!submitted || !errorCode) return null;
    if (errorCode === "already_registered") {
      return (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {t("auth.signUp.error.already_registered")}{" "}
          <Link href={signInHref} className="font-medium underline underline-offset-2">
            {t("auth.signUp.error.signInInstead")}
          </Link>
        </p>
      );
    }
    if (errorCode === "invalid_email") {
      return (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {t("auth.signUp.error.invalid_email")}
        </p>
      );
    }
    if (errorCode === "weak_password") {
      return (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {t("auth.signUp.error.weak_password")}
        </p>
      );
    }
    try {
      const decoded = decodeURIComponent(errorCode);
      return (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {decoded}
        </p>
      );
    } catch {
      return (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {t("auth.signUp.error.generic")}
        </p>
      );
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setClientError(null);
    setTermsError(false);

    if (!termsAccepted) {
      setTermsError(true);
      return;
    }

    setBusy(true);

    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement | null)?.value ?? "";
    const password = (form.elements.namedItem("password") as HTMLInputElement | null)?.value ?? "";
    const planValue =
      plan ?? (form.elements.namedItem("plan") as HTMLInputElement | null)?.value ?? "";

    const fd = new FormData();
    fd.append("email", email);
    fd.append("password", password);
    if (planValue) fd.append("plan", planValue);

    // eslint-disable-next-line no-console
    console.log("[sign-up form] submit", {
      planFromProp: plan ?? null,
      planFromForm: planValue || null,
      emailLen: email.length,
      passwordLen: password.length
    });

    try {
      const res = await fetch("/api/auth/sign-up", {
        method: "POST",
        body: fd,
        credentials: "include"
      });

      if (res.redirected && res.url) {
        window.location.assign(res.url);
        return;
      }

      if (res.ok) {
        window.location.assign(plan ? `/post-login?plan=${encodeURIComponent(plan)}` : "/post-login");
        return;
      }

      if (res.status === 401 || res.status === 403 || res.status >= 500) {
        setClientError(t("auth.signUp.clientError.support"));
        return;
      }

      setClientError(t("auth.signUp.clientError.unexpected"));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("[sign-up form] network error", err);
      setClientError(t("auth.signUp.clientError.network"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {noticeMessage ? (
        <p className="mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-primary">
          {noticeMessage}
        </p>
      ) : null}

      {renderServerError()}

      {clientError ? (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {clientError}
        </p>
      ) : null}

      <form className="space-y-4" onSubmit={(ev) => void onSubmit(ev)}>
        {plan ? <input type="hidden" name="plan" value={plan} /> : null}
        <input name="email" type="email" required placeholder={t("auth.signUp.emailPh")} className="ds-input" disabled={busy} />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder={t("auth.signUp.passwordPh")}
          className="ds-input"
          disabled={busy}
        />
        <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-ink-muted">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => {
              setTermsAccepted(e.target.checked);
              if (e.target.checked) setTermsError(false);
            }}
            disabled={busy}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-hairline-strong bg-surface-strong accent-ink-primary"
          />
          <span>
            {t("auth.signUp.termsPrefix")}{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink-body underline-offset-2 hover:text-ink-primary hover:underline"
            >
              {t("auth.signUp.termsLink")}
            </Link>
          </span>
        </label>
        {termsError ? (
          <p className="-mt-2 text-[13px] text-semantic-error">{t("auth.signUp.termsError")}</p>
        ) : null}
        <button type="submit" className="ds-btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? t("auth.signUp.submitBusy") : plan ? t("auth.signUp.submitCheckout") : t("auth.signUp.submit")}
        </button>
      </form>
    </>
  );
}
