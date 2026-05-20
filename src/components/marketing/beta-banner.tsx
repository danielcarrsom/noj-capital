"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

const STORAGE_KEY = "noj-beta-banner-dismissed";

export function BetaBanner() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(STORAGE_KEY) !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  function dismiss() {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 border-b border-hairline/50 bg-surface-strong/80 px-4 py-2 text-center"
    >
      <p className="text-[11px] leading-snug tracking-[0.01em] text-ink-muted md:text-xs">{t("marketing.betaBanner")}</p>
      <button
        type="button"
        onClick={dismiss}
        className="shrink-0 rounded p-0.5 text-ink-muted transition hover:bg-surface-card hover:text-ink-primary"
        aria-label={t("marketing.betaBannerDismiss")}
      >
        <X className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
