"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PostLoginClient({
  plan,
  initialError
}: {
  plan?: string;
  /** Shown when server-side paid checkout could not start (e.g. profile insert failed). */
  initialError?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "founder" | "investor">(null);
  const [err, setErr] = useState<string | null>(initialError ?? null);

  async function choose(path: "founder" | "investor") {
    setErr(null);
    setBusy(path);
    try {
      const res = await fetch("/api/auth/choose-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, plan })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Request failed");
      if (json.checkoutUrl) {
        window.location.href = json.checkoutUrl;
        return;
      }
      router.push(json.next ?? (path === "founder" ? "/portal/founder/package" : "/portal/investor"));
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
      setBusy(null);
    }
  }

  return (
    <div className="marketing-root mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Step 2 of 2</p>
      <h1 className="font-display mt-4 text-display-lg text-ink md:text-[2.75rem]">Founder or investor?</h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed tracking-[0.01em] text-ink-body">
        {plan
          ? "Choose your role to complete setup. You will be taken to Stripe checkout immediately after."
          : "You have already created your account. Choose how you will use NOJ Capital — you can refine details later in your dashboard."}
      </p>
      {err ? (
        <p className="mt-6 rounded-lg border border-semantic-error/25 bg-red-950/35 px-3 py-2 text-sm text-semantic-error">
          {err}
        </p>
      ) : null}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void choose("founder")}
          className="group rounded-2xl border border-hairline bg-surface-card p-8 text-left shadow-card transition hover:border-hairline-strong disabled:opacity-50"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Founder</span>
          <h2 className="font-display mt-3 text-2xl tracking-tight text-ink">Raise with a verified package</h2>
          <p className="mt-3 text-sm leading-relaxed tracking-[0.01em] text-ink-body">
            {plan === "verified_founder"
              ? "You selected Verified Founder ($39/mo). You will be taken to Stripe checkout right after this step."
              : "Free Founder dashboard with checklist, uploads, and FINPREP. Upgrade anytime to Verified Founder ($39/mo) for NOJ Score, verification, and marketplace distribution."}
          </p>
          <span className="mt-6 inline-block text-[15px] font-semibold text-ink-primary">
            {busy === "founder" ? "Opening…" : "Continue →"}
          </span>
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void choose("investor")}
          className="group rounded-2xl border border-hairline bg-surface-card p-8 text-left shadow-card transition hover:border-hairline-strong disabled:opacity-50"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Investor</span>
          <h2 className="font-display mt-3 text-2xl tracking-tight text-ink">Source with discipline</h2>
          <p className="mt-3 text-sm leading-relaxed tracking-[0.01em] text-ink-body">
            {plan === "investor_pro"
              ? "You selected Investor Pro ($99/mo). You will be taken to Stripe checkout right after this step."
              : "Free Investor dashboard with preferences, limited founder browsing, and read-only deal flow. Upgrade to Investor Pro ($99/mo) for advanced filters, AI summaries, messaging, and analytics."}
          </p>
          <span className="mt-6 inline-block text-[15px] font-semibold text-ink-primary">
            {busy === "investor" ? "Opening…" : "Continue →"}
          </span>
        </button>
      </div>
    </div>
  );
}
