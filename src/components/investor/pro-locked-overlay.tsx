"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export function ProLockedOverlay({ titleKey, bodyKey }: { titleKey: string; bodyKey: string }) {
  const { t } = useLanguage();
  return (
    <div className="relative min-h-[420px] rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-8">
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[#060608]/60 backdrop-blur-sm" />
      <div className="relative z-10 flex min-h-[360px] flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(244,244,246,0.12)] bg-[#0f0f11]">
          <Lock className="h-6 w-6 text-ink-muted" aria-hidden />
        </div>
        <h2 className="font-display text-xl font-light tracking-tight text-ink">{t(titleKey)}</h2>
        <p className="mt-3 max-w-md text-sm text-ink-body">{t(bodyKey)}</p>
        <Link href="/pricing" className="ds-btn-primary mt-8 px-6 py-2.5 text-sm">
          {t("portal.investor.upgradeCta")}
        </Link>
      </div>
    </div>
  );
}
