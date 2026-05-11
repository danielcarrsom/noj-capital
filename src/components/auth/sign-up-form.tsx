"use client";

import { FormEvent, useState } from "react";

type Props = {
  plan?: string;
  /** Pre-rendered server-side error (HTML) after redirect with submitted=1 */
  bannerErrorHtml?: string | null;
  /** Plain notice after redirect */
  bannerNotice?: string | null;
};

export function SignUpForm({ plan, bannerErrorHtml, bannerNotice }: Props) {
  const [busy, setBusy] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setClientError(null);
    setBusy(true);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = fd.get("email");
    const password = fd.get("password");
    const planField = fd.get("plan");

    // eslint-disable-next-line no-console
    console.log("[sign-up form] submit", {
      planFromProp: plan ?? null,
      planFromForm: planField,
      emailLen: typeof email === "string" ? email.length : 0,
      passwordLen: typeof password === "string" ? password.length : 0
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
        setClientError("Sign-up could not be completed. Please try again or contact support.");
        return;
      }

      setClientError("Unexpected response from the server. Please refresh and try again.");
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("[sign-up form] network error", err);
      setClientError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {bannerNotice ? (
        <p className="mb-4 rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm tracking-[0.01em] text-ink-primary">
          {bannerNotice}
        </p>
      ) : null}

      {bannerErrorHtml ? (
        <p
          className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error"
          dangerouslySetInnerHTML={{ __html: bannerErrorHtml }}
        />
      ) : null}

      {clientError ? (
        <p className="mb-4 rounded-lg border border-semantic-error/25 bg-red-950/20 p-3 text-sm text-semantic-error">
          {clientError}
        </p>
      ) : null}

      <form className="space-y-4" onSubmit={(ev) => void onSubmit(ev)}>
        {plan ? <input type="hidden" name="plan" value={plan} /> : null}
        <input name="email" type="email" required placeholder="Email" className="ds-input" disabled={busy} />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 characters)"
          className="ds-input"
          disabled={busy}
        />
        <button type="submit" className="ds-btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? "Creating account…" : plan ? "Create account & go to checkout" : "Create account"}
        </button>
      </form>
    </>
  );
}
