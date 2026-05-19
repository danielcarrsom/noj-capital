"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/language-context";

type Props = {
  variant?: "link" | "menu-item";
  className?: string;
};

export function LogoutButton({ variant = "link", className }: Props) {
  const [busy, setBusy] = useState(false);
  const { t } = useLanguage();

  async function handleLogout() {
    if (busy) return;
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors; navigation still clears the app shell.
    }
    window.location.href = "/auth/sign-in";
  }

  const defaultClassName =
    variant === "menu-item"
      ? "block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-muted no-underline hover:bg-surface-strong hover:text-semantic-error"
      : "hidden text-[14px] font-semibold text-ink-muted no-underline hover:text-semantic-error sm:inline";

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void handleLogout()}
      className={className ?? defaultClassName}
    >
      {busy ? t("auth.signingOut") : t("auth.logout")}
    </button>
  );
}
