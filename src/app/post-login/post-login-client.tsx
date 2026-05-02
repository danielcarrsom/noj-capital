"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PostLoginClient() {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "founder" | "investor">(null);
  const [err, setErr] = useState<string | null>(null);

  async function choose(path: "founder" | "investor") {
    setErr(null);
    setBusy(path);
    try {
      const res = await fetch("/api/auth/choose-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Request failed");
      router.push(json.next ?? (path === "founder" ? "/portal/founder" : "/portal/investor"));
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-[0.2em] text-[#888]">
        NOJ Capital
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">How are you joining?</h1>
      <p className="mt-4 max-w-xl font-[family-name:var(--font-dm-mono)] text-sm text-[#888]">
        Choose a path. You can refine details later in your workspace.
      </p>
      {err ? <p className="mt-6 text-sm text-red-400">{err}</p> : null}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void choose("founder")}
          className="group rounded-2xl border border-[#2a2a2a] bg-[#0c0c0c] p-8 text-left transition hover:border-[#fafafa] disabled:opacity-50"
        >
          <span className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-[#888]">
            Path A
          </span>
          <h2 className="mt-3 text-2xl font-semibold">Join as Entrepreneur</h2>
          <p className="mt-3 text-sm text-[#b0b0b0]">
            Build your investor-ready package, verification, and curated marketplace access.
          </p>
          <span className="mt-6 inline-block font-[family-name:var(--font-dm-mono)] text-sm text-[#fafafa]">
            {busy === "founder" ? "Opening…" : "Continue →"}
          </span>
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void choose("investor")}
          className="group rounded-2xl border border-[#2a2a2a] bg-[#0c0c0c] p-8 text-left transition hover:border-[#fafafa] disabled:opacity-50"
        >
          <span className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-[#888]">
            Path B
          </span>
          <h2 className="mt-3 text-2xl font-semibold">Join as Investor</h2>
          <p className="mt-3 text-sm text-[#b0b0b0]">
            Thesis, deal flow, and structured access to founder packages you approve.
          </p>
          <span className="mt-6 inline-block font-[family-name:var(--font-dm-mono)] text-sm text-[#fafafa]">
            {busy === "investor" ? "Opening…" : "Continue →"}
          </span>
        </button>
      </div>
    </div>
  );
}
