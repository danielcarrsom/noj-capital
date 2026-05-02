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
        <p className="text-sm text-amber-200">
          Set ADMIN_EMAIL in the server environment to enable admin login.
        </p>
      ) : null}
      <div>
        <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500">Email</label>
        <input
          type="email"
          name="email"
          value={adminEmail}
          readOnly
          required
          className="w-full cursor-not-allowed rounded border border-zinc-700 bg-zinc-900/50 p-2 text-zinc-300"
          autoComplete="username"
        />
        <p className="mt-1 text-xs text-zinc-500">Configured admin address (read-only).</p>
      </div>
      <div>
        <label className="mb-1 block text-xs uppercase tracking-wide text-zinc-500">Password</label>
        <input
          type="password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full rounded border border-zinc-700 bg-transparent p-2"
          placeholder="Password"
          autoComplete="current-password"
        />
      </div>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <button
        type="submit"
        disabled={loading || !configured}
        className="w-full rounded bg-white px-4 py-2 text-black disabled:opacity-50"
      >
        {loading ? "Signing in…" : "Sign in to admin"}
      </button>
    </form>
  );
}
