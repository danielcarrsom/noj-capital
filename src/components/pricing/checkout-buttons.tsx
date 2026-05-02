"use client";

import { useState } from "react";

export function CheckoutButtons() {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function start(plan: "investor_ready" | "growth") {
    setBusy(plan);
    setMsg(null);
    try {
      const res = await fetch("/api/payments/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error ?? "Checkout failed");
        setBusy(null);
        return;
      }
      if (json.checkoutUrl) {
        window.location.href = json.checkoutUrl as string;
        return;
      }
      setMsg("No checkout URL returned.");
    } catch {
      setMsg("Network error");
    }
    setBusy(null);
  }

  return (
    <div className="mt-8 space-y-3">
      {msg ? <p className="text-sm text-amber-200">{msg}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void start("investor_ready")}
          className="rounded-full border border-zinc-500 px-5 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50"
        >
          {busy === "investor_ready" ? "Redirecting…" : "Investor-Ready — Checkout"}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void start("growth")}
          className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black disabled:opacity-50"
        >
          {busy === "growth" ? "Redirecting…" : "Growth — Subscribe"}
        </button>
      </div>
      <p className="text-xs text-zinc-500">
        Growth checkout starts the $30/mo subscription after Stripe onboarding. Run <code className="text-zinc-400">phase9.sql</code> on
        Supabase for extended investor fields.
      </p>
    </div>
  );
}
