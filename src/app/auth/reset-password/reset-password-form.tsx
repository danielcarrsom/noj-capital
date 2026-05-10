"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Phase = "checking" | "ready" | "invalid" | "error";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [phase, setPhase] = useState<Phase>("checking");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const recoverySeen = useRef(false);

  useEffect(() => {
    const qpError = searchParams.get("error")?.trim();
    if (qpError) {
      setPhase("error");
      setMessage(qpError);
      return;
    }

    const supabase = createClient();
    let cancelled = false;

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        recoverySeen.current = true;
        if (!cancelled) setPhase("ready");
      }
    });

    void (async () => {
      try {
        await supabase.auth.getSession();

        await new Promise((r) => setTimeout(r, 80));

        let {
          data: { session }
        } = await supabase.auth.getSession();

        if (cancelled) return;

        if (session) {
          setPhase("ready");
          return;
        }

        /** Legacy implicit recovery (URL fragment) — still client-only when Supabase uses hash tokens. */
        const hash = typeof window !== "undefined" ? window.location.hash : "";
        const looksRecoveryFragment =
          hash.includes("type=recovery") ||
          hash.includes("access_token") ||
          hash.includes("refresh_token");

        if (looksRecoveryFragment) {
          await new Promise((r) => setTimeout(r, 250));
          ({
            data: { session }
          } = await supabase.auth.getSession());
          if (cancelled) return;
          if (session || recoverySeen.current) {
            setPhase("ready");
            return;
          }
        }

        await new Promise((r) => setTimeout(r, 400));

        const {
          data: { session: session2 }
        } = await supabase.auth.getSession();

        if (cancelled) return;

        if (session2 || recoverySeen.current) {
          setPhase("ready");
          return;
        }

        setPhase("invalid");
      } catch {
        if (!cancelled) {
          setPhase("error");
          setMessage("Something went wrong.");
        }
      }
    })();

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [searchParams]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);

    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    const confirm = String(fd.get("confirm") ?? "");

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    await supabase.auth.signOut();
    router.push("/auth/sign-in?notice=password_reset");
    router.refresh();
  }

  if (phase === "checking") {
    return <p className="text-sm text-zinc-400">Checking session…</p>;
  }

  if (phase === "invalid") {
    return (
      <div className="space-y-4">
        <p className="rounded border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-100">
          You don&apos;t have an active password recovery session. Open the link from your email again, or request a new
          reset link.
        </p>
        <p className="text-sm text-zinc-400">
          <Link href="/auth/forgot-password" className="text-white underline underline-offset-2">
            Request a new link
          </Link>{" "}
          or{" "}
          <Link href="/auth/sign-in" className="text-white underline underline-offset-2">
            sign in
          </Link>
          .
        </p>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="space-y-4">
        {message ? (
          <p className="rounded border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-100">{message}</p>
        ) : (
          <p className="rounded border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-100">
            Could not complete password recovery.
          </p>
        )}
        <p className="text-sm text-zinc-400">
          <Link href="/auth/forgot-password" className="text-white underline underline-offset-2">
            Request a new reset link
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={(ev) => void onSubmit(ev)} className="space-y-4">
      {message ? (
        <p className="rounded border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-100">{message}</p>
      ) : null}
      <input
        name="password"
        type="password"
        required
        autoComplete="new-password"
        placeholder="New password"
        minLength={8}
        className="w-full rounded border border-zinc-700 bg-transparent p-2 text-white placeholder:text-zinc-500"
      />
      <input
        name="confirm"
        type="password"
        required
        autoComplete="new-password"
        placeholder="Confirm new password"
        minLength={8}
        className="w-full rounded border border-zinc-700 bg-transparent p-2 text-white placeholder:text-zinc-500"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-white px-4 py-2 text-black disabled:opacity-50"
      >
        {submitting ? "Updating…" : "Update password"}
      </button>
      <p className="text-sm text-zinc-400">
        <Link href="/auth/sign-in" className="text-white underline underline-offset-2">
          Cancel and sign in
        </Link>
      </p>
    </form>
  );
}
