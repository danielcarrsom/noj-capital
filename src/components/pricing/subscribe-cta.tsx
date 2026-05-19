"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import type { SubscriptionCheckoutPlan } from "@/lib/types";

interface Props {
  plan: SubscriptionCheckoutPlan;
  label?: string;
  className?: string;
}

type AuthState = { loggedIn: false } | { loggedIn: true; role: string | null };

export function SubscribeCta({ plan, label, className }: Props) {
  const { t } = useLanguage();
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { method: "GET", credentials: "include" })
      .then(async (r) => {
        if (!r.ok) { setAuth({ loggedIn: false }); return; }
        const json = (await r.json().catch(() => ({}))) as { role?: string | null };
        setAuth({ loggedIn: true, role: json.role ?? null });
      })
      .catch(() => setAuth({ loggedIn: false }));
  }, []);

  const signUpHref = `/auth/sign-up?plan=${plan}`;
  const btnClass = className ?? "ds-btn-primary px-5 text-[14px]";
  const displayLabel = busy ? t("pricing.redirecting") : (label ?? t("pricing.subscribe"));

  async function startCheckout() {
    setBusy(true);
    try {
      const res = await fetch("/api/payments/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan })
      });
      const json = (await res.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        redirectUrl?: string;
      };
      if (json.checkoutUrl) window.location.href = json.checkoutUrl;
      else if (json.redirectUrl) window.location.href = json.redirectUrl;
    } catch {
      // silently fall through
    } finally {
      setBusy(false);
    }
  }

  // Loading — show a plain link as fallback
  if (auth === null) {
    return (
      <Link href={signUpHref} className={btnClass}>
        {label ?? t("pricing.subscribe")}
      </Link>
    );
  }

  // Admin sees an informational badge instead of a pay button
  if (auth.loggedIn && auth.role === "admin") {
    return (
      <span className="inline-flex items-center rounded-full border border-hairline-strong bg-surface-strong px-4 py-2 text-[13px] font-semibold text-ink-muted">
        {t("pricing.adminBadge")}
      </span>
    );
  }

  // Not logged in — go to sign-up with plan pre-selected
  if (!auth.loggedIn) {
    return (
      <Link href={signUpHref} className={btnClass}>
        {label ?? t("pricing.subscribe")}
      </Link>
    );
  }

  // Logged-in non-admin — go directly to Stripe
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void startCheckout()}
      className={btnClass}
    >
      {displayLabel}
    </button>
  );
}
