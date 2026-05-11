"use client";

import { FormEvent, useState } from "react";

export function AdminLoginForm({
  adminEmail,
  configured
}: {
  adminEmail: string;
  configured: boolean;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!configured) {
      setError("Admin login is not configured.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: adminEmail, password })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof json.error === "string" ? json.error : "Sign-in failed.");
        return;
      }
      window.location.href = json.redirect ?? "/dashboard/admin";
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {!configured ? (
        <p className="rounded-lg border border-hairline-strong bg-surface-strong p-3 text-sm text-ink-muted">
          Set ADMIN_EMAIL in the server environment to enable admin login.
        </p>
      ) : null}
      <div>
        <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Email</label>
        <input
          type="email"
          name="email"
          value={adminEmail}
          readOnly
          required
          className="ds-input cursor-not-allowed opacity-90"
          autoComplete="username"
        />
        <p className="mt-1 text-[12px] text-ink-muted-soft">Configured admin address (read-only).</p>
      </div>
      <div>
        <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Password</label>
        <input
          type="password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="ds-input"
          placeholder="Password"
          autoComplete="current-password"
        />
      </div>
      {error ? <p className="text-sm text-semantic-error">{error}</p> : null}
      <button type="submit" disabled={loading || !configured} className="ds-btn-primary w-full disabled:opacity-50">
        {loading ? "Signing in…" : "Sign in to admin"}
      </button>
    </form>
  );
}
